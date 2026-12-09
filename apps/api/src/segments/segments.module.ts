import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SegmentEntity } from './entities/segment.entity';
import { EffortEntity } from './entities/effort.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SegmentEntity, EffortEntity])],
})
export class SegmentsModule {}
