export class InvalidSlopeError extends Error {
  constructor(slope: number) {
    super(`Invalid slope: ${slope}. Slope must be a number between -1 and 1.`);
    this.name = 'InvalidSlopeError';
  }
}

export class InvalidProfileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidProfileError';
  }
}

export class InvalidChunkSizeError extends Error {
  constructor(chunkSize: number) {
    super(
      `Invalid chunk size: ${chunkSize}. Chunk size must be a positive number between 50 and 200.`,
    );
    this.name = 'InvalidChunkSizeError';
  }
}

export class InvalidTargetTimeError extends Error {
  constructor(targetTimeInSec: number) {
    super(`Invalid target time: ${targetTimeInSec}. Target time must be a positive number.`);
    this.name = 'InvalidTargetTimeError';
  }
}

export class InvalidSliceIndexesError extends Error {
  constructor(startIndex: number, endIndex: number) {
    super(
      `Invalid slice indexes: startIndex=${startIndex}, endIndex=${endIndex}. Start index must be less than or equal to end index and both must be non-negative integers and within the bounds of the effort stream.`,
    );
    this.name = 'InvalidSliceIndexesError';
  }
}
