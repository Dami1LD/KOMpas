import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AthleteEntity } from './entities/athlete.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AthleteEntity])],
  exports: [TypeOrmModule],
})
export class AuthModule {}
