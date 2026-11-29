# Decisions

Decisions made while building, with reasons. Items marked **Open** need the owner's input.

## Tooling

- **Package name `tempozona`**, from the placeholder wordmark "Tempózóna".
- **pnpm build approvals**: pnpm 11 blocks dependency build scripts by default; `pnpm-workspace.yaml` allows only `esbuild` (needed by Vite).
- **Vite 6, Vitest 3, ESLint 9, TypeScript 5**: current majors compatible with React 18, pinned with caret ranges.
- **Engines `node >=22`**, `.nvmrc` = 22, CI on Node 22.

## Formula core

- **Bisection bracket for `predictTime`**: between 1000 m/min and 20 m/min average speed, 200 iterations or 1e-10 min. Wider than any accepted input; the round-trip test checks every prediction distance for every score 20.0–85.0.
- **Zone splits**: threshold 1000 m and 400 m; interval 1000, 800 and 400 m; repetition 400 m and 200 m. Long splits for repetition and short ones for marathon are not meaningful workout units.
- **No Zod in `src/lib/`**: the lib stays dependency-free. Zod validates form input and URL parameters in the UI layer and calls the pure parsers here.
- **Score limits** (`SCORE_LIMITS`) live next to the zone constants in `config.ts`.
- **Fixtures match exactly**: all section 4 reference values reproduce with 0 s difference after display rounding.

- **Zone constants approved as proposed** at the review checkpoint (2026-11-30): easy 0.62–0.70, threshold 0.88, interval 0.975, marathon and repetition as predicted race paces. Noted for the owner: interval and repetition paces sit within about 10 s/km of each other below a score of about 23.

## UI

- **shadcn/ui** initialised with the CLI (Radix base, "nova" preset), then restyled to our tokens. The CLI wrote files to a literal `@/` folder and imported a stray `cn` npm package because the root `tsconfig.json` had no path alias; fixed by adding the alias and writing `src/lib/utils.ts` by hand. Its `next-themes` and Geist font dependencies were removed (light theme only, our own fonts).
- **Only components in use are kept**: Button, Input, Select so far. Others are added in the step that needs them.
- **Tailwind CSS v4** with tokens in `src/styles/index.css` (`@theme`). Muted text `#584F45` added: at least 4.8:1 on paper, card and stone (WCAG AA).
- **Fonts**: per-weight `@fontsource` CSS (Instrument Serif 400 + italic, Figtree 300/500, Fragment Mono 400). The per-subset files lack `unicode-range` and would serve latin-ext for every character; the per-weight files carry ranges so subsets load on demand. ő ű Ő Ű verified in the browser for every family.
- **Form submits on a button** rather than calculating while typing, so half-typed times never show errors or flicker results. On submit, focus moves to the results heading and a polite live region announces the score.
- **Pasted times**: pasting `mm:ss` or `h:mm:ss` into any time field fills all three fields.
- **Form validation** with Zod in `src/components/calculator/schema.ts`; score limits come from `assessResult` in `src/lib/pace`.
- **Zone grid**: one column on mobile, two from 768 px, three from 1280 px. All explanations always visible.
- **Predictions component** takes a list of methods (columns), so Riegel (and only with written permission, McMillan) can be added without changing it. Methods are never merged.

## Content

- **Zone explanations in `src/content/hu.ts` are a draft awaiting the owner's review as a coach.**
- Placeholder headline "Fuss a saját / _tempódban._" and footer sign-off "Jó edzést, / _és jó versenyt!_" are ours; change freely.

## Open items

- **Open: review zone copy** (`zoneCopy` in `src/content/hu.ts`).
