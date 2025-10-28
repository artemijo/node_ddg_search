import axios, { AxiosError } from 'axios';
import * as cheerio from 'cheerio';
import { Context } from './types';
import { RateLimiter } from './rate-limiter';

export class WebContentFetcher {
  private rateLimiter: RateLimiter;

  constructor() {
    this.rateLimiter = new RateLimiter(20); // 20 requests per minute
  }

  async fetchAndParse(url: string, ctx: Context): Promise<string> {
    try {
      await this.rateLimiter.acquire();

      await ctx.info(`Fetching content from: ${url}`);

      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        maxRedirects: 5,
        timeout: 30000 // 30 seconds
      });

      // Parse the HTML
      const $ = cheerio.load(response.data);

      // Remove script and style elements
      $('script, style, nav, header, footer').remove();

      // Get the text content
      let text = $.text();

      // Clean up the text
      const lines = text.split('\n').map(line => line.trim());
      const chunks = lines.flatMap(line => line.split('  ').map(chunk => chunk.trim()));
      text = chunks.filter(chunk => chunk.length > 0).join(' ');

      // Remove extra whitespace
      text = text.replace(/\s+/g, ' ').trim();

      // Truncate if too long
      if (text.length > 8000) {
        text = text.substring(0, 8000) + '... [content truncated]';
      }

      await ctx.info(`Successfully fetched and parsed content (${text.length} characters)`);
      return text;

    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.code === 'ECONNABORTED') {
          await ctx.error(`Request timed out for URL: ${url}`);
          return 'Error: The request timed out while trying to fetch the webpage.';
        } else {
          await ctx.error(`HTTP error occurred while fetching ${url}: ${error.message}`);
          return `Error: Could not access the webpage (${error.message})`;
        }
      } else {
        await ctx.error(`Error fetching content from ${url}: ${error instanceof Error ? error.message : String(error)}`);
        return `Error: An unexpected error occurred while fetching the webpage (${error instanceof Error ? error.message : String(error)})`;
      }
    }
  }
}
