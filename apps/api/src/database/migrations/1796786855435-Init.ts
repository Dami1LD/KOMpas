import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1796786855435 implements MigrationInterface {
  name = 'Init1796786855435';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE athlete (
        id                 uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
        strava_athlete_id  bigint      NOT NULL UNIQUE,
        access_token_enc   text        NOT NULL,
        refresh_token_enc  text        NOT NULL,
        token_expires_at   timestamptz NOT NULL,
        created_at         timestamptz NOT NULL DEFAULT now(),
        updated_at         timestamptz NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE TABLE segment (
        strava_segment_id       bigint           PRIMARY KEY,
        name                    text             NOT NULL,
        distance_m              double precision NOT NULL CHECK (distance_m > 0),
        total_elevation_gain_m  double precision NOT NULL CHECK (total_elevation_gain_m >= 0),
        kom_time_s              integer          NULL CHECK (kom_time_s > 0),
        profile                 jsonb            NOT NULL,
        fetched_at              timestamptz      NOT NULL,
        CONSTRAINT segment_profile_shape CHECK (
          jsonb_typeof(profile -> 'distance') = 'array'
          AND jsonb_typeof(profile -> 'altitude') = 'array'
        )
      )
    `);

    await queryRunner.query(`
      CREATE TABLE effort (
        strava_effort_id    bigint      PRIMARY KEY,
        athlete_id          uuid        NOT NULL REFERENCES athlete(id) ON DELETE CASCADE,
        segment_id          bigint      NOT NULL REFERENCES segment(strava_segment_id) ON DELETE CASCADE,
        strava_activity_id  bigint      NOT NULL,
        elapsed_time_s      integer     NOT NULL CHECK (elapsed_time_s > 0),
        start_date          timestamptz NOT NULL,
        start_index         integer     NOT NULL CHECK (start_index >= 0),
        end_index           integer     NOT NULL,
        stream              jsonb       NULL,
        CONSTRAINT effort_index_order CHECK (end_index > start_index),
        CONSTRAINT effort_stream_shape CHECK (
          stream IS NULL OR (
            jsonb_typeof(stream -> 'time') = 'array'
            AND jsonb_typeof(stream -> 'distance') = 'array'
          )
        )
      )
    `);

    // Meilleur effort d'un athlète sur un segment.
    await queryRunner.query(
      `CREATE INDEX effort_segment_athlete_time_idx ON effort (segment_id, athlete_id, elapsed_time_s)`,
    );

    // Récupérer les streams une seule fois par activité.
    await queryRunner.query(`CREATE INDEX effort_activity_idx ON effort (strava_activity_id)`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE effort`);
    await queryRunner.query(`DROP TABLE segment`);
    await queryRunner.query(`DROP TABLE athlete`);
  }
}
