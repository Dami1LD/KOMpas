import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'athlete' })
export class AthleteEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'strava_athlete_id', type: 'bigint', unique: true })
  stravaAthleteId!: string;

  /** Format "iv:tag:ciphertext" (base64), chiffré en AES-256-GCM. */
  @Column({ name: 'access_token_enc', type: 'text' })
  accessTokenEnc!: string;

  @Column({ name: 'refresh_token_enc', type: 'text' })
  refreshTokenEnc!: string;

  @Column({ name: 'token_expires_at', type: 'timestamptz' })
  tokenExpiresAt!: Date;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;
}
