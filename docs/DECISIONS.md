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

## Open items

- **Open: zone constants** await the coach review checkpoint (easy 0.62–0.70, threshold 0.88, interval 0.975, marathon and repetition as race paces).
