# @donotdev/cli

## Unreleased

### Breaking Changes

- **Breaking:** the `functions-supabase` template no longer ships `supabase/migrations/20250101000000..08_*.sql` (idempotency, rate limits, cleanup jobs, metrics, webhook events, rate_limit_check, crud_bulk). The SQL lives in `@donotdev/functions` (`SUPABASE_SERVER_SQL`) and `dn deploy` applies it. Migration: none; an existing app keeps its copies (its migration history needs them).

## 0.5.0

### Breaking Changes

- **Breaking:** `dndev test:uat` is removed: `dndev test` asks at a terminal, `dndev test --e2e <apps>` for agents and CI; `dndev preview <apps...>` serves the production builds on the project's UAT stack (`@donotdev/tooling` changelog). The consumer templates (AGENTS.md, guard-bash hook) name the new commands; `dndev bump` brings them.

## 0.2.0 – 0.4.2

Shipped across 0.2.0 to 0.4.2; not split by release at the time.

### Breaking Changes

- **Breaking:** Expo support removed: the `app-expo` template and the Expo overlay files (`providers.expo.ts.example`, `env.fragment.expo.example`) are gone; the `@donotdev/expo` and React Native dependency groups leave `dependencies-matrix.json`.

### Patch Changes

- Demo app template `entities/Contact.ts.example`: the fields a guest fills on the public form (`name`, `email`, `phone`) are `editable: 'create-only'` (were `'admin'`): with write access enforced (`@donotdev/core` 0.3.16) a guest's submission was refused by the client check and by the database guard (`DN403`), the case the CRUD guide's migration lists. Apps scaffolded from it: same change in `entities/Contact.ts`.

- Supabase template migration `20250101000007_rate_limit_check.sql`: a rate limit lets exactly `p_max_attempts` calls through per window (was one fewer).

## 0.1.43

### Patch Changes

- a4c57d7: bugfixes and performance upgrades
- Updated dependencies [a4c57d7]
  - @donotdev/tooling@0.1.43
