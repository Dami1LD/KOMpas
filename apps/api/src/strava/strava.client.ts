export const STRAVA_CLIENT = Symbol('STRAVA_CLIENT');

export interface StravaClient {
  getSegment(segmentId: string, token: string): Promise<StravaSegment>;
  getSegmentEfforts(
    segmentId: string,
    token: string,
    startDateLocal?: Date,
    endDateLocal?: Date,
    perPage?: number,
  ): Promise<StravaSegmentEffort[]>;
  getSegmentEffort(effortId: string, token: string): Promise<StravaSegmentEffort>;
  getSegmentStreams(segmentId: string, token: string): Promise<StravaSegmentStream>;
  getSegmentEffortStreams(effortId: string, token: string): Promise<StravaEffortStream>;
}

export interface StravaSegmentSummary {
  id: string;
  name: string;
  distance: number;
  averageGrade: number;
  maximumGrade: number;
  elevationHigh: number;
  elevationLow: number;
  city: string;
  state: string;
  country: string;
}

export interface StravaSegment extends StravaSegmentSummary {
  totalElevationGain: number;
  effortCount: number;
  athleteCount: number;
  kom: number | null;
  qom: number | null;
  localLegendEffortCount: number;
}

export interface StravaSegmentEffort {
  id: string;
  elapsedTime: number;
  movingTime: number;
  startDateLocal: Date;
  distance: number;
  startIndex: number;
  endIndex: number;
  averageCadence: number | null;
  averageWatts: number | null;
  deviceWatts: boolean;
  averageHeartrate: number | null;
  maxHeartrate: number | null;
  segment: StravaSegmentSummary;
  prRank: number | null;
  komRank: number | null;
}

export interface StravaStream<T> {
  data: T[];
  size: number;
}

export interface StravaSegmentStream {
  distance: StravaStream<number>;
  altitude: StravaStream<number>;
  coordinates: StravaStream<number[]>;
}

export interface StravaEffortStream {
  time: StravaStream<number>;
  distance: StravaStream<number>;
  altitude: StravaStream<number>;
  coordinates: StravaStream<number[]>;
  velocity: StravaStream<number>;
  moving: StravaStream<boolean>;
  grade: StravaStream<number>;
  heartrate: StravaStream<number> | null;
  cadence: StravaStream<number> | null;
  watts: StravaStream<number> | null;
}
