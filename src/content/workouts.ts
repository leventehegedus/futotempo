import { repeat, type WorkoutStep, type ZoneId } from '@/lib/pace';

/**
 * Example workouts drawn in each zone card. They follow `exampleWorkout` in `zoneCopy`
 * (hu.ts); change both together. Where the copy gives a range or leaves a length open
 * (warm-up, cool-down, long-run parts), one illustrative value is picked here.
 * DRAFT awaiting coach review, like the copy.
 */
const easy = (minutes: number): WorkoutStep => ({ zone: 'easy', minutes });
const warmUp = easy(10);
const coolDown = easy(10);

export const zoneWorkouts: Record<ZoneId, WorkoutStep[]> = {
  // 30–60 minutes continuous: the middle of the range.
  easy: [easy(45)],
  // 2 × 15 min marathon pace inside a calm long run, 5 min easy between.
  marathon: [easy(20), ...repeat(2, { zone: 'marathon', minutes: 15 }, easy(5)), easy(15)],
  // 3 × 8 min threshold, 2 min jog between.
  threshold: [warmUp, ...repeat(3, { zone: 'threshold', minutes: 8 }, easy(2)), coolDown],
  // 5 × 800 m interval, 2–3 min jog between: 2.5 min.
  interval: [warmUp, ...repeat(5, { zone: 'interval', metres: 800 }, easy(2.5)), coolDown],
  // 6 × 200 m repetition, 200 m easy jog between.
  repetition: [
    warmUp,
    ...repeat(6, { zone: 'repetition', metres: 200 }, { zone: 'easy', metres: 200 }),
    coolDown,
  ],
};
