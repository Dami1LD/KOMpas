import { StravaTransport } from './strava.transport';
import { StravaError, StravaNotFoundError, StravaUnauthorizedError } from './strava.errors';

export class HttpStravaTransport implements StravaTransport {
  async get(path: string, token: string): Promise<string> {
    const res = await fetch(`${process.env.STRAVA_API_BASE_URL}/${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 404) throw new StravaNotFoundError(path);
    if (res.status === 401) throw new StravaUnauthorizedError();
    if (!res.ok) throw new StravaError(res.status);
    return res.text();
  }
}
