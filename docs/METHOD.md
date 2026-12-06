# Method

Every value the app shows is an **estimate**. This document lists every formula, its source and its limits.

## 1. Fitness score (internal, not shown)

Since 2026-11-30 the score is not shown anywhere (owner: a bare number says little without context). It still drives the zones and the predictions; the UI calls the method "oxigénmodell".

An estimate of aerobic running performance derived from one race result. It is **not** a measured VO2max.

It combines two published regression equations by J. Daniels and J. Gilbert (_Oxygen Power_, 1979). An open-access source that prints both (equations 7 and 8): Smyth, Lawlor, Berndsen, Feely, "Recommendations for marathon runners", _User Modeling and User-Adapted Interaction_, https://doi.org/10.1007/s11257-021-09299-3

`v` = velocity in metres per minute, `t` = time in minutes, `d` = distance in metres.

```
oxygenCost(v)   = -4.60 + 0.182258·v + 0.000104·v²
fractionMax(t)  = 0.8 + 0.1894393·e^(-0.012778·t) + 0.2989558·e^(-0.1932605·t)
score(d, t)     = oxygenCost(d / t) / fractionMax(t)
velocityAt(vo2) = positive root of oxygenCost(v) = vo2
predictTime(S, d) = the t for which score(d, t) = S   (bisection)
```

`fractionMax` is above 1 for short efforts; this is expected. Everything is computed from the unrounded score. Display rounding: score to 1 decimal, paces and times to whole seconds.

Implementation: `src/lib/pace/formulas.ts`.

## 2. Training zones (our choice)

**The two equations above are published. The zone ranges below are our own choice**, inside intensity ranges commonly published for this kind of training system (easy about 59–74 %, threshold about 83–88 %, interval about 95–100 %, repetition above 100 %). They are not taken from any book or calculator.

Every zone is shown as a pace range.

| Zone       | Fast end                                                                             | Slow end              |
| ---------- | ------------------------------------------------------------------------------------ | --------------------- |
| Easy       | `velocityAt(0.70·S)`                                                                 | `velocityAt(0.62·S)`  |
| Marathon   | faster of: `predictTime(S, 42195) / 42.195` and the Riegel marathon pace (section 6) | the slower of the two |
| Threshold  | `velocityAt(0.88·S)`                                                                 | `velocityAt(0.83·S)`  |
| Interval   | `velocityAt(1.00·S)`                                                                 | `velocityAt(0.95·S)`  |
| Repetition | faster of: `predictTime(S, 1500) / 1.5` and the Riegel 1500 m pace (section 6)       | the slower of the two |

Marathon and repetition show two independent race-pace estimates as the two ends; they are never averaged. The Riegel end uses the same exponent as the predictions table. If the two estimates land within 5 s/km of each other, both ends are pushed apart symmetrically around their midpoint so the band is never narrower than 5 s/km (a narrower one reads as a single, not-very-useful number, e.g. "4:32–4:33"); the midpoint itself does not move.

The same rules apply at every level. Tests check, for the score-based ranges, that range midpoints get faster from easy to repetition, and that a higher score never gives a slower pace, for every score from 20.0 to 85.0 in steps of 0.1. Neighbouring ranges can touch: below a score of about 22 the interval fast end reaches the score-based repetition pace, above about 69.5 the threshold slow end reaches the score-based marathon pace. Example distance times (three per zone) are pace × distance from the unrounded range ends.

Constants: `src/lib/pace/config.ts` (`ZONE_CONFIG`).

## 3. Race predictions

`predictTime(S, d)` for 1500 m, 3 km, 5 km, 10 km, 15 km, half marathon (21 097.5 m) and marathon (42 195 m). They assume suitable training for the target distance. Predicting a marathon from a short race is usually optimistic.

## 4. App limits (ours)

- Race distance 1.5–42.195 km.
- Score above 85: rejected as a likely typo.
- Score 20–30: calculated with a "less reliable in this range" warning.
- Score below 20: not calculated.

## 5. Pace, time and distance tool

Plain arithmetic at even pace (`src/lib/pace/paceTool.ts`). Units: km, seconds, seconds per km.

```
time  = distance × pace
pace  = time / distance
distance = time / pace
speed (km/h)    = 3600 / pace
pace per mile   = pace × 1.609344
halfway time    = time / 2
```

**Split table.** Cumulative times come from the unrounded pace and are rounded to whole seconds; each split is the difference of two rounded cumulative times, so the rows always add up to the total. The final partial segment can be hidden; the finish total stays visible.

**Finish times at this pace**: distance × pace for 5 km, 10 km, half marathon and marathon. Arithmetic, not a fitness prediction.

## 6. Riegel estimate

