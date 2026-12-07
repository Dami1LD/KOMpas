import { Profile } from './types';

export function smoothAltitude(profile: Profile, windowSizeInMeters: number = 30): Profile {
  const smoothedAltitude: number[] = [];
  const distance = profile.distance;
  const altitude = profile.altitude;
  const halfWindowSize = windowSizeInMeters / 2;

  let low = 0;
  let high = 0;
  let sum = 0;

  for (let i = 0; i < distance.length; i++) {
    while (high < distance.length && distance[high] - distance[i] <= halfWindowSize) {
      sum += altitude[high];
      high++;
    }

    while (low < distance.length && distance[i] - distance[low] > halfWindowSize) {
      sum -= altitude[low];
      low++;
    }

    const count = high - low;
    smoothedAltitude[i] = count > 0 ? sum / count : altitude[i];
  }

  return { distance, altitude: smoothedAltitude };
}
