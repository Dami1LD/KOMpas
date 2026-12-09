import { describe, expect, test } from 'vitest';
import { createProfile } from './create-profile';
import { InvalidProfileError } from './errors';

describe('createProfile', () => {
  test('profil valide : renvoie distance et altitude', () => {
    const input = { distance: [0, 10, 25], altitude: [100, 105, 103] };
    expect(createProfile(input)).toEqual(input);
  });

  test('deux points : minimum accepté', () => {
    expect(createProfile({ distance: [0, 1], altitude: [0, 0] })).toEqual({
      distance: [0, 1],
      altitude: [0, 0],
    });
  });

  test('altitudes négatives, nulles ou identiques acceptées', () => {
    expect(() => createProfile({ distance: [0, 5, 10], altitude: [-10, 0, -10] })).not.toThrow();
  });

  test('distances décimales acceptées', () => {
    expect(() => createProfile({ distance: [0, 0.5, 1.25], altitude: [1, 2, 3] })).not.toThrow();
  });

  test('longueurs différentes', () => {
    expect(() => createProfile({ distance: [0, 1, 2], altitude: [0, 0] })).toThrow(
      InvalidProfileError,
    );
    expect(() => createProfile({ distance: [0, 1], altitude: [0, 0, 0] })).toThrow(/same length/);
  });

  test('moins de 2 points', () => {
    expect(() => createProfile({ distance: [], altitude: [] })).toThrow(InvalidProfileError);
    expect(() => createProfile({ distance: [0], altitude: [10] })).toThrow(/at least 2/);
  });

  test('ne commence pas à 0', () => {
    expect(() => createProfile({ distance: [1, 2], altitude: [0, 0] })).toThrow(/start with 0/);
    expect(() => createProfile({ distance: [-1, 2], altitude: [0, 0] })).toThrow(
      InvalidProfileError,
    );
  });

  test('distances non strictement croissantes', () => {
    expect(() => createProfile({ distance: [0, 5, 5], altitude: [0, 0, 0] })).toThrow(
      /strictly increasing/,
    );
    expect(() => createProfile({ distance: [0, 5, 3], altitude: [0, 0, 0] })).toThrow(
      InvalidProfileError,
    );
  });

  test('distances non finies', () => {
    expect(() => createProfile({ distance: [0, NaN], altitude: [0, 0] })).toThrow(/finite/);
    expect(() => createProfile({ distance: [0, 5, Infinity], altitude: [0, 0, 0] })).toThrow(
      /finite/,
    );
  });

  test('erreur nommée InvalidProfileError', () => {
    try {
      createProfile({ distance: [0], altitude: [0] });
      expect.unreachable();
    } catch (e) {
      expect((e as Error).name).toBe('InvalidProfileError');
    }
  });

  test.each([NaN, Infinity, -Infinity])('altitude non finie (%f) rejetée', (bad) => {
    expect(() => createProfile({ distance: [0, 5], altitude: [0, bad] })).toThrow(
      /Altitude.*finite/,
    );
    expect(() => createProfile({ distance: [0, 5], altitude: [bad, 0] })).toThrow(
      InvalidProfileError,
    );
  });
});