`T2 = T1 × (D2 / D1)^n` (P. S. Riegel, "Athletic records and human endurance", _American Scientist_ 69, 1981). Exponent `n` defaults to 1.06 and is adjustable from 1.01 to 1.15 (our limits). A higher `n` is more cautious for longer distances. Flagged as less reliable when the known or predicted time is under about 4 minutes or over about 4 hours.

Shown next to the score-based predictions in both tools, and as one end of the marathon and repetition zone ranges. The two methods are never averaged or merged.

## 7. McMillan

No published formula was found, and third-party pages describe the McMillan calculator's algorithm as proprietary. The app does not compute, estimate or imitate McMillan values. It only links to the official site in a new tab and shows the user's input for retyping; no data is sent.

## 8. Heart rate zones (`src/lib/heart`)

- **HRmax**: the measured value if given, otherwise Tanaka, Monahan, Seals 2001 (https://pubmed.ncbi.nlm.nih.gov/11153730/): `HRmax = 208 − 0.7 · age`. An estimate with large individual variation.
- **% of max** (default): `p · HRmax`. **Karvonen / heart rate reserve**: `HRrest + p · (HRmax − HRrest)`.
- Five zones, `p` = 50–60, 60–70, 70–80, 80–90, 90–100 %. Rounded to whole bpm from the unrounded HRmax.
- These heart rate zones are **not** the five pace zones; the app does not map one onto the other. Heat, caffeine and dehydration change heart rate. Not medical advice.
- App limits (ours): adults 18–100 years, resting 30–110 bpm, maximum 100–230 bpm, resting below maximum. Only inputs the calculation uses are asked for and checked: the resting rate for Karvonen only, the age only when no measured maximum is given.

## 9. Weather-adjusted pace (`src/lib/weather`)

- **Dew point**, Magnus formula: `g = ln(RH/100) + a·T/(b+T)`, `Td = b·g/(a−g)`, `a = 17.62`, `b = 243.12 °C`.
- **Heat sum**: temperature + dew point, both in °C. The app uses no Fahrenheit anywhere (owner decision, 2026-11-30).
- **Slowdown** from coach Mark Hadley's temperature + dew point chart (https://maximumperformancerunning.blogspot.com/2013/07/temperature-dew-point.html), a coaching rule of thumb, not research. The chart's limits (100 to 180) are sums of two Fahrenheit readings; a sum S in that unit is (S − 64) × 5/9 as a Celsius sum, so the limits below are exact conversions of the source values, not new coefficients:

| Sum (°C, ≤) | Source limit | Slowdown                                     |
| ----------- | ------------ | -------------------------------------------- |
| 20.00       | 100          | 0 %                                          |
| 25.56       | 110          | 0–0.5 %                                      |
| 31.11       | 120          | 0.5–1 %                                      |
| 36.67       | 130          | 1–2 %                                        |
| 42.22       | 140          | 2–3 %                                        |
| 47.78       | 150          | 3–4.5 %                                      |
| 53.33       | 160          | 4.5–6 %                                      |
| 58.89       | 170          | 6–8 %                                        |
| 64.44       | 180          | 8–10 %                                       |
| above       | above 180    | hard running not recommended, no target pace |

Band upper limits are the boundaries for decimals. Adjusted pace = pace × (1 + slowdown); the app shows the **range** of paces and finish times. Repetition sessions use half the percentage (source: the body cools between repeats). Check: the source's own example (74 + 71 = 145, i.e. 45 °C) gives 3–4.5 %, 7:00 → 7:13–7:19.

- **Strong sun, slippery surface and cold (below 0 °C)**: qualitative warnings only, no percentages. They work without a temperature (for example strong sun alone); the cold warning needs one. Wind is not part of this tool (removed 2026-12-04); the separate wind tool covers it.
- **Live weather**: manual entry is the default. An Open-Meteo adapter exists behind a build flag that is off (see `docs/PROVIDERS.md`).

## 10. VO2max estimates (`src/lib/vo2max`)

Two separate methods, each with its own result and limits, never averaged. No rating tables.

1. **12-minute (Cooper) test**: `VO2max = (metres − 504.9) / 44.73` (K. H. Cooper, JAMA 1968).
2. **Heart rate ratio**: `VO2max = 15.3 · HRmax / HRrest` (Uth, Sørensen, Overgaard, Pedersen, Eur J Appl Physiol 2004). Studied in a small group of well-trained men aged 21–51; needs a **measured** maximum, not an age estimate.

## 11. Running calorie estimate (`src/lib/energy`)

- **Distance mode** (flat ground): net kcal ≈ `1.0 · kg · km`. With a duration, gross = net + resting energy ≈ `1 kcal · kg · hours`.
- **Heart rate mode**, Keytel et al. 2005 (https://pubmed.ncbi.nlm.nih.gov/15966347/), model without VO2max, in kJ/min (÷ 4.184 for kcal/min):
  - men: `−55.0969 + 0.6309·HR + 0.1988·kg + 0.2017·age`
  - women: `−20.4022 + 0.4472·HR − 0.1263·kg + 0.074·age`

  This is gross; net = gross − resting estimate. Never shown negative: a non-positive result is reported as outside the formula's range. Studied population (abstract): 115 regularly exercising adults, 18–45 years, 47–120 kg, steady exercise at 57–90 % of maximal heart rate; inputs outside it are flagged. **The coefficients come from secondary sources and could not be checked against the paper**: the abstract does not print them and the full text is paywalled.

- For steady, moderate effort in adults; individual error can be large. No weight-loss advice, no food or body-fat conversions.

## 12. Wind-adjusted pace (`src/lib/wind`)

Converts a pace run in wind, at a given runner weight, into the equivalent effort pace in calm air (never a rating, never shown without the input pace next to it).

- **Wind direction**: a compass dial, dragged or set with arrow keys, 0–359°; 0° = wind straight at the runner, 180° = straight behind, 90°/270° = pure crosswind.
- **Wind profile power law** (terrain correction): weather stations report wind at a standard 10 m mast height; a runner feels it nearer the ground (taken as 1.5 m). `v_runner = v_station · (1.5 / 10)^α`, https://en.wikipedia.org/wiki/Wind_profile_power_law. Three terrain choices, `α` = rural/open 0.16, wooded suburban 0.30, urban/city 0.40.
- **Relative air velocity is a vector**: along-track `forward = runnerSpeed + wind·cos(angle)` (can go negative — a tailwind stronger than the runner, not clamped away) and across-track `wind·sin(angle)`; `magnitude = hypot(forward, lateral)`.
- **Drag force**, the standard quadratic drag equation, `F = ½·ρ·Cd·A·magnitude·forward` (its along-track component only — a runner's muscles do not do work against the lateral part). `ρ = 1.225 kg/m³` (sea-level air density). `Cd = 0.8`. Frontal area `A = 0.266 ×` body surface area; body surface area from weight alone, Livingston, Lee, "Body surface area prediction in normal-weight and overweight/obese adults", _Metabolism_ 50, 2001, https://pubmed.ncbi.nlm.nih.gov/11500314/: `BSA = 0.1173 · weight_kg^0.6466`.
- **Force → extra metabolic cost**: the drag force, as a fraction of body weight (force), scaled by a slope from Da Silva et al., "Metabolic cost of overcoming a horizontal opposing force", 2022: `aeroCostFraction = (F / (weight_kg · g)) · 6.13`. This is non-zero even with no external wind — the runner's own forward motion already creates a relative airflow equal to their own speed, so it also costs something in calm air; the wind's effect is the _change_ in this fraction relative to the same runner at the same speed with zero relative wind.
- **Baseline running cost**: `8.09986 + 0.1291·v + 0.48105·v² − 1.13918` (`v` in m/s). **This polynomial, and the constants `Cd` and the 0.266 frontal-area ratio above, were supplied directly by the project owner; their original source has not been independently verified by the author of this file.**
- **Equivalent pace**: total cost = baseline · (1 + aeroCostFraction); the calm-air speed giving the same total cost is found by bisection over 0–12 m/s (clamped at the ends rather than erroring, so an extreme input gives a sane boundary value instead of a crash).
- App limits (ours): pace 2:00–15:00 /km, wind speed 0–150 km/h, weight 30–200 kg (defaults to 70 kg when left blank — the site's own documentation for the calculator below notes that weight "mostly cancels out" except at extreme differences).
- **Checked against** apps.runningwritings.com/wind-calculator, the public calculator that prompted this feature: with its "None" wind-profile option (no height correction) and its default 150 lb (68.04 kg) runner, 3 paces (4:00, 5:00, 6:00 /km) × 4 directions (N/E/S/W = 0°/90°/180°/270°) × 20 km/h wind — **12 of 12 results matched to the displayed second** (e.g. 4:00/km + 20 km/h headwind → both give 3:33/km; full crosswind → both give 3:55/km). This is the one part of the model taken from that calculator rather than derived independently; everything else above (`ρ`, `Cd`, the frontal-area ratio, the baseline polynomial) was supplied as a fixed implementation, not reverse-engineered from its output, and is not claimed to be independently verified beyond that one numeric check.

## 13. Gradient-adjusted pace (`src/lib/gradient`)

Converts a pace run uphill or downhill into the pace on level ground that costs the same energy per time (never a rating, never shown without the input pace next to it).

- **Energy cost of running a metre**, Minetti, Moia, Roi, Susta, Ferretti, "Energy cost of walking and running at extreme uphill and downhill slopes", _J Appl Physiol_ 93(3), 2002, https://doi.org/10.1152/japplphysiol.01177.2001 (read from the paper, checked 2026-12-06): `Cr(i) = 155.4·i⁵ − 30.4·i⁴ − 43.3·i³ + 46.3·i² + 19.5·i + 3.6` in J·kg⁻¹·m⁻¹, `i` = gradient as a fraction (rise over run; 0.10 = 10 %), R² = 0.999. Measured on 10 trained male mountain runners on a treadmill, `i` from −0.45 to +0.45. In the study the cost per metre depended on the gradient only, not on speed, which is what makes a plain ratio valid.
- **Equivalent pace**: pace is per horizontal km (what a watch shows); the paper's cost is per metre along the slope, so the distance is scaled by `√(1 + i²)` (our geometry, not from the paper). Energy per time at the same pace: `ratio = Cr(i)·√(1 + i²) / Cr(0)`; `equivalentPace = pace / ratio`; the "harder/easier" figure is `ratio − 1`. `Cr(0)` is the polynomial's own 3.6, not the measured level mean (3.40), so both sides come from the same fit.
- **Checks in the tests**: the polynomial follows the group means the paper reports (+0.45: 18.93, −0.20: 1.73, −0.45: 3.92 J·kg⁻¹·m⁻¹) within 0.6, 0.15 and 0.15; cheapest near −0.18 to −0.20, rising again below it.
- **Elevation per km as the input** (the default): metres of elevation per horizontal km divided by 10 is the gradient in percent (60 m/km = 6 %), so it is just another way to enter `i`. Total ascent on a rolling course is not the net slope; the calculation assumes an even slope.
- App limits (ours): pace 2:00–15:00 /km, gradient −45 % to +45 % (the measured range), i.e. −450 to +450 m/km.
- Walking is not modelled; the paper's separate walking polynomial is not used.

## 14. Age grading (`src/lib/agegrade`)

Grades a road-running result against the age and sex standard.

- **Tables**: the 2025 road standards by Alan Jones and Tom Bernhard, version 2025-07-27, approved 2025-01-10 by the USATF Masters Long Distance Running Council, https://github.com/AlanLyttonJones/Age-Grade-Tables, licence **CC0 1.0** (public domain). Files `2025 Files/MaleRoadStd2025.xlsx` (commit `061cb85`) and `FemaleRoadStd2025.xlsx` (commit `e8cb1e2`), sheet `AgeStdSec`: the age standard in seconds for ages 5–100, and the open-class standard (`OC sec`), at 15 distances from 5 km to the marathon (5, 6, 4 mi, 8, 5 mi, 10, 7 mi, 12, 15, 10 mi, 20 km, half marathon, 25, 30 km, marathon). Copied into `src/lib/agegrade/data.ts` unchanged (values are whole seconds); read from the workbooks on 2026-12-06. The track tables, the 1 mile column and the ultra distances (50 km and up) in the same workbooks are not used.
- **Formulas**: `score % = ageStandard / time · 100`; `factor = openStandard / ageStandard`; `equivalentTime = time · factor` (the time in the open class that scores the same). The open class is the plateau of the best years, about 22–29 years (factor ≈ 1 there).
- **Between table distances** (README of the 2025 files): `u = (ln d − ln d₁) / (ln d₂ − ln d₁)`, factor `= f₁(1 − u) + f₂ u`. We also interpolate the open standard in log-seconds (our choice: it reproduces the published 6 km open standard from 5 km and 10 km, 929.6 s vs 930 s); the age standard then is `openStandard / factor`. At a table distance the published values are used as they are.
- **Why the `AgeStdSec` sheet and not the `Age Factors` sheet**: the two disagree in 12 cells (male age 5 at every distance above 5 km, female age 100 at 10 km; elsewhere they match within rounding, median 0.006 %). Scoring uses the standards in seconds.
- App limits (ours): whole ages 5–100 (the table range), 5 km to 42.2 km (42.2 km is graded as the marathon, since that is how it is typed), average pace 2:00–15:00 /km to keep typos out.
- Not shown: performance classes (such as "world class" at 90 %); no source for their thresholds is kept in this project.
- Results differ from calculators built on older editions (for example 2020).

## 15. Limits of the method

- Population-level regressions: they describe an average runner, not you.
- They do not account for individual running economy, weather, terrain, or specific preparation for a distance.
- One race is one data point. A recent (about 4–8 weeks), all-out race gives the most useful result.

## Independence

This app is independent. It is not affiliated with or endorsed by the authors of the cited equations or by any other calculator.
