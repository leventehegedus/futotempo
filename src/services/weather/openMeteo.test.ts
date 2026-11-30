import { afterEach, describe, expect, it, vi } from 'vitest';
import { openMeteo } from './openMeteo';
import { WEATHER_PROVIDER_ENABLED } from './provider';

describe('open-meteo adapter', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('is off by default', () => expect(WEATHER_PROVIDER_ENABLED).toBe(false));

  it('maps the current weather and sends only coordinates', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          current: { temperature_2m: 25, relative_humidity_2m: 60, wind_speed_10m: 12 },
        }),
      ),
    );
    vi.stubGlobal('fetch', fetchMock);
    await expect(openMeteo.current(47.498, 19.04)).resolves.toEqual({
      tempC: 25,
      rhPercent: 60,
      windKmh: 12,
    });
    const url = new URL(fetchMock.mock.calls[0]![0] as string);
    expect(url.host).toBe('api.open-meteo.com');
    expect([...url.searchParams.keys()].sort()).toEqual([
      'current',
      'latitude',
      'longitude',
      'wind_speed_unit',
    ]);
  });

  it('rejects an unexpected response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}')));
    await expect(openMeteo.current(0, 0)).rejects.toThrow();
  });
});
