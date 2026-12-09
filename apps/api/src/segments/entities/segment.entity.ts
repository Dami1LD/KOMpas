import { Column, Entity, PrimaryColumn } from 'typeorm';

export interface SegmentProfileJson {
  distance: number[];
  altitude: number[];
}

@Entity({ name: 'segment' })
export class SegmentEntity {
  @PrimaryColumn({ name: 'strava_segment_id', type: 'bigint' })
  stravaSegmentId!: string;

  @Column({ type: 'text' })
  name!: string;

  @Column({ name: 'distance_m', type: 'double precision' })
  distanceM!: number;

  @Column({ name: 'total_elevation_gain_m', type: 'double precision' })
  totalElevationGainM!: number;

  @Column({ name: 'kom_time_s', type: 'integer', nullable: true })
  komTimeS!: number | null;

  @Column({ type: 'jsonb' })
  profile!: SegmentProfileJson;

  @Column({ name: 'fetched_at', type: 'timestamptz' })
  fetchedAt!: Date;
}
