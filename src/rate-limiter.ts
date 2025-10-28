import { RateLimiterConfig } from './types';

export class RateLimiter {
  private requestsPerMinute: number;
  private requests: Date[] = [];

  constructor(config: number | RateLimiterConfig = 30) {
    this.requestsPerMinute = typeof config === 'number' ? config : config.requestsPerMinute;
  }

  async acquire(): Promise<void> {
    const now = new Date();
    
    // Remove requests older than 1 minute
    this.requests = this.requests.filter(req => 
      now.getTime() - req.getTime() < 60000 // 60 seconds in milliseconds
    );

    if (this.requests.length >= this.requestsPerMinute) {
      // Wait until we can make another request
      const oldestRequest = this.requests[0];
      const waitTime = 60000 - (now.getTime() - oldestRequest.getTime());
      
      if (waitTime > 0) {
        await this.sleep(waitTime);
      }
    }

    this.requests.push(now);
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
