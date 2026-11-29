# Method

Every value the app shows is an **estimate**. This document lists every formula, its source and its limits. Sections for the release 2 tools are added when those are built.

## 1. Fitness score ("edzettségi pontszám")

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

**The two equations above are published. The zone points below are our own choice**, single values inside intensity ranges commonly published for this kind of training system (easy about 59–74 %, threshold about 83–88 %, interval about 95–100 %, repetition above 100 %). They are not taken from any book or calculator.

| Zone       | Rule                                                                    |
| ---------- | ----------------------------------------------------------------------- |
| Easy       | from `velocityAt(0.70·S)` (fast end) to `velocityAt(0.62·S)` (slow end) |
| Marathon   | predicted marathon race pace: `predictTime(S, 42195) / 42.195`          |
| Threshold  | `velocityAt(0.88·S)`                                                    |
| Interval   | `velocityAt(0.975·S)`                                                   |
| Repetition | predicted 1500 m race pace: `predictTime(S, 1500) / 1.5`                |

The same rules apply at every level. Tests check that paces get faster from easy to repetition, and that a higher score never gives a slower pace, for every score from 20.0 to 85.0 in steps of 0.1. Split times (threshold, interval, repetition) are derived from the unrounded pace.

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

**Finish times at this pace**: distance × pace for 5, 10, 15 km, half marathon, 30 km and marathon. Arithmetic, not a fitness prediction.

## 6. Riegel estimate

`T2 = T1 × (D2 / D1)^n` (P. S. Riegel, "Athletic records and human endurance", _American Scientist_ 69, 1981). Exponent `n` defaults to 1.06 and is adjustable from 1.01 to 1.15 (our limits). A higher `n` is more cautious for longer distances. Flagged as less reliable when the known or predicted time is under about 4 minutes or over about 4 hours.

Shown next to the score-based predictions in both tools. The two methods are never averaged or merged.

## 7. McMillan

No published formula was found, and third-party pages describe the McMillan calculator's algorithm as proprietary. The app does not compute, estimate or imitate McMillan values. It only links to the official site in a new tab and shows the user's input for retyping; no data is sent.

## 8. Limits of the method

- Population-level regressions: they describe an average runner, not you.
- They do not account for individual running economy, weather, terrain, or specific preparation for a distance.
- One race is one data point. A recent (about 4–8 weeks), all-out race gives the most useful result.

## Independence

This app is independent. It is not affiliated with or endorsed by the authors of the cited equations or by any other calculator.
