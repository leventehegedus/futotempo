import { repeat, type WorkoutStep, type ZoneId } from '@/lib/pace';

/**
 * Example workouts drawn in each zone card. They follow `exampleWorkout` in `zoneCopy`
 * (hu.ts); change both together. Every step is a round distance, never a time. Where the copy
 * gives a range or leaves a length open (warm-up, cool-down, long-run parts), one illustrative
 * value is picked here.
 * DRAFT awaiting coach review, like the copy.
 */
const easy = (metres: number): WorkoutStep => ({ zone: 'easy', metres });
const warmUp = easy(2000);
const coolDown = easy(2000);

export const zoneWorkouts: Record<ZoneId, WorkoutStep[]> = {
  // 5–10 km continuous: a value inside the range.
  easy: [easy(8000)],
  // 2 × 3 km marathon pace inside a calm long run, 1 km easy between.
  marathon: [easy(4000), ...repeat(2, { zone: 'marathon', metres: 3000 }, easy(1000)), easy(3000)],
  // 4 × 1 km threshold, 200 m jog between.
  threshold: [warmUp, ...repeat(4, { zone: 'threshold', metres: 1000 }, easy(200)), coolDown],
  // 5 × 800 m interval, 400 m jog between.
  interval: [warmUp, ...repeat(5, { zone: 'interval', metres: 800 }, easy(400)), coolDown],
  // 6 × 200 m repetition, 200 m easy jog between.
  repetition: [warmUp, ...repeat(6, { zone: 'repetition', metres: 200 }, easy(200)), coolDown],
};
