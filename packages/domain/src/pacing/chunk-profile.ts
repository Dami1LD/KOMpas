import { InvalidChunkSizeError } from './errors';
import { interpolate } from './interpolate';
import { Chunk, Profile } from './types';

const MIN_CHUNK_M = 50;
const MAX_CHUNK_M = 200;
const MAX_GRADE_PCT = 45;
const MIN_LAST_CHUNK_M = 10;

export function chunkProfile(profile: Profile, chunkSizeInMeters: number = 100): Chunk[] {
  if (
    !Number.isFinite(chunkSizeInMeters) ||
    chunkSizeInMeters < MIN_CHUNK_M ||
    chunkSizeInMeters > MAX_CHUNK_M
  ) {
    throw new InvalidChunkSizeError(chunkSizeInMeters);
  }

  const total = profile.distance[profile.distance.length - 1];

  const bounds = [0];
  for (let k = 1; k * chunkSizeInMeters < total; k++) bounds.push(k * chunkSizeInMeters);
  if (bounds.length > 1 && total - bounds[bounds.length - 1] < MIN_LAST_CHUNK_M) bounds.pop();
  bounds.push(total);

  const alts = bounds.map((b) => interpolate(profile.distance, profile.altitude, b));

  const chunks: Chunk[] = [];
  for (let i = 0; i < bounds.length - 1; i++) {
    const gradePercent = ((alts[i + 1] - alts[i]) / (bounds[i + 1] - bounds[i])) * 100;
    chunks.push({
      fromInMeter: bounds[i],
      toInMeters: bounds[i + 1],
      gradePercent,
      outOfModel: Math.abs(gradePercent) > MAX_GRADE_PCT,
    });
  }
  return chunks;
}
