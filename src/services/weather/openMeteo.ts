import type { CurrentWeather, WeatherProvider } from './provider';

const ENDPOINT = 'https://api.open-meteo.com/v1/forecast';

/** Open-Meteo adapter. Sends only latitude and longitude. Not used while the flag is off. */
export const openMeteo: WeatherProvider = {
  name: 'Open-Meteo',
  async current(lat, lon, signal) {
    const q = new URLSearchParams({
      latitude: lat.toFixed(3),
      longitude: lon.toFixed(3),
      current: 'temperature_2m,relative_humidity_2m,wind_speed_10m',
      wind_speed_unit: 'kmh',
    });
    const res = await fetch(`${ENDPOINT}?${q}`, { signal });
    if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);
    const data = (await res.json()) as {
      current?: { temperature_2m?: number; relative_humidity_2m?: number; wind_speed_10m?: number };
    };
    const c = data.current;
    if (typeof c?.temperature_2m !== 'number' || typeof c.relative_humidity_2m !== 'number') {
      throw new Error('Open-Meteo: unexpected response');
    }
    const result: CurrentWeather = {
      tempC: c.temperature_2m,
      rhPercent: c.relative_humidity_2m,
      windKmh: typeof c.wind_speed_10m === 'number' ? c.wind_speed_10m : null,
    };
    return result;
  },
};
