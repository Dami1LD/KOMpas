import { InvalidSlopeError } from './errors';

const MAX_SLOPE = 0.45;

export function minettiCost(slope: number): number {
  if (!Number.isFinite(slope)) throw new InvalidSlopeError(slope);

  slope = Math.max(-MAX_SLOPE, Math.min(slope, MAX_SLOPE));

  return (
    155.4 * Math.pow(slope, 5) -
    30.4 * Math.pow(slope, 4) -
    43.3 * Math.pow(slope, 3) +
    46.3 * Math.pow(slope, 2) +
    19.5 * slope +
    3.6
  );
}
