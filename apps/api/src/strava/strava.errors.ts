import { UnauthorizedException } from '@nestjs/common';
import { NotFoundError } from 'rxjs';

export class StravaNotFoundError extends NotFoundError {
  readonly code = 'STRAVA_NOT_FOUND';
  constructor(readonly path: string) {
    super(`${path} not found`);
  }
}

export class StravaUnauthorizedError extends UnauthorizedException {
  readonly code = 'STRAVA_NOT_AUTHORIZED';
}

export class StravaError extends Error {
  readonly code = 'STRAVA_ERROR';

  constructor(readonly status: number) {
    super();
    this.status = status;
  }
}
