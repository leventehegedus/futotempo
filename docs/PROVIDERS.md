# External providers

The app makes **no third-party requests at runtime**. Fonts are self-hosted; there are no cookies, analytics or tracking. The Content-Security-Policy in `vercel.json` enforces this (`default-src 'self'`).

## McMillan Running (mcmillanrunning.com)

**Link only.** Opened in a new tab by the user. No data is sent, nothing is embedded or fetched.

## Open-Meteo (weather)

**Not enabled.**

- Adapter: `src/services/weather/openMeteo.ts`, built in only with `VITE_WEATHER_PROVIDER=open-meteo`.
- Would receive: latitude and longitude (3 decimals) of the chosen city, or the device location after an explicit "Helyzetem" click. Nothing is stored.
- Terms: the free API is for non-commercial use only (https://open-meteo.com/en/terms). This site advertises a coaching service, so enabling needs the owner's approval and probably a commercial plan.
- If enabled: relax `connect-src` in the CSP and `geolocation` in Permissions-Policy (`vercel.json`), and show the Hungarian notice saying which service receives what.

Any new provider must be listed here with what data it receives, and approved before enabling.
