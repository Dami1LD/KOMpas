import { RawStravaSegmentSchema } from './strava-raw.schemas';
import {
  StravaClient,
  StravaEffortStream,
  StravaSegment,
  StravaSegmentEffort,
  StravaSegmentStream,
} from './strava.client';
import { mapSegment } from './strava.mapper';
import { StravaTransport } from './strava.transport';

export class HttpStravaClient implements StravaClient {
  constructor(private readonly transport: StravaTransport) {}

  async getSegment(segmentId: string, token: string): Promise<StravaSegment> {
    const res = await this.transport.get(`/segments/${segmentId}`, token);
    const raw = RawStravaSegmentSchema.parse(parseStravaJson(res));
    return mapSegment(raw);
  }

  getSegmentEfforts(
    segmentId: string,
    token: string,
    startDateLocal?: Date,
    endDateLocal?: Date,
    perPage?: number,
  ): Promise<StravaSegmentEffort[]> {
    throw new Error('Method not implemented.');
  }
  getSegmentEffort(effortId: string, token: string): Promise<StravaSegmentEffort> {
    throw new Error('Method not implemented.');
  }
  getSegmentStreams(segmentId: string, token: string): Promise<StravaSegmentStream> {
    throw new Error('Method not implemented.');
  }
  getSegmentEffortStreams(effortId: string, token: string): Promise<StravaEffortStream> {
    throw new Error('Method not implemented.');
  }
}

const ID_KEYS = new Set(['id']);

function parseStravaJson(text: string): unknown {
  return JSON.parse(text, (key, value, context?: { source?: string }) =>
    ID_KEYS.has(key) && typeof value === 'number' && context?.source ? context.source : value,
  );
}
