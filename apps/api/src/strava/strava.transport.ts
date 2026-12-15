export interface StravaTransport {
  get(path: string, token: string): Promise<string>;
}
