# Tempózóna

A free, Hungarian-language web calculator for runners. From one recent race result it estimates a fitness score ("edzettségi pontszám"), training paces in five zones (easy, marathon, threshold, interval, repetition), and predicted times for other distances. A second tool calculates pace, time or distance with a split table, finish times and a Riegel estimate. Separate pages estimate heart rate zones (`/pulzus`), heat-adjusted pace (`/idojaras`), VO2max in three ways (`/vo2max`) and running calories (`/kaloria`).

Every result is an estimate: _"Az eredmény becslés, nem helyettesíti az edzői vagy orvosi tanácsot."_

> Screenshots: _placeholder (desktop hero, results, pace tool, result card)_

## Open before release

- **Replace the dummy coach contact** `pelda@example.com` in `src/content/coach.ts` (see the TODO there).
- **Review the Hungarian zone explanations** in `src/content/hu.ts` (draft awaiting coach review).
- **Set an absolute `og:image` URL** in `index.html` once the domain is known (some link previews need it).
- Real-device check of the PNG card on iOS Safari and Android Chrome.
- Keytel calorie coefficients could not be checked against the paper (paywalled); see `docs/DECISIONS.md`.
- Live weather (Open-Meteo) is off; enabling needs a licence decision (`docs/PROVIDERS.md`).

## Quickstart

Requires Node 22+ and pnpm (see `packageManager` in `package.json`).

```sh
pnpm install
pnpm dev          # http://localhost:5173
```

## Scripts

| Script                      | What it does                                                                                       |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| `pnpm dev`                  | Vite dev server                                                                                    |
| `pnpm build`                | Typecheck and production build to `dist/`                                                          |
| `pnpm preview`              | Serve the production build                                                                         |
| `pnpm lint` / `pnpm format` | ESLint / Prettier                                                                                  |
| `pnpm typecheck`            | TypeScript, strict                                                                                 |
| `pnpm test`                 | Vitest: formulas, fixtures, parsing, URL state                                                     |
| `pnpm test:e2e`             | Playwright smoke tests against the production build (`pnpm exec playwright install chromium` once) |

CI (`.github/workflows/ci.yml`) runs lint, format check, typecheck, unit tests, build and the Playwright tests on every push.

## Deploy

Live: https://futotempo.vercel.app (Vercel GitHub integration: pushes to `main` deploy to production, other branches get preview URLs).

Static hosting on Vercel. `vercel.json` sets the build, an SPA rewrite so every route loads directly, long-term caching for hashed assets, and a strict Content-Security-Policy (no third-party requests). Import the repository in Vercel, or run `vercel` / `vercel --prod` with the Vercel CLI.

## Structure

```
src/lib/pace/        formulas, zones, predictions, pace tool, Riegel, formatting (pure, tested)
src/lib/heart|weather|vo2max|energy/   release 2 formulas (pure, tested)
src/services/weather/ weather provider interface and Open-Meteo adapter (disabled)
src/content/         all Hungarian copy (hu.ts, tools.ts) and the coaching block (coach.ts)
src/components/      ui/ (restyled shadcn), calculator/, pace-tool/, results/, share/, coach/, method/, tools/, layout/
src/pages/           home, tool pages (lazy), 404
src/state/           URL parameters and remembered inputs
e2e/                 Playwright smoke tests
docs/                METHOD.md, DECISIONS.md, PROVIDERS.md
```

## Limitations

- The score comes from population-level regressions (Daniels & Gilbert). It does not account for individual running economy, weather, terrain or specific preparation. It is not a measured VO2max.
- The zone points are our own choice inside commonly published ranges; see `docs/METHOD.md`.
- Predicting a marathon from a short race is usually optimistic.
- Hungarian UI only; light theme only.
- Inputs are remembered in `localStorage` on the device; nothing is sent anywhere.

The app is independent and not affiliated with or endorsed by the cited authors or any other calculator.
