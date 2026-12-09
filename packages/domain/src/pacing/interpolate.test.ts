import { describe, expect, test } from 'vitest';
import { interpolate } from './interpolate';

const xs = [0, 10, 30, 60];
const ys = [100, 110, 90, 90];

describe('interpolate', () => {
  test.each([
    [0, 100],
    [10, 110],
    [30, 90],
    [60, 90],
  ])('point exact x=%f -> %f', (x, expected) => {
    expect(interpolate(xs, ys, x)).toBe(expected);
  });

  test('milieu d’un intervalle', () => {
    expect(interpolate(xs, ys, 5)).toBeCloseTo(105);
    expect(interpolate(xs, ys, 20)).toBeCloseTo(100); // descente 110 -> 90
    expect(interpolate(xs, ys, 45)).toBeCloseTo(90); // plat
  });

  test('position non symétrique dans l’intervalle', () => {
    expect(interpolate([0, 100], [0, 50], 25)).toBeCloseTo(12.5);
  });

  test('bord gauche et bord droit', () => {
    expect(interpolate(xs, ys, xs[0])).toBe(100);
    expect(interpolate(xs, ys, xs.at(-1)!)).toBe(90);
  });

  test('en dehors : renvoie la valeur du bord', () => {
    expect(interpolate(xs, ys, -5)).toBe(100);
    expect(interpolate(xs, ys, 1000)).toBe(90);
    expect(interpolate(xs, ys, -Infinity)).toBe(100);
    expect(interpolate(xs, ys, Infinity)).toBe(90);
  });

  test('deux points seulement', () => {
    expect(interpolate([0, 10], [0, 10], 4)).toBeCloseTo(4);
  });

  test('un seul point : renvoie sa valeur', () => {
    expect(interpolate([5], [42], 0)).toBe(42);
    expect(interpolate([5], [42], 5)).toBe(42);
    expect(interpolate([5], [42], 9)).toBe(42);
  });

  test('x juste à côté d’un nœud', () => {
    expect(interpolate(xs, ys, 10 - 1e-9)).toBeCloseTo(110, 6);
    expect(interpolate(xs, ys, 10 + 1e-9)).toBeCloseTo(110, 6);
  });

  test('valeurs négatives et pas irrégulier', () => {
    expect(interpolate([-10, 0, 1000], [-5, 5, 15], -5)).toBeCloseTo(0);
    expect(interpolate([-10, 0, 1000], [-5, 5, 15], 500)).toBeCloseTo(10);
  });

  test('cohérent avec une recherche linéaire sur un grand tableau', () => {
    const n = 1001;
    const bx = Array.from({ length: n }, (_, i) => i * i); // pas croissant
    const by = bx.map((x) => 2 * x + 1); // affine => interpolation exacte
    for (const x of [0, 1, 2.5, 999, 123456.7, 1000000]) {
      expect(interpolate(bx, by, x)).toBeCloseTo(2 * x + 1, 6);
    }
  });

  test('ne modifie pas les tableaux', () => {
    const cx = [...xs];
    const cy = [...ys];
    interpolate(cx, cy, 20);
    expect(cx).toEqual(xs);
    expect(cy).toEqual(ys);
  });
});
