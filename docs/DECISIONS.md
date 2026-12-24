# Decisions

Decisions made while building, with reasons. Items marked **Open** need the owner's input.

## Tooling

- **Package name `tempozona`**, from the placeholder wordmark "Tempózóna".
- **pnpm build approvals**: pnpm 11 blocks dependency build scripts by default; `pnpm-workspace.yaml` allows only `esbuild` (needed by Vite).
- **Vite 6, Vitest 3, ESLint 9, TypeScript 5**: current majors compatible with React 18, pinned with caret ranges.
- **Engines `node >=22`**, `.nvmrc` = 22, CI on Node 22.

## Formula core

- **Bisection bracket for `predictTime`**: between 1000 m/min and 20 m/min average speed, 200 iterations or 1e-10 min. Wider than any accepted input; the round-trip test checks every prediction distance for every score 20.0–85.0.
- **Zone example distances**: three per zone, shortest first, so every zone block has the same shape. Easy 5, 10 and 15 km; marathon 10 km, half marathon and marathon; threshold 400, 1000 and 2000 m; interval 400, 800 and 1000 m; repetition 200, 300 and 400 m. Range zones show a time range. Long distances for repetition are not meaningful workout units. Times are pace × distance, no extra coefficient.
- **No Zod in `src/lib/`**: the lib stays dependency-free. Zod validates form input and URL parameters in the UI layer and calls the pure parsers here.
- **Score limits** (`SCORE_LIMITS`) live next to the zone constants in `config.ts`.
- **Fixtures match exactly**: all section 4 reference values reproduce with 0 s difference after display rounding.

- **Zone constants approved as proposed** at the review checkpoint (2026-11-30): easy 0.62–0.70, threshold 0.88, interval 0.975, marathon and repetition as predicted race paces. Noted for the owner: interval and repetition paces sit within about 10 s/km of each other below a score of about 23.
- **Zone 5 is shown as "Gyorsasági"** (owner choice, 2026-11-30); code id stays `repetition`. Not "VO2max": the 95–100 % interval zone is the VO2max zone, and zone 5 (1500 m race pace) is faster. Not "Max": the copy asks for relaxed, not all-out running.
- **Superseded (2026-12-02, owner-directed Hungarian terminology audit)**: all five zone display names changed to the longer, fuller form — "Könnyű futás", "Maratoni tempó", "Küszöbtempó", "Intervallumos tempó", "Ismétléses tempó" — reverting zone 5's name from "Gyorsasági" back toward the original "Ismétlő". The reasoning above (not VO2max, not Max) still holds for why it isn't either of those; it just no longer rules out "ismétléses" the way it ruled out those two. Also from the same audit: "Riegel-kitevő" → "Riegel-exponens"; "Igazított tempó" → "Hőséghez igazított tempó" (weather result label only, hero headline unchanged); "Pulzusarány" → "Pulzusalapú VO₂max-becslés"; "A maximum %-a" → "A maximális pulzus százaléka"; "Pulzus alapján" (calorie mode) → "Átlagpulzus alapján"; "VO2max" → "VO₂max" (proper subscript) everywhere in Hungarian UI copy, not in English docs or the Uth/Cooper citation titles. Two of the audit's own suggestions were intentionally **not** applied: "Oxigénmodell" stays (the hard rule above is an explicit, dated owner decision the audit itself says is optional to override); "Befutóidők ezzel a tempóval" stays rather than "Várható célba érési idők", because that heading is plain pace × distance arithmetic, not a model-based prediction, and the suggested wording would blur exactly the distinction section 6.6 of the audit asked to preserve.
- **Every zone is a range** (owner request, 2026-11-30): threshold 0.83–0.88 and interval 0.95–1.00 (the documented intensity bands); marathon and repetition span the score-based and the Riegel race pace. The reference fixtures keep their single interval point (0.975), which now lies inside the range; the reference test checks that instead of an exact match. Fixtures were not edited.

## UI

