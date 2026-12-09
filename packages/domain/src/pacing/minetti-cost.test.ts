import { expect, test } from 'vitest';
import { minettiCost } from './minetti-cost';

test('minettiCost', () => {
  expect(minettiCost(0)).toBeCloseTo(3.6);
  expect(minettiCost(0.1)).toBeCloseTo(5.97);
  expect(minettiCost(-0.1)).toBeCloseTo(2.15);
  expect(minettiCost(0.6)).toBe(minettiCost(0.45));
  expect(minettiCost(-1)).toBeGreaterThan(0);
});
