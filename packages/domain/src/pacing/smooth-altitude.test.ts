import { describe, expect, test } from 'vitest';
import { smoothAltitude } from './smooth-altitude';

type P = { distance: number[]; altitude: number[] };

const line = (n: number, stepM: number, alt: (i: number) => number): P => ({
  distance: Array.from({ length: n }, (_, i) => i * stepM),
  altitude: Array.from({ length: n }, (_, i) => alt(i)),
});

function maxSlopeAtScale(p: P, scaleM: number): number {
  let max = 0;
  for (let i = 0, j = 0; i < p.distance.length; i++) {
    if (j < i) j = i;
    while (j < p.distance.length && p.distance[j] - p.distance[i] < scaleM) j++;
    if (j === p.distance.length) break;
    const slope = (p.altitude[j] - p.altitude[i]) / (p.distance[j] - p.distance[i]);
    max = Math.max(max, Math.abs(slope));
  }
  return max;
}

const rms = (values: number[], ref: number) =>
  Math.sqrt(values.reduce((s, v) => s + (v - ref) ** 2, 0) / values.length);

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('smoothAltitude', () => {
  test('laisse un plat parfait inchangé', () => {
    const out = smoothAltitude(
      line(11, 10, () => 100),
      30,
    );
    expect(out.altitude).toEqual(Array(11).fill(100));
  });

  test('conserve les distances et ne modifie pas le profil reçu', () => {
    const input = line(101, 3, (i) => (i === 50 ? 252 : 250));
    const copy = structuredClone(input);
    const out = smoothAltitude(input, 30);
    expect(input).toEqual(copy);
    expect(out.distance).toEqual(input.distance);
  });

  test('étale un pic isolé de +2 m sans le supprimer', () => {
    const out = smoothAltitude(
      line(101, 3, (i) => (i === 50 ? 252 : 250)),
      30,
    );
    const peak = Math.max(...out.altitude) - 250;
    expect(peak).toBeGreaterThan(0); // mesuré : 0,18 m
    expect(peak).toBeLessThan(0.25);
    expect(maxSlopeAtScale(out, 30)).toBeLessThan(0.01); // mesuré : 0,6 %
  });

  test('neutralise un bruit alterné de ±2 m', () => {
    const out = smoothAltitude(
      line(101, 1, (i) => 100 + (i % 2 === 0 ? 2 : -2)),
      30,
    );
    const maxDev = Math.max(...out.altitude.map((a) => Math.abs(a - 100)));
    expect(maxDev).toBeLessThan(0.15); // mesuré : 0,12 m, aux bords
    expect(maxSlopeAtScale(out, 30)).toBeLessThan(0.01); // mesuré : 0,2 %
  });

  test.each([1, 42, 2026])(
    'divise par plus de 2 un bruit aléatoire de ±2 m (graine %i)',
    (seed) => {
      const rnd = seeded(seed);
      const raw = line(860, 3.4, () => 250 + rnd() * 4 - 2);
      const out = smoothAltitude(raw, 30);
      expect(rms(out.altitude, 250)).toBeLessThan(rms(raw.altitude, 250) / 2); // mesuré : ÷2,7 à ÷3,1
    },
  );
});
