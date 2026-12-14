import { z } from 'zod';

const StravaId = z.union([z.number().nonnegative(), z.string().regex(/^\d+$/)]).transform(String);

// Embedded in segment efforts
export const RawStravaSegmentSummarySchema = z.object({
  id: StravaId,
  name: z.string(),
  distance: z.number(),
  average_grade: z.number(),
  maximum_grade: z.number(),
  elevation_high: z.number(),
  elevation_low: z.number(),
  city: z.string().nullable(),
  state: z.string().nullable(),
  country: z.string().nullable(),
});

// GET /segments/{id}
export const RawStravaSegmentSchema = RawStravaSegmentSummarySchema.extend({
  total_elevation_gain: z.number(),
  effort_count: z.number().int(),
  athlete_count: z.number().int(),
  xoms: z
    .object({
      kom: z.string().nullable().optional(),
      qom: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  local_legend: z
    .object({
      effort_count: z.string(),
    })
    .nullable()
    .optional(),
});

// GET /segment_efforts/{id}
export const RawStravaSegmentEffortSchema = z.object({
  id: StravaId,
  elapsed_time: z.number(),
  moving_time: z.number(),
  start_date_local: z.string(),
  distance: z.number(),
  start_index: z.number().int(),
  end_index: z.number().int(),
  average_cadence: z.number().nullable().optional(),
  average_watts: z.number().nullable().optional(),
  device_watts: z.boolean().optional(),
  average_heartrate: z.number().nullable().optional(),
  max_heartrate: z.number().nullable().optional(),
  segment: RawStravaSegmentSummarySchema,
  pr_rank: z.number().int().nullable(),
  kom_rank: z.number().int().nullable(),
});

// GET /segments/{id}/all_efforts
export const RawStravaSegmentEffortListSchema = z.array(RawStravaSegmentEffortSchema);

const stream = <T extends z.ZodType>(data: T) =>
  z.object({
    data: z.array(data),
    original_size: z.number().int(),
  });

// GET /segments/{id}/streams
export const RawStravaSegmentStreamsSchema = z.object({
  distance: stream(z.number()),
  altitude: stream(z.number()),
  latlng: stream(z.tuple([z.number(), z.number()])),
});

// GET /segment_efforts/{id}/streams
export const RawStravaEffortStreamsSchema = z.object({
  time: stream(z.number()),
  distance: stream(z.number()),
  altitude: stream(z.number()),
  latlng: stream(z.tuple([z.number(), z.number()])),
  velocity_smooth: stream(z.number()),
  moving: stream(z.boolean()),
  grade_smooth: stream(z.number()),
  heartrate: stream(z.number()).optional(),
  cadence: stream(z.number()).optional(),
  watts: stream(z.number()).optional(),
});

export type RawStravaSegmentSummary = z.infer<typeof RawStravaSegmentSummarySchema>;
export type RawStravaSegment = z.infer<typeof RawStravaSegmentSchema>;
export type RawStravaSegmentEffort = z.infer<typeof RawStravaSegmentEffortSchema>;
export type RawStravaSegmentStreams = z.infer<typeof RawStravaSegmentStreamsSchema>;
export type RawStravaEffortStreams = z.infer<typeof RawStravaEffortStreamsSchema>;
