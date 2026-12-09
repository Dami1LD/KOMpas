import { InvalidProfileError } from './errors';
import { Profile } from './types';

export function createProfile({
  distance,
  altitude,
}: {
  distance: number[];
  altitude: number[];
}): Profile {
  if (distance.length !== altitude.length) {
    throw new InvalidProfileError(
      `Distance and altitude arrays must have the same length. Got distance length: ${distance.length}, altitude length: ${altitude.length}`,
    );
  }
  if (distance.length < 2) {
    throw new InvalidProfileError(
      `Distance and altitude arrays must have at least 2 points. Got distance length: ${distance.length}`,
    );
  }
  if (distance[0] !== 0) {
    throw new InvalidProfileError(
      `Distance array must start with 0. Got distance[0]: ${distance[0]}`,
    );
  }
  for (let i = 1; i < distance.length; i++) {
    if (!Number.isFinite(distance[i])) {
      throw new InvalidProfileError(
        `Distance array must contain only finite numbers. Got distance[${i}]: ${distance[i]}`,
      );
    }
    if (distance[i] <= distance[i - 1]) {
      throw new InvalidProfileError(
        `Distance array must be strictly increasing. Got distance[${i}]: ${distance[i]}, distance[${i - 1}]: ${distance[i - 1]}`,
      );
    }
  }
  for (let i = 0; i < altitude.length; i++) {
    if (!Number.isFinite(altitude[i])) {
      throw new InvalidProfileError(
        `Altitude array must contain only finite numbers. Got altitude[${i}]: ${altitude[i]}`,
      );
    }
  }
  return { distance, altitude } as Profile;
}
