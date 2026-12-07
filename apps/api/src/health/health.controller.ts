import { HealthCheckResponseDto, ReadyCheckResponseDto } from '@kompas/contracts';
import { Controller, Get } from '@nestjs/common';
import { HealthCheck, HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';

@Controller()
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly db: TypeOrmHealthIndicator,
  ) {}

  @Get('health')
  live(): HealthCheckResponseDto {
    return { status: 'ok' };
  }

  @Get('ready')
  @HealthCheck()
  ready(): Promise<ReadyCheckResponseDto> {
    return this.health.check([() => this.db.pingCheck('database')]);
  }
}
