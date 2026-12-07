import { HealthCheckResult, HealthCheckStatus, HealthIndicatorResult } from '@nestjs/terminus';

export class ReadyCheckResponseDto implements HealthCheckResult {
  status!: HealthCheckStatus;
  info?: HealthIndicatorResult | undefined;
  error?: HealthIndicatorResult | undefined;
  details!: HealthIndicatorResult;
}
