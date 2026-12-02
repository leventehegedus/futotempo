import { describe, expect, it } from 'vitest';
import { DISCLAIMER } from '@/content/hu';
import { cardModel } from './cardModel';

describe('cardModel', () => {
  const m = cardModel({ metres: 5000, seconds: 1200 }, 49.8, 1.06, DISCLAIMER, 'tempozona.hu');

  it('has the input, all five zones, predictions and the word "becslés", no score', () => {
    expect(m.basedOn).toBe('5 km · 20:00 versenyeredmény alapján');
    expect(m.zones.map((z) => z.name)).toEqual([
      'Könnyű futás',
      'Maratoni tempó',
      'Küszöbtempó',
      'Intervallumos tempó',
      'Ismétléses tempó',
    ]);
    expect(m.zones[0]!.pace).toBe('5:08–5:39');
    expect(m.predictions.map((p) => p.label)).toEqual(['5 km', '10 km', 'Félmaraton', 'Maraton']);
    expect(m).not.toHaveProperty('score');
    expect(m.estimate).toBe('becslés');
    expect(m.disclaimer).toContain('becslés');
    expect(m.site).toBe('tempozona.hu');
  });
});
