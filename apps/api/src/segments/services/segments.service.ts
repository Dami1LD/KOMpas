import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { SegmentEntity } from '../entities/segment.entity';
import { InjectRepository } from '@nestjs/typeorm';

@Injectable()
export class SegmentsService {
  constructor(
    @InjectRepository(SegmentEntity)
    private segmentsRepository: Repository<SegmentEntity>,
  ) {}

  findAll(): Promise<SegmentEntity[]> {
    return this.segmentsRepository.find();
  }

  findOne(id: number): Promise<SegmentEntity | null> {
    return this.segmentsRepository.findOneBy({ stravaSegmentId: id.toString() });
  }
}
