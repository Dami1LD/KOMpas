export class InvalidSlopeError extends Error {
  constructor(slope: number) {
    super(`Invalid slope: ${slope}. Slope must be a number between -1 and 1.`);
    this.name = 'InvalidSlopeError';
  }
}
