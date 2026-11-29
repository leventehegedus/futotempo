# CLAUDE.md

Hungarian running pace and training zone calculator. Static SPA (React 18 + Vite + TS strict), deployed to Vercel. No backend.

## Commands

- `pnpm install` / `pnpm dev`
- `pnpm lint && pnpm typecheck && pnpm test && pnpm build` (must all pass before a commit)
- `pnpm test:e2e` (Playwright smoke test)
- `pnpm format` (Prettier)

## Structure

- `src/lib/` pure, dependency-free calculation functions with tests (`pace/`, later `heart/`, `weather/`, `energy/`)
- `src/lib/pace/__tests__/fixtures/reference.ts` regression fixtures. Never edit a fixture to make a test pass; investigate and report.
- `src/content/` all UI copy (`hu.ts`, `coach.ts`)
- `src/components/` UI (`ui/`, `calculator/`, `results/`, `share/`, `coach/`)
- `docs/METHOD.md` formulas and sources, `docs/DECISIONS.md` decisions and open items, `docs/PROVIDERS.md` external services

## Hard rules

- Every result is labelled as an estimate. Disclaimer: "Az eredmény becslés, nem helyettesíti az edzői vagy orvosi tanácsot."
- Calculation logic only in `src/lib/`; components never do maths. Compute from unrounded values, round only for display.
- Only the formulas documented in `docs/METHOD.md`. Never invent coefficients or adjustment percentages.
- All five pace zones always visible, equal weight.
- The score is called "edzettségi pontszám". No trademarked or third-party names for score, zones or product. Only exception: the McMillan link card, which never shows computed McMillan values.
- No copied text, tables, images or branding from other calculators, books or the design demo.
- No external runtime requests, cookies or tracking. No external service enabled without owner approval.
- Age, sex, weight and heart rate are never stored or put in URLs.
- No claims about the coach beyond `src/content/coach.ts`.
- UI copy Hungarian; code, comments, commits and docs English. Conventional commits.
- No `any` without a justifying comment. Pin major versions; keep dependencies lean.
