import { interpolate } from './interpolate';
import { ComparedChunk, EffortStream, PlanChunk } from './types';

export function compareEffortToPlan(
  plan: PlanChunk[],
  effort: EffortStream,
  segmentDistanceInMeters: number,
): ComparedChunk[] {
  const chunkSizeInMeters: number = plan[0].toInMeters - plan[0].fromInMeter;
  const calibratedDistance: number[] = effort.distance.map(
    (d) => d * (segmentDistanceInMeters / effort.distance[effort.distance.length - 1]),
  );

  const comparedChunks: ComparedChunk[] = [];
  let startEffortChunkTime = effort.time[0];

  for (let i = 0; i < plan.length; i++) {
    const planChunk = plan[i];
    const startDistance = planChunk.fromInMeter;
    const endDistance = planChunk.toInMeters;
    const endEffortChunkTime = interpolate(calibratedDistance, effort.time, endDistance);

    const effortTimeInSec = endEffortChunkTime - startEffortChunkTime;
    const effortPaceInSecPerKm = (effortTimeInSec / (endDistance - startDistance)) * 1000;

    const deltaSec = effortTimeInSec - planChunk.targetTimeInSec;
    const cumDeltaSec =
      (comparedChunks.length > 0 ? comparedChunks[comparedChunks.length - 1].cumDeltaSec : 0) +
      deltaSec;

    comparedChunks.push({
      ...planChunk,
      effortTimeInSec,
      effortPaceInSecPerKm,
      deltaSec,
      cumDeltaSec,
    });

    startEffortChunkTime = endEffortChunkTime;
  }

  return comparedChunks;
}
