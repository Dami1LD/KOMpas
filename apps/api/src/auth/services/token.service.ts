import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { AthleteEntity } from '../entities/athlete.entity';
import { Repository } from 'typeorm';

@Injectable()
export class TokenService {
  constructor(
    @InjectRepository(AthleteEntity)
    private athletesRepository: Repository<AthleteEntity>,
  ) {}
}
