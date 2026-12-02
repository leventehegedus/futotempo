# CLAUDE.md

Hungarian running pace and training zone calculator. Static SPA (React 18 + Vite + TS strict), deployed to Vercel. No backend.

## Commands

- `pnpm install` / `pnpm dev`
- `pnpm lint && pnpm typecheck && pnpm test && pnpm build` (must all pass before a commit)
- `pnpm test:e2e` (Playwright smoke test)
- `pnpm format` (Prettier)
- After `pnpm dlx shadcn add`: remove the stray `cn` package it adds and import `cn` from `@/lib/utils`.

## Structure

- `src/lib/` pure, dependency-free calculation functions with tests (`pace/`, `heart/`, `weather/`, `vo2max/`, `energy/`)
- `src/services/weather/` live weather provider, disabled behind `VITE_WEATHER_PROVIDER`
- `src/lib/pace/__tests__/fixtures/reference.ts` regression fixtures. Never edit a fixture to make a test pass; investigate and report.
- `src/content/` all UI copy (`hu.ts`, `tools.ts`, `coach.ts`)
- `src/components/` UI (`ui/` restyled shadcn, `pace-tool/` (the calculator), `results/`, `share/`, `coach/`, `method/`, `layout/`)
- Form validation per tool lives in `src/lib/<tool>/form.ts` (`evaluateEnergyForm`, `evaluateWeatherForm`, `evaluateCooperForm`, `evaluateUthForm`; heart: `resolveHrMax`). Pages only map raw inputs in and render errors and results out.
- Shared building blocks, reuse before writing new markup: `lib/parse.ts` (`parseNumber`, `inRange`, `invalidInput`), `lib/format.ts` (Hungarian number display), `layout/` (`PageHero`, `HeroTitle`, `Section`, `NumberedList`, `SourceList`), `ui/` (`StatTile`, `Notice`, `FormActions`, `CheckboxField`, `Segmented` with `block` and `inline` variants), `src/hooks/` (`useFormState`, `useDocumentTitle`)
- `src/state/` URL parameters and remembered inputs (Zod mini)
- `e2e/` Playwright smoke tests
- `docs/METHOD.md` formulas and sources, `docs/DECISIONS.md` decisions and open items, `docs/PROVIDERS.md` external services

## Workflow

- One branch per block of work; push it, merge into `main` after CI passes.

## Hard rules

- Every result is labelled as an estimate. Disclaimer: "Az eredmény becslés, nem helyettesíti az edzői vagy orvosi tanácsot."
- Calculation logic only in `src/lib/`; components never do maths. Compute from unrounded values, round only for display.
- Only the formulas documented in `docs/METHOD.md`. Never invent coefficients or adjustment percentages.
- All five pace zones always visible, equal weight.
- The fitness score is internal and never shown (owner decision, 2026-11-30); in UI copy the method is "oxigénmodell". No trademarked or third-party names for score, zones or product. Only exception: the McMillan link card, which never shows computed McMillan values.
- No copied text, tables, images or branding from other calculators, books or the design demo.
- No external runtime requests, cookies or tracking. No external service enabled without owner approval.
- Age, sex, weight and heart rate are never stored or put in URLs.
- No claims about the coach beyond `src/content/coach.ts`.
- UI copy Hungarian; code, comments, commits and docs English. Conventional commits.
- No `any` without a justifying comment. Pin major versions; keep dependencies lean.
