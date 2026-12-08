import { describe, expect, test } from 'vitest';
import { chunkProfile } from './chunk-profile';
import { InvalidChunkSizeError } from './errors';
import type { Profile } from './types';

const ramp = (total: number, gradePct: number, step = 10): Profile => {
  const n = Math.floor(total / step) + 1;
  const distance = Array.from({ length: n }, (_, i) => i * step);
  if (distance.at(-1) !== total) distance.push(total);
  return { distance, altitude: distance.map((d) => (d * gradePct) / 100) };
};

describe('chunkProfile — découpage', () => {
  test('défaut 100 m, dernier tronçon plus court', () => {
    const chunks = chunkProfile(ramp(250, 5));
    expect(chunks.map((c) => [c.fromInMeter, c.toInMeters])).toEqual([
      [0, 100],
      [100, 200],
      [200, 250],
    ]);
  });

  test('dernier tronçon < 10 m : fusionné avec le précédent', () => {
    const profile = ramp(205, 5);

    const chunks = chunkProfile(profile);

    expect(chunks.map((c) => [c.fromInMeter, c.toInMeters])).toEqual([
      [0, 100],
      [100, 205],
    ]);
    expect(chunks[1].gradePercent).toBeCloseTo(5);
  });

  test('dernier tronçon de 10 m pile : conservé', () => {
    const chunks = chunkProfile(ramp(210, 5));

    expect(chunks.map((c) => [c.fromInMeter, c.toInMeters])).toEqual([
      [0, 100],
      [100, 200],
      [200, 210],
    ]);
  });

  test('dernier tronçon de 9,99 m : fusionné', () => {
    const chunks = chunkProfile(ramp(209.99, 5));

    expect(chunks).toHaveLength(2);
    expect(chunks[1].toInMeters).toBe(209.99);
  });

  test('profil < 10 m : un seul tronçon conservé', () => {
    const chunks = chunkProfile(ramp(5, 5));

    expect(chunks).toHaveLength(1);
    expect([chunks[0].fromInMeter, chunks[0].toInMeters]).toEqual([0, 5]);
  });

  test('fusion : pente recalculée sur le tronçon fusionné', () => {
    const profile: Profile = { distance: [0, 100, 205], altitude: [0, 0, 10.5] };

    const chunks = chunkProfile(profile);

    expect(chunks[1].gradePercent).toBeCloseTo(10);
  });

  test('distance multiple exacte : pas de tronçon de longueur 0', () => {
    const chunks = chunkProfile(ramp(300, 5));
    expect(chunks).toHaveLength(3);
    expect(chunks.at(-1)!.toInMeters).toBe(300);
  });

  test('distance plus courte que chunkM : un seul tronçon', () => {
    const chunks = chunkProfile(ramp(30, 5));
    expect(chunks).toEqual([
      { fromInMeter: 0, toInMeters: 30, gradePercent: expect.closeTo(5), outOfModel: false },
    ]);
  });

  test.each([50, 75, 100, 137, 200])('postconditions avec chunkM=%i', (chunkM) => {
    const total = 1234.5;
    const chunks = chunkProfile(ramp(total, 3), chunkM);
    expect(chunks[0].fromInMeter).toBe(0);
    expect(chunks.at(-1)!.toInMeters).toBe(total);
    for (let i = 1; i < chunks.length; i++) {
      expect(chunks[i].fromInMeter).toBe(chunks[i - 1].toInMeters);
    }
    for (const c of chunks) expect(c.toInMeters).toBeGreaterThan(c.fromInMeter);
    for (const c of chunks.slice(0, -1)) expect(c.toInMeters - c.fromInMeter).toBeCloseTo(chunkM);
  });

  test('pas de dérive flottante sur longue distance', () => {
    const chunks = chunkProfile(ramp(100_000, 1, 100), 75);
    expect(chunks[10].fromInMeter).toBe(750);
    expect(chunks.at(-1)!.toInMeters).toBe(100_000);
  });
});

describe('chunkProfile — pente', () => {
  test('montée, descente, plat', () => {
    const profile: Profile = {
      distance: [0, 100, 200, 300],
      altitude: [0, 10, 0, 0],
    };
    const g = chunkProfile(profile).map((c) => c.gradePercent);
    expect(g[0]).toBeCloseTo(10);
    expect(g[1]).toBeCloseTo(-10);
    expect(g[2]).toBeCloseTo(0);
  });

  test('gradePct = Δalt / longueur × 100 sur tronçon final court', () => {
    const profile: Profile = { distance: [0, 100, 150], altitude: [0, 0, 6] };
    expect(chunkProfile(profile)[1].gradePercent).toBeCloseTo(12);
  });

  test('altitude aux limites interpolée entre deux points du profil', () => {
    // limite à 100 m tombe au milieu de [0, 200] : alt = 10
    const profile: Profile = { distance: [0, 200], altitude: [0, 20] };
    const chunks = chunkProfile(profile);
    expect(chunks).toHaveLength(2);
    expect(chunks[0].gradePercent).toBeCloseTo(10);
    expect(chunks[1].gradePercent).toBeCloseTo(10);
  });

  test('un pic entre deux limites est ignoré (seules les limites comptent)', () => {
    const profile: Profile = { distance: [0, 50, 100], altitude: [0, 30, 0] };
    expect(chunkProfile(profile)[0].gradePercent).toBeCloseTo(0);
  });

  test('profil à 2 points', () => {
    const chunks = chunkProfile({ distance: [0, 1000], altitude: [0, 50] });
    expect(chunks).toHaveLength(10);
    chunks.forEach((c) => expect(c.gradePercent).toBeCloseTo(5));
  });
});

describe('chunkProfile — outOfModel', () => {
  test('|pente| ≤ 45 % : dans le modèle (borne incluse)', () => {
    expect(chunkProfile(ramp(100, 45))[0].outOfModel).toBe(false);
    expect(chunkProfile(ramp(100, -45))[0].outOfModel).toBe(false);
    expect(chunkProfile(ramp(100, 0))[0].outOfModel).toBe(false);
  });

  test('|pente| > 45 % : hors modèle, montée et descente', () => {
    expect(chunkProfile(ramp(100, 45.5))[0].outOfModel).toBe(true);
    expect(chunkProfile(ramp(100, -45.5))[0].outOfModel).toBe(true);
    expect(chunkProfile(ramp(100, 100))[0].outOfModel).toBe(true);
  });

  test('une pente de 0,5 % n’est pas hors modèle (unité : pourcents)', () => {
    expect(chunkProfile(ramp(100, 0.5))[0].outOfModel).toBe(false);
  });

  test('flag par tronçon', () => {
    const profile: Profile = { distance: [0, 100, 200], altitude: [0, 60, 60] };
    expect(chunkProfile(profile).map((c) => c.outOfModel)).toEqual([true, false]);
  });
});

describe('chunkProfile — chunkM invalide', () => {
  test.each([49.9, 0, -100, 201, 1000, NaN, Infinity, -Infinity])('rejette %f', (chunkM) => {
    expect(() => chunkProfile(ramp(500, 1), chunkM)).toThrow(InvalidChunkSizeError);
  });

  test.each([50, 200])('accepte la borne %i', (chunkM) => {
    expect(() => chunkProfile(ramp(500, 1), chunkM)).not.toThrow();
  });
});

describe('chunkProfile — entrée', () => {
  test('ne modifie pas le profil reçu', () => {
    const profile = ramp(300, 5);
    const copy = structuredClone(profile);
    chunkProfile(profile);
    expect(profile).toEqual(copy);
  });
});
