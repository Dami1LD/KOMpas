import { describe, expect, test } from 'vitest';
import { InvalidSliceIndexesError } from './errors';
import { sliceEffortStream } from './slice-effort-stream';
import type { EffortStream } from './types';

const activity = (length: number): EffortStream => ({
  time: Array.from({ length }, (_, i) => i),
  distance: Array.from({ length }, (_, i) => i * 3 + 7),
});

describe('sliceEffortStream', () => {
  test('longueur de la sortie = end - start + 1', () => {
    const stream = activity(4000);

    const result = sliceEffortStream(stream, 1530, 2342);

    expect(result.time).toHaveLength(2342 - 1530 + 1);
    expect(result.distance).toHaveLength(2342 - 1530 + 1);
  });

  test('premier point à (0, 0)', () => {
    const stream = activity(4000);

    const result = sliceEffortStream(stream, 1530, 2342);

    expect(result.time[0]).toBe(0);
    expect(result.distance[0]).toBe(0);
  });

  test('les valeurs sont décalées du point de départ', () => {
    const stream = activity(4000);

    const result = sliceEffortStream(stream, 1530, 2342);

    expect(result.time[1]).toBe(stream.time[1531] - stream.time[1530]);
    expect(result.distance[1]).toBe(stream.distance[1531] - stream.distance[1530]);
    expect(result.time.at(-1)).toBe(stream.time[2342] - stream.time[1530]);
    expect(result.distance.at(-1)).toBe(stream.distance[2342] - stream.distance[1530]);
  });

  test('ne modifie pas le flux d’origine', () => {
    const stream = activity(100);
    const copy = structuredClone(stream);

    sliceEffortStream(stream, 10, 50);

    expect(stream).toEqual(copy);
  });

  test('start = end donne un seul point (0, 0)', () => {
    const stream = activity(100);

    const result = sliceEffortStream(stream, 42, 42);

    expect(result).toEqual({ time: [0], distance: [0] });
  });

  test.each([
    [-1, 10],
    [10, 5],
    [0, 100],
  ])('indexes invalides (%i, %i) lèvent InvalidSliceIndexesError', (start, end) => {
    const stream = activity(100);

    const act = () => sliceEffortStream(stream, start, end);

    expect(act).toThrow(InvalidSliceIndexesError);
  });
});
