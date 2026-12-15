import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AthleteEntity } from './entities/athlete.entity';
import { TokenService } from './services/token.service';

@Module({
  imports: [TypeOrmModule.forFeature([AthleteEntity])],
  providers: [TokenService],
  controllers: [],
})
export class AuthModule {}
