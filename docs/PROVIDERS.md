# External providers

The app makes **no third-party requests at runtime**. Fonts are self-hosted; there are no cookies, analytics or tracking. The Content-Security-Policy in `vercel.json` enforces this (`default-src 'self'`).

| Provider                               | Status      | Notes                                                                                                                                    |
| -------------------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| McMillan Running (mcmillanrunning.com) | Link only   | Opened in a new tab by the user. No data is sent, nothing is embedded or fetched.                                                        |
| Open-Meteo (weather)                   | Not enabled | Planned for release 2 behind a build flag that is off. Its free API is for non-commercial use only; enabling needs the owner's approval. |

Any new provider must be listed here with what data it receives, and approved before enabling.
