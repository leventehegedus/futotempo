/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Set to "open-meteo" to enable live weather (off by default; needs owner approval). */
  readonly VITE_WEATHER_PROVIDER?: string;
}
