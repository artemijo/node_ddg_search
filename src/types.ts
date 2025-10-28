export interface SearchResult {
  title: string;
  link: string;
  snippet: string;
  position: number;
}

export interface Context {
  info: (message: string) => Promise<void>;
  error: (message: string) => Promise<void>;
}

export interface RateLimiterConfig {
  requestsPerMinute: number;
}
