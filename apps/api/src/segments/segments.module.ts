import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SegmentEntity } from './entities/segment.entity';
import { EffortEntity } from './entities/effort.entity';
import { SegmentsService } from './services/segments.service';
import { SegmentsController } from './controllers/segments.controller';

@Module({
  imports: [TypeOrmModule.forFeature([SegmentEntity, EffortEntity])],
  providers: [SegmentsService],
  controllers: [SegmentsController],
})
export class SegmentsModule {}
