import { InvalidSliceIndexesError } from './errors';
import { EffortStream } from './types';

export function sliceEffortStream(
  stream: EffortStream,
  startIndex: number,
  endIndex: number,
): EffortStream {
  if (startIndex < 0 || endIndex >= stream.time.length || startIndex > endIndex) {
    throw new InvalidSliceIndexesError(startIndex, endIndex);
  }

  const time = [];
  const distance = [];
  const startTime = stream.time[startIndex];
  const startDistance = stream.distance[startIndex];
  for (let i = startIndex; i <= endIndex; i++) {
    time.push(stream.time[i] - startTime);
    distance.push(stream.distance[i] - startDistance);
  }

  return { time, distance };
}
