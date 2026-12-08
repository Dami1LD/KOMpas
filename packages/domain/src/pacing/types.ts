export type Profile = { distance: number[]; altitude: number[] };
export type EffortStream = { time: number[]; distance: number[] };

export type Chunk = {
  fromInMeter: number;
  toInMeters: number;
  gradePercent: number;
  outOfModel: boolean;
};
export type PlanChunk = Chunk & {
  targetTimeInSec: number;
  targetPaceInSecPerKm: number;
  cumTargetTimeInSec: number;
};
export type ComparedChunk = PlanChunk & {
  prTimeInSec: number;
  prPaceInSecPerKm: number;
  deltaSec: number;
  cumDeltaSec: number;
};
