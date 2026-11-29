# Decisions

Decisions made while building, with reasons. Items marked **Open** need the owner's input.

## Tooling

- **Package name `tempozona`**, from the placeholder wordmark "Tempózóna".
- **pnpm build approvals**: pnpm 11 blocks dependency build scripts by default; `pnpm-workspace.yaml` allows only `esbuild` (needed by Vite).
- **Vite 6, Vitest 3, ESLint 9, TypeScript 5**: current majors compatible with React 18, pinned with caret ranges.
- **Engines `node >=22`**, `.nvmrc` = 22, CI on Node 22.