- **shadcn/ui** initialised with the CLI (Radix base, "nova" preset), then restyled to our tokens. The CLI wrote files to a literal `@/` folder and imported a stray `cn` npm package because the root `tsconfig.json` had no path alias; fixed by adding the alias and writing `src/lib/utils.ts` by hand. Its `next-themes` and Geist font dependencies were removed (light theme only, our own fonts).
- **Only components in use are kept**: Button, Input, Select so far. Others are added in the step that needs them.
- **Tailwind CSS v4** with tokens in `src/styles/index.css` (`@theme`). Muted text `#584F45` added: at least 4.8:1 on paper, card and stone (WCAG AA).
- **Redesign (2026-11-30)**: owner asked to follow the visual style of a reference performance-lab site: near-black (#171717) and white with light grey (#F2F2F2) panels, one red-orange accent (#FF350D), tight grotesk display type (Inter Tight 500), small uppercase mono labels (Fragment Mono), square blocks, orange buttons with an arrow cell, hairline rules with orange "+" corner marks, dark header and hero bands, light grey footer panel. Only colours, type and layout ideas taken; no text, images, logos or branding. Buttons are ink on orange (4.9:1); white on orange (3.6:1) fails for small text. Orange text only on dark or at display size. Muted text #606060 (>= 5.1:1 on white and grey). An earlier first-reference attempt lives on branch `feat/redesign`.
- **One calculator (2026-11-30, owner request)**: the "Edzéstempók" and "Tempó–idő–táv" tabs are one form with fields in the order pace, time, distance (two given, the third calculated; pace by default). Distance presets are 5 km, 10 km, half marathon and marathon only (also the finish-time list). When distance and time form a valid race (1.5–42.195 km), the zones, predictions and share card follow the pace results. One URL format (`?calc=&km=&t=&p=`); old `?d=&t=` and `?tool=tempo` links still open. Remembered inputs move to one storage key; the two old keys are read once and then removed.
- **No visible fitness score (2026-11-30, owner request)**: the "edzettségi pontszám" is removed from the results, the share card and the VO2max page (which drops its race-result method). It stays the internal basis of the zones and predictions; the predictions column is labelled "Oxigénmodell alapján".
- **Photos and motion (2026-11-30)**: six mood photos supplied by the owner (`src/assets/photos`), decorative only (`alt=""`): dark hero backgrounds on every page (darkened with a left-to-right ink gradient for white text) and one photo pair on the home page. Each ships as a WebP (`cwebp -q 75 -m 6`, ~33% smaller in total) inside a `<picture>`, with the original JPEG as the `<img src>` fallback for browsers without WebP support; re-encoding the JPEGs themselves only made them larger, so those stay as supplied. Motion follows the reference's vocabulary without a library: hero title lines slide up from masks, hero photo settles in, blocks and section headings rise in, photos open from a clip mask and zoom out, "+" marks spin in, a large looping band of race distances (5k, 10k, félmaraton, maraton) sits above the footer, the button arrow nudges on hover. Scroll effects use CSS view timelines (`animation-timeline: view()`); browsers without them, and users with reduced motion, see everything static. No smooth-scroll library: it would add a dependency and take over native scrolling.
- **Fonts**: per-weight `@fontsource` CSS (Inter Tight 400/500 for display and text, Fragment Mono 400 for labels and buttons). The per-subset files lack `unicode-range` and would serve latin-ext for every character; the per-weight files carry ranges so subsets load on demand. Both families ship latin-ext for ő ű Ő Ű.
- **Form submits on a button** rather than calculating while typing, so half-typed times never show errors or flicker results. On submit, focus moves to the results heading and a polite live region announces the score.
- **Pasted times**: pasting `mm:ss` or `h:mm:ss` into any time field fills all three fields.
- **Form validation** with Zod in `src/components/calculator/schema.ts`; score limits come from `assessResult` in `src/lib/pace`.
- **Zone grid**: one column on mobile, two from 768 px, three from 1280 px. All explanations always visible.
- **Predictions component** takes a list of methods (columns), so Riegel (and only with written permission, McMillan) can be added without changing it. Methods are never merged.

## Pace, time and distance tool

- **Calculated-field switching**: typing into the calculated field makes it a given value, and the least recently edited of the other two becomes calculated. The user's text is never replaced. A segmented "Mit számoljunk?" control and a "számolt" badge with a dashed border make the switch visible. Logic in `src/components/pace-tool/state.ts`, tested.
- **Plain numbers in time and pace fields mean minutes** ("50" is 50:00, "5" is 5:00/km), which matches how runners type them. Seconds-only input is not supported there.
- **Calculated distance shows two decimals** ("10,00"), as in the spec's fixture.
- **Shared predictions component** (`src/components/results/Predictions.tsx`) shows score-based and Riegel columns in both tools, plus the Riegel exponent slider and the McMillan link card. When the pace tool's distance or result is outside the score limits, only the Riegel column shows, with a sentence saying why.
- **One Riegel exponent for both tools** (shared state), so the setting carries over when switching.
- **Riegel reference**: P. S. Riegel, _American Scientist_ 69 (1981), cited in `docs/METHOD.md`.
- **Tool switch** uses Radix Tabs; both forms stay mounted (hidden) so switching keeps entered values.
- **shadcn CLI quirk**: every `shadcn add` re-adds a stray `cn` npm package and imports from it; remove the package and point imports to `@/lib/utils` after each add.

## Sharing and remembered inputs

- **URL keys**: zones tool `?d=<metres>&t=<seconds>`; pace tool `?tool=tempo&calc=<time|pace|distance>&km=&t=&p=&split=&partial=`; `n` only when it is not the default 1.06. Only given inputs and settings; a value sent for the calculated field is ignored. Parsed with Zod in `src/state/url.ts`.
- **A zones link whose result is outside the app limits counts as broken**: the empty form opens with a message, the same as for malformed parameters.
- **The URL follows the open tool** via `history.replaceState`, so the address bar is always the share link. No history entries are added while typing.
- **Remembered inputs** reuse the URL format in `localStorage` (`tempozona:zones`, `tempozona:pace`), so they go through the same validation when read. Saved only after a change, so opening a broken link never wipes them. "Törlés" removes that tool's entry.
- **Share bar**: "Link másolása" always; "Megosztás" (Web Share API) only where the browser supports it; status is announced politely. Inline status text instead of the Sonner toast keeps one dependency out.
- **Result card**: drawn on a 1080×1350 canvas (`src/components/share/renderCard.ts`, loaded on demand), waits for every font face with an ő/ű sample first. Shows the input, score, all five zone paces, four predictions, the word "becslés", the disclaimer and the site address (`location.host`). Verified in desktop Chromium (Playwright); **iOS Safari and Android Chrome are untested**.
- **Playwright smoke tests** (`e2e/`) run against the production build (`vite preview`) and in CI.

## Release 1 polish

- **Coaching block** on a stone band after the method section; text, contact and button only from `src/content/coach.ts`. Contact is the dummy `pelda@example.com` (TODO). An optional photo slot (`coach.photo`) is hidden while empty.
- **Header anchors** point to sections that always exist ("Hogyan számolunk?", "Edzés", calculator). Plain hash links keep the share query string.
- **`vercel.json` instead of `vercel.ts`**: static config needs no extra `@vercel/config` dependency. Includes a strict CSP; `geolocation=()` in Permissions-Policy must be relaxed if the weather tool's "Helyzetem" is ever enabled.
- **CSP allows `data:` fonts**: Vite inlines font files under 4 kB as data URLs; `font-src 'self'` blocked two small subsets in production. Still no third-party requests.
- **Static OG image** `public/og.png` (1200×630), rendered once from our own fonts and tokens. `og:image` is relative until the domain is known (open item in README).
- **Zod mini** (`zod/mini`) instead of classic Zod: same checks, about 19 kB gzip less JavaScript.
- **Pace tool results are lazy-loaded**; the result card renderer too.
- **Lighthouse (local, production build)**: desktop 100/100/100/100. Mobile: accessibility, best practices and SEO 100; performance 86–93 across runs (total blocking time fluctuates on the local machine; FCP about 2.6 s on simulated slow 4G, as the page is client-rendered). On the deployed site (https://futotempo.vercel.app, 2026-11-30) mobile scores 97/100/100/100 for both `/` and a result link (LCP 1.7 s, CLS 0).
- **Untested**: real iOS Safari and Android Chrome (card download, numeric keyboards, Web Share), screen readers other than the accessibility tree checks.

## Release 2: formulas

- **Modules**: `src/lib/heart`, `src/lib/weather`, `src/lib/vo2max`, `src/lib/energy`, all pure and tested against the section 3B.5 values (all match).
- **Keytel coefficients unverified**: the PubMed abstract (fetched through NCBI E-utilities) gives the study population but not the equations; the full paper is paywalled. The coefficients from the build prompt are used as given, and the UI flags inputs outside the studied population (18–45 years, 47–120 kg).
- **Keytel "out of range"** means a non-positive gross or net result; the app shows no number then. Inputs outside the study population still get a result, with a warning.
- **Wind warning** removed from the heat tool (owner decision, 2026-12-04); wind is covered by the separate wind tool. It used to turn on whenever a wind speed above 0 was entered.
- **Air quality input removed** (2026-12-04, owner decision): the weather tool no longer asks for the European air quality index and shows no air quality caution.
- **Input limits** for the new tools (ages, bpm, kg, minutes) are ours, set to plausible adult ranges.
- **Weather provider**: interface in `src/services/weather/provider.ts`, Open-Meteo adapter in `openMeteo.ts` (temperature, humidity, wind; sends only rounded coordinates). Off unless built with `VITE_WEATHER_PROVIDER=open-meteo`.

## Release 2: tool pages

- **Routes** `/pulzus`, `/idojaras`, `/vo2max`, `/kaloria`, lazy-loaded; Vercel's SPA rewrite serves them directly. Shared layout `src/components/tools/ToolPage.tsx` (hero with form card, results, "Hogyan használd?", sources, coaching block).
- **Header "Eszközök" menu** (Radix dropdown) lists only finished tools. Menu items for the home page reload the document, because the home page reads its tool from the URL on load. A bare `?tool=tempo` opens the pace tool with remembered inputs.
- **No storage and no share links** on the new pages (age, sex, weight and heart rate are personal). The weather page keeps nothing either; remembering is limited to the two home-page tools.
- **Results update while typing** on the new pages (they are simple, with no submit step); errors show only for non-empty invalid fields. A short sr-only live region announces the key result instead of the whole block.
- **Weather page shows a range**, credits the source next to the result, and shows no target pace above the chart's top band (64.4 °C temperature + dew point). The live-weather city picker is not built while the provider flag is off, so there is no UI for a disabled feature.
- **VO2max page**: three separate cards, each with its own result, limits and safety note; the race method reuses the calculator form and the score label.
- **Copy** for these tools is in `src/content/tools.ts`.
- **Segmented control** `src/components/ui/segmented.tsx` (native radios) for method/mode switches on the new pages.
- **Lighthouse (local, mobile)**: `/pulzus` and `/idojaras` 93/100/100/100.

## Content

- **Zone explanations in `src/content/hu.ts` are a draft awaiting the owner's review as a coach.**
- **Example workouts are distance-based (2026-12-24, owner request)**: every step in `src/content/workouts.ts` is a round distance, and the chart's x axis shows kilometres; times appear only as the range the zone's paces give (hover card). Lengths replacing the former times: easy 5–10 km (8 km drawn), marathon 2 × 3 km with 1 km easy between, threshold 4 × 1 km with 200 m jog (instead of 3 × 8 min, close to the same total work at mid-range paces), interval rest 400 m, warm-up and cool-down 2 km. Awaiting the owner's review as a coach.
- Placeholder headline "Fuss a saját / _tempódban._" and footer sign-off "Jó edzést, / _és jó versenyt!_" are ours; change freely.

- **Gradient tool (2026-12-06, owner request)**: new `/lejto` page, formula from Minetti et al. 2002 (see METHOD.md section 13). One-direction only (slope pace → level-equivalent pace); the reverse (level pace → pace on a slope) is not offered. Pace is read as per horizontal km, hence the `√(1 + i²)` distance scaling; leaving it out would change results by under 1 % at ±10 % and about 10 % at ±45 %. The slope can be entered as elevation per km (default, divided by 10 to get percent) or as a gradient in percent; only the chosen field is shown and checked. The slope fields have no `inputMode` because phone number pads have no minus sign.

- **Age grading (2026-12-06, owner request)**: new `/korosztaly` page on the 2025 tables (the newest edition in the repository the owner named); calculators built on the 2020 tables, such as the one linked in the request, can differ slightly. Road distances from 5 km to the marathon only. No performance-class labels (thresholds not documented here); add them only with a cited source. Table data is committed as `src/lib/agegrade/data.ts`; to refresh it, regenerate from the repository's `AgeStdSec` and `OC sec` cells.

## Open items

- **Open: live weather.** Open-Meteo's free tier is non-commercial; needs your decision (commercial plan or keep manual entry).
- **Open: Keytel coefficients.** Check against the full paper if you have access.
- **Open: McMillan values.** Not computed. Add a column only with written permission or licensed, documented access. The predictions component already takes extra columns.

- **Open: review zone copy** (`zoneCopy` in `src/content/hu.ts`).

- **Focus hidden behind the sticky header (2026-12-02, ui-ux-pro-max audit)**: Tab-testing the calculator found the submit/clear buttons landing fully behind the header on focus (`top: -14px` against the 64px header), even with a large `scroll-margin-top` on the focused element — Chromium's own "scroll the newly focused element into view" step does not reliably honour it here, unlike explicit `scrollIntoView()` calls. `useFocusClearsHeader` (`src/hooks/`) adds a `focusin` listener that nudges `window.scrollBy` when a focused element (outside `<header>`) ends up under it. `scroll-margin-top` on focusable elements stays in `src/styles/index.css` too, since it is spec-correct and still helps other engines/paths; it just is not sufficient alone in Chromium for this case.
- **Minimum 5 s/km zone band width (2026-12-02, owner request)**: marathon and repetition can show two estimates only ~1 s apart (e.g. "4:32–4:33"), which isn't a useful recommended range. `widenBand` in `src/lib/pace/zones.ts` pushes both ends apart symmetrically around their midpoint until the band is at least 5 s/km, only when it is narrower; the midpoint is unchanged, so it does not affect the zone-ordering tests (which compare midpoints) or any other zone (easy/threshold/interval come from fixed intensity fractions and are always well over 5 s/km wide, checked across the full 20.0–85.0 score range).
