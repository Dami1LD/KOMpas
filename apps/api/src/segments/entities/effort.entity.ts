import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { AthleteEntity } from '../../auth/entities/athlete.entity';
import { SegmentEntity } from './segment.entity';

export interface EffortStreamJson {
  time: number[];
  distance: number[];
}

@Entity({ name: 'effort' })
@Index('effort_segment_athlete_time_idx', ['segmentId', 'athleteId', 'elapsedTimeS'])
@Index('effort_activity_idx', ['stravaActivityId'])
export class EffortEntity {
  @PrimaryColumn({ name: 'strava_effort_id', type: 'bigint' })
  stravaEffortId!: string;

  @Column({ name: 'athlete_id', type: 'uuid' })
  athleteId!: string;

  @ManyToOne(() => AthleteEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'athlete_id' })
  athlete?: AthleteEntity;

  @Column({ name: 'segment_id', type: 'bigint' })
  segmentId!: string;

  @ManyToOne(() => SegmentEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'segment_id' })
  segment?: SegmentEntity;

  @Column({ name: 'strava_activity_id', type: 'bigint' })
  stravaActivityId!: string;

  @Column({ name: 'elapsed_time_s', type: 'integer' })
  elapsedTimeS!: number;

  @Column({ name: 'start_date', type: 'timestamptz' })
  startDate!: Date;

  @Column({ name: 'start_index', type: 'integer' })
  startIndex!: number;

  @Column({ name: 'end_index', type: 'integer' })
  endIndex!: number;

  /** null tant que le stream n'a pas été récupéré. */
  @Column({ type: 'jsonb', nullable: true })
  stream!: EffortStreamJson | null;
}
