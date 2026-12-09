import { describe, expect, test } from 'vitest';
import { buildPacingPlan } from './build-pacing-plan';
import { compareEffortToPlan } from './compare-effort-to-plan';
import type { EffortStream, PlanChunk, Profile } from './types';

const SEGMENT_DISTANCE = 2929.1;
const TARGET_TIME = 600;

const flatProfile = (total: number, step = 10): Profile => {
  const distance = Array.from({ length: Math.floor(total / step) + 1 }, (_, i) => i * step);
  if (distance.at(-1) !== total) distance.push(total);
  return { distance, altitude: distance.map(() => 100) };
};

const buildPlan = (): PlanChunk[] => buildPacingPlan(flatProfile(SEGMENT_DISTANCE), TARGET_TIME);

const effortFollowing = (
  plan: PlanChunk[],
  timeFactor: number,
  distanceFactor = 1,
): EffortStream => ({
  time: [0, ...plan.map((c) => c.cumTargetTimeInSec * timeFactor)],
  distance: [0, ...plan.map((c) => c.toInMeters * distanceFactor)],
});

describe('compareEffortToPlan', () => {
  test('un effort qui suit exactement le plan donne tous les deltaSec à 0', () => {
    const plan = buildPlan();
    const effort = effortFollowing(plan, 1);

    const result = compareEffortToPlan(plan, effort, SEGMENT_DISTANCE);

    expect(result).toHaveLength(plan.length);
    for (const chunk of result) {
      expect(chunk.deltaSec).toBeCloseTo(0, 6);
      expect(chunk.cumDeltaSec).toBeCloseTo(0, 6);
    }
  });

  test('un effort 2 % plus lent donne un deltaSec proportionnel à chaque tronçon', () => {
    const plan = buildPlan();
    const effort = effortFollowing(plan, 1.02);

    const result = compareEffortToPlan(plan, effort, SEGMENT_DISTANCE);

    result.forEach((chunk, i) => {
      expect(chunk.deltaSec).toBeCloseTo(plan[i].targetTimeInSec * 0.02, 6);
      expect(chunk.effortTimeInSec).toBeCloseTo(plan[i].targetTimeInSec * 1.02, 6);
    });
  });

  test('une distance GPS de 2950 m au lieu de 2929.1 m donne un dernier cumDeltaSec = PR - cible', () => {
    const plan = buildPlan();
    const gpsDistance = 2950;
    const effort = effortFollowing(plan, 1.02, gpsDistance / SEGMENT_DISTANCE);
    const personalRecord = effort.time.at(-1)!;

    const result = compareEffortToPlan(plan, effort, SEGMENT_DISTANCE);

    expect(effort.distance.at(-1)).toBeCloseTo(gpsDistance, 6);
    expect(result.at(-1)!.cumDeltaSec).toBeCloseTo(personalRecord - TARGET_TIME, 6);
  });
});
