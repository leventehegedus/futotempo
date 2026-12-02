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
- App limits (ours): adults 18–100 years, resting 30–110 bpm, maximum 100–230 bpm, resting below maximum.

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

- **Wind, strong sun, slippery surface, cold (below 0 °C) and air quality**: qualitative warnings only, no percentages. They work without a temperature (for example wind alone); the cold warning needs one. Air quality uses the European air quality index levels 1–6; a caution is shown from level 3 ("moderate") up (our choice).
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

Converts a pace run in wind into the equivalent effort pace in calm air (never a rating, never shown without the input pace next to it).

- **Wind direction**: a compass dial, dragged or set with arrow keys, 0–359°; 0° = wind straight at the runner, 180° = straight behind, 90°/270° = pure crosswind.
- **Wind profile power law** (terrain correction): weather stations report wind at a standard 10 m mast height; a runner feels it nearer the ground (taken as 1.5 m). `v_runner = v_station · (1.5 / 10)^α`. `α` depends on the terrain, our choice of four categories from commonly cited exponents in the wind-engineering literature (Davenport 1960/1963; Counihan, "Adiabatic atmospheric boundary layers: a review", _Atmos Environ_ 9, 1975; summarised at https://en.wikipedia.org/wiki/Wind_profile_power_law): open terrain 0.14, rural with scattered obstacles 0.16, wooded suburban 0.30, urban 0.40 (Davenport's widely cited value).
- **Headwind and crosswind components**: `headwindKmh = windKmh · cos(angle)`, `crosswindKmh = windKmh · sin(angle)` (both after the terrain correction above). Negative headwind means a net tailwind.
- **Relative air velocity is a vector**, not just the headwind scalar: its along-track part is `alongTrack = speedKmh + headwindKmh` (can go negative — a tailwind stronger than the runner, which is not clamped away, see below) and its across-track part is the crosswind. `relativeMag = hypot(alongTrack, crosswindKmh)`.
- **Air-resistance scaling**, Pugh, L. G. C. E., "The influence of wind resistance in running and walking and the mechanical efficiency of work against horizontal or vertical forces", _J Physiol_ 213, 1971, https://pubmed.ncbi.nlm.nih.gov/5574828/: the standard quadratic drag law is a vector, `F = −k·|v_rel|·v_rel`; a runner's muscles only do work against its along-track component, so the extra power is `k·relativeMag·alongTrack·speedKmh`. At zero wind `relativeMag = alongTrack = speedKmh`, giving `k·speedKmh³` — Pugh's own still-air finding that air-resistance cost rises with the cube of running speed, not a separate formula. Written as a ratio to the calm-air cost (so `k` cancels):
  ```
  ratio = relativeMag · alongTrack / speedKmh²
  extraCostFraction = CALM_AIR_SHARE · (ratio − 1)
  ```
  A pure crosswind (`alongTrack = speedKmh`, `crosswindKmh ≠ 0`) still raises `relativeMag` above `speedKmh`, so `ratio > 1`: the model gives it a small but real cost, not zero. A tailwind stronger than the runner makes `alongTrack`, and so `ratio`, negative — modelled as real assistance (a lower cost than calm air), not clamped at "no further benefit" as an earlier version of this page did.
- **`CALM_AIR_SHARE = 0.08`**: the fraction of total running cost spent on air resistance in calm air at a typical road/track pace, from the same author's companion study, Pugh, L. G. C. E., "Oxygen intake in track and treadmill running with observations on the effect of air resistance", _J Appl Physiol_ 29, 1970, https://pubmed.ncbi.nlm.nih.gov/5532903/. **This figure comes from secondary sources describing that paper's abstract and could not be checked against the full text** (paywalled). Used here as one constant share at every pace; in reality the share itself grows with speed (it is Pugh's own cubed-velocity term, divided by a less-than-cubed total cost), so this is most accurate near typical road-race paces and increasingly approximate for very easy or very fast efforts. It is the only empirical constant in this model; nothing here is tuned to match any other calculator's output.
- **Equivalent pace**: the wind-adjusted total cost, `oxygenCost(speed) · (1 + extraCostFraction)`, is converted back to a speed with `velocityAt` — the same Daniels & Gilbert oxygen-cost model from section 1, reused rather than duplicated. A headwind gives a faster (smaller) equivalent pace: the same effort, in calm air, would carry the runner faster. The total cost is floored at `oxygenCost(0)` and the resulting speed at 1 m/min, purely so an extreme tailwind at the edge of the app's input range gives a very slow but finite number instead of `NaN`/`Infinity` (the quadratic cost model has no real solution below that floor).
- App limits (ours): pace 2:00–15:00 /km, wind speed 0–150 km/h.
- **What this is not checked against**: the public calculator that prompted this feature (apps.runningwritings.com/wind-calculator) does not publish its drag coefficient, frontal area, air density or the exact equations from the papers it cites (Black et al. 2018; Da Silva et al. 2022; Livingston & Lee 2001) — confirmed by trying to fetch and read its page and those papers directly. This app's numbers cannot be, and are not claimed to be, numerically identical to that calculator's; the model above is derived independently from Pugh's two papers and standard vector drag physics, reusing only the one constant (`CALM_AIR_SHARE`) and the oxygen-cost model already documented elsewhere on this page.

## 13. Limits of the method

- Population-level regressions: they describe an average runner, not you.
- They do not account for individual running economy, weather, terrain, or specific preparation for a distance.
- One race is one data point. A recent (about 4–8 weeks), all-out race gives the most useful result.

## Independence

This app is independent. It is not affiliated with or endorsed by the authors of the cited equations or by any other calculator.
