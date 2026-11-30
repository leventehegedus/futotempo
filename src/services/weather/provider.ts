/** Live weather provider. Disabled by default; see docs/PROVIDERS.md before enabling. */
export interface CurrentWeather {
  tempC: number;
  rhPercent: number;
  windKmh: number | null;
}

export interface WeatherProvider {
  /** Human-readable name shown in the privacy notice. */
  name: string;
  current(lat: number, lon: number, signal?: AbortSignal): Promise<CurrentWeather>;
}

/**
 * Build flag, OFF unless VITE_WEATHER_PROVIDER=open-meteo at build time.
 * Open-Meteo's free API is for non-commercial use only (https://open-meteo.com/en/terms);
 * this site advertises a coaching service, so enabling needs the owner's approval.
 */
export const WEATHER_PROVIDER_ENABLED = import.meta.env.VITE_WEATHER_PROVIDER === 'open-meteo';

/** About 20 Hungarian cities for the picker (approximate centre coordinates). */
export const HU_CITIES = [
  { name: 'Budapest', lat: 47.498, lon: 19.04 },
  { name: 'Debrecen', lat: 47.531, lon: 21.627 },
  { name: 'Szeged', lat: 46.253, lon: 20.141 },
  { name: 'Miskolc', lat: 48.104, lon: 20.791 },
  { name: 'Pécs', lat: 46.073, lon: 18.233 },
  { name: 'Győr', lat: 47.687, lon: 17.65 },
  { name: 'Nyíregyháza', lat: 47.955, lon: 21.717 },
  { name: 'Kecskemét', lat: 46.907, lon: 19.692 },
  { name: 'Székesfehérvár', lat: 47.186, lon: 18.422 },
  { name: 'Szombathely', lat: 47.231, lon: 16.621 },
  { name: 'Szolnok', lat: 47.175, lon: 20.177 },
  { name: 'Érd', lat: 47.394, lon: 18.904 },
  { name: 'Tatabánya', lat: 47.586, lon: 18.394 },
  { name: 'Kaposvár', lat: 46.359, lon: 17.796 },
  { name: 'Sopron', lat: 47.685, lon: 16.59 },
  { name: 'Veszprém', lat: 47.093, lon: 17.911 },
  { name: 'Békéscsaba', lat: 46.68, lon: 21.088 },
  { name: 'Zalaegerszeg', lat: 46.845, lon: 16.847 },
  { name: 'Eger', lat: 47.903, lon: 20.377 },
  { name: 'Nagykanizsa', lat: 46.453, lon: 16.991 },
  { name: 'Siófok', lat: 46.904, lon: 18.058 },
] as const;
