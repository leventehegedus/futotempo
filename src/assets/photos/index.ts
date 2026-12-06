// Mood photos supplied by the owner (2026-11-30). Decorative only: every <img> uses alt="".
// Each photo ships as WebP (smaller) with the original JPEG as a <picture> fallback.
import crowdJpg from './run-crowd.jpg';
import crowdWebp from './run-crowd.webp';
import duskJpg from './run-dusk.jpg';
import duskWebp from './run-dusk.webp';
import hillJpg from './run-hill.jpg';
import hillWebp from './run-hill.webp';
import legsJpg from './run-legs.jpg';
import legsWebp from './run-legs.webp';
import pairJpg from './run-pair.jpg';
import pairWebp from './run-pair.webp';
import shoeJpg from './run-shoe.jpg';
import shoeWebp from './run-shoe.webp';
import streetJpg from './run-street.jpg';
import streetWebp from './run-street.webp';

export interface PhotoSource {
  jpg: string;
  webp: string;
}

export const photos = {
  crowd: { jpg: crowdJpg, webp: crowdWebp },
  dusk: { jpg: duskJpg, webp: duskWebp },
  hill: { jpg: hillJpg, webp: hillWebp },
  legs: { jpg: legsJpg, webp: legsWebp },
  pair: { jpg: pairJpg, webp: pairWebp },
  shoe: { jpg: shoeJpg, webp: shoeWebp },
  street: { jpg: streetJpg, webp: streetWebp },
} as const satisfies Record<string, PhotoSource>;
