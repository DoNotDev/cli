-- Migration: the framework's idempotency keys (IDEMPOTENCY_SQL of @donotdev/functions, verbatim)
-- Purpose: one table and three role-guarded functions (begin / finish / release) for every write a
-- server function takes a key for (CRUD create / update, setCustomClaims, AI capabilities)

-- The first shape (id, operation, idempotency_key, result, processed_by) has no caller and no
-- fingerprint: its rows (24 h cache) cannot be replayed safely, so the table is recreated.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'idempotency' AND column_name = 'idempotency_key'
  ) THEN
    DROP TABLE public.idempotency;
  END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS public.idempotency (
  caller       TEXT        NOT NULL,
  operation    TEXT        NOT NULL,
  key          TEXT        NOT NULL CHECK (char_length(key) BETWEEN 1 AND 255),
  fingerprint  TEXT        NOT NULL,
  owner_token  UUID        NOT NULL,
  locked_until TIMESTAMPTZ NOT NULL,
  response     JSONB,
  expires_at   TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (caller, operation, key)
);

-- Only service_role accesses this table
ALTER TABLE public.idempotency ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_idempotency_expires ON public.idempotency (expires_at);

COMMENT ON TABLE public.idempotency IS 'Idempotency keys of writes through server functions: the first input fingerprint, the lease while running, the completed response replayed until expires_at';

-- The functions below run as the caller (SECURITY INVOKER) and refuse every
-- role but service_role. EXECUTE is deliberately not revoked: on Supabase
-- Postgres 17.6.1.x a permission-denied function call by anon/authenticated
-- crashes the backend (signal 11), which restarts every connection.
CREATE OR REPLACE FUNCTION public.idempotency_assert_service_role()
RETURNS VOID
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF current_user IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'idempotency is reserved to service_role (current role: %)', current_user
      USING ERRCODE = 'insufficient_privilege';
  END IF;
END;
$$;

-- Take a free, expired or abandoned (lease over) key for p_owner_token, else
-- report it: {state: new | running | mismatch | done, response}.
CREATE OR REPLACE FUNCTION public.idempotency_begin(
  p_caller            TEXT,
  p_operation         TEXT,
  p_key               TEXT,
  p_fingerprint       TEXT,
  p_owner_token       UUID,
  p_retention_seconds INTEGER,
  p_lease_seconds     INTEGER
)
RETURNS JSONB
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_fingerprint TEXT;
  v_response    JSONB;
BEGIN
  PERFORM public.idempotency_assert_service_role();

  INSERT INTO public.idempotency (caller, operation, key, fingerprint, owner_token, locked_until, response, expires_at)
  VALUES (p_caller, p_operation, p_key, p_fingerprint, p_owner_token,
          clock_timestamp() + make_interval(secs => p_lease_seconds), NULL,
          clock_timestamp() + make_interval(secs => p_retention_seconds))
  ON CONFLICT (caller, operation, key) DO UPDATE
    SET fingerprint  = EXCLUDED.fingerprint,
        owner_token  = EXCLUDED.owner_token,
        locked_until = EXCLUDED.locked_until,
        response     = NULL,
        expires_at   = EXCLUDED.expires_at
    WHERE idempotency.expires_at <= clock_timestamp()
       OR (idempotency.response IS NULL AND idempotency.locked_until <= clock_timestamp());
  IF FOUND THEN
    RETURN jsonb_build_object('state', 'new');
  END IF;

  SELECT fingerprint, response INTO v_fingerprint, v_response
  FROM public.idempotency
  WHERE caller = p_caller AND operation = p_operation AND key = p_key;
  IF v_fingerprint IS DISTINCT FROM p_fingerprint THEN
    RETURN jsonb_build_object('state', 'mismatch');
  END IF;
  IF v_response IS NULL THEN
    RETURN jsonb_build_object('state', 'running');
  END IF;
  RETURN jsonb_build_object('state', 'done', 'response', v_response);
END;
$$;

-- Save the completed response of p_owner_token's run. False when it no longer holds the key.
CREATE OR REPLACE FUNCTION public.idempotency_finish(
  p_caller      TEXT,
  p_operation   TEXT,
  p_key         TEXT,
  p_owner_token UUID,
  p_response    JSONB
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  PERFORM public.idempotency_assert_service_role();

  UPDATE public.idempotency
     SET response = p_response
   WHERE caller = p_caller AND operation = p_operation AND key = p_key
     AND owner_token = p_owner_token AND response IS NULL;
  RETURN FOUND;
END;
$$;

-- Free p_owner_token's running key after a failure. False when it no longer holds it.
CREATE OR REPLACE FUNCTION public.idempotency_release(
  p_caller      TEXT,
  p_operation   TEXT,
  p_key         TEXT,
  p_owner_token UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  PERFORM public.idempotency_assert_service_role();

  DELETE FROM public.idempotency
   WHERE caller = p_caller AND operation = p_operation AND key = p_key
     AND owner_token = p_owner_token AND response IS NULL;
  RETURN FOUND;
END;
$$;
