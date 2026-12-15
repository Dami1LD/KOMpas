import type {
  StravaEffortStream,
  StravaSegment,
  StravaSegmentEffort,
  StravaSegmentSummary,
  StravaSegmentStream,
} from './strava.client';
import type {
  RawStravaSegment,
  RawStravaEffortStreams,
  RawStravaSegmentEffort,
  RawStravaSegmentSummary,
  RawStravaSegmentStreams,
} from './strava-raw.schemas';

/** Strava leaderboard time ("1:02:03", "11:38", "45s") to seconds. */
export function parseXomTime(value: string | null | undefined): number | null {
  if (!value) return null;
  const seconds = /^(\d+)s$/.exec(value);
  if (seconds) return Number(seconds[1]);
  if (!/^\d+(:\d{1,2}){1,2}$/.test(value)) return null;
  return value.split(':').reduce((total, part) => total * 60 + Number(part), 0);
}

export function mapSegmentSummary(raw: RawStravaSegmentSummary): StravaSegmentSummary {
  return {
    id: raw.id,
    name: raw.name,
    distance: raw.distance,
    averageGrade: raw.average_grade,
    maximumGrade: raw.maximum_grade,
    elevationHigh: raw.elevation_high,
    elevationLow: raw.elevation_low,
    city: raw.city ?? '',
    state: raw.state ?? '',
    country: raw.country ?? '',
  };
}

export function mapSegment(raw: RawStravaSegment): StravaSegment {
  return {
    ...mapSegmentSummary(raw),
    totalElevationGain: raw.total_elevation_gain,
    effortCount: raw.effort_count,
    athleteCount: raw.athlete_count,
    kom: parseXomTime(raw.xoms?.kom),
    qom: parseXomTime(raw.xoms?.qom),
    localLegendEffortCount: Number(raw.local_legend?.effort_count ?? 0),
  };
}

export function mapSegmentEffort(raw: RawStravaSegmentEffort): StravaSegmentEffort {
  return {
    id: raw.id,
    elapsedTime: raw.elapsed_time,
    movingTime: raw.moving_time,
    startDateLocal: new Date(raw.start_date_local),
    distance: raw.distance,
    startIndex: raw.start_index,
    endIndex: raw.end_index,
    averageCadence: raw.average_cadence ?? null,
    averageWatts: raw.average_watts ?? null,
    deviceWatts: raw.device_watts ?? false,
    averageHeartrate: raw.average_heartrate ?? null,
    maxHeartrate: raw.max_heartrate ?? null,
    segment: mapSegmentSummary(raw.segment),
    prRank: raw.pr_rank,
    komRank: raw.kom_rank,
  };
}

export function mapSegmentStreams(raw: RawStravaSegmentStreams): StravaSegmentStream {
  return {
    distance: { data: raw.distance.data, size: raw.distance.original_size },
    altitude: { data: raw.altitude.data, size: raw.altitude.original_size },
    coordinates: { data: raw.latlng.data, size: raw.latlng.original_size },
  };
}

export function mapEffortStreams(raw: RawStravaEffortStreams): StravaEffortStream {
  const map = <T>(s: { data: T[]; original_size: number }) => ({
    data: s.data,
    size: s.original_size,
  });
  return {
    time: map(raw.time),
    distance: map(raw.distance),
    altitude: map(raw.altitude),
    coordinates: map(raw.latlng),
    velocity: map(raw.velocity_smooth),
    moving: map(raw.moving),
    grade: map(raw.grade_smooth),
    heartrate: raw.heartrate ? map(raw.heartrate) : null,
    cadence: raw.cadence ? map(raw.cadence) : null,
    watts: raw.watts ? map(raw.watts) : null,
  };
}
