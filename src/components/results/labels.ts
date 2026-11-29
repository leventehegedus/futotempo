import { hu } from '@/content/hu';
import { RACE_PRESETS, formatKm } from '@/lib/pace';

/** "5 km", "Félmaraton" or "12,5 km" for a distance in metres. */
export function raceLabel(metres: number): string {
  const preset = RACE_PRESETS.find((p) => Math.abs(p.metres - metres) < 1e-6);
  return preset ? (hu.distances[preset.id] ?? '') : `${formatKm(metres / 1000)} km`;
}
