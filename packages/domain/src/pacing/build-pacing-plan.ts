import { chunkProfile } from './chunk-profile';
import { InvalidTargetTimeError } from './errors';
import { minettiCost } from './minetti-cost';
import { smoothAltitude } from './smooth-altitude';
import { PlanChunk, Profile } from './types';

export function buildPacingPlan(
  profile: Profile,
  targetTimeInSec: number,
  chunkSizeInMeters: number = 100,
): PlanChunk[] {
  if (targetTimeInSec <= 0 || !Number.isFinite(targetTimeInSec)) {
    throw new InvalidTargetTimeError(targetTimeInSec);
  }

  const smoothedProfile = smoothAltitude(profile);
  const chunks = chunkProfile(smoothedProfile, chunkSizeInMeters);

  const weights = chunks.map(
    (chunk) => (chunk.toInMeters - chunk.fromInMeter) * minettiCost(chunk.gradePercent / 100),
  );
  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);

  const planChunks: PlanChunk[] = [];
  let cumTargetTime = 0;
  chunks.forEach((chunk, i) => {
    const chunkDistance = chunk.toInMeters - chunk.fromInMeter;
    const chunkTargetTime = (targetTimeInSec * weights[i]) / weightSum;
    cumTargetTime += chunkTargetTime;
    planChunks.push({
      ...chunk,
      targetTimeInSec: chunkTargetTime,
      targetPaceInSecPerKm: chunkTargetTime / (chunkDistance / 1000),
      cumTargetTimeInSec: cumTargetTime,
    });
  });

  return planChunks;
}
