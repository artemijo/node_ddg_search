import axios, { AxiosError } from 'axios';
import * as cheerio from 'cheerio';
import { SearchResult, Context } from './types';
import { RateLimiter } from './rate-limiter';

export class DuckDuckGoSearcher {
  private static readonly BASE_URL = 'https://html.duckduckgo.com/html';
  private static readonly HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
  };

  private rateLimiter: RateLimiter;

  constructor() {
    this.rateLimiter = new RateLimiter(30); // 30 requests per minute
  }

  formatResultsForLLM(results: SearchResult[]): string {
    if (results.length === 0) {
      return "No results were found for your search query. This could be due to DuckDuckGo's bot detection or the query returned no matches. Please try rephrasing your search or try again in a few minutes.";
    }

    const output: string[] = [];
    output.push(`Found ${results.length} search results:\n`);

    for (const result of results) {
      output.push(`${result.position}. ${result.title}`);
      output.push(`   URL: ${result.link}`);
      output.push(`   Summary: ${result.snippet}`);
      output.push(''); // Empty line between results
    }

    return output.join('\n');
  }

  async search(query: string, ctx: Context, maxResults: number = 10): Promise<SearchResult[]> {
    try {
      // Apply rate limiting
      await this.rateLimiter.acquire();

      // Create form data for POST request
      const formData = new URLSearchParams();
      formData.append('q', query);
      formData.append('b', '');
      formData.append('kl', '');

      await ctx.info(`Searching DuckDuckGo for: ${query}`);

      const response = await axios.post(
        DuckDuckGoSearcher.BASE_URL,
        formData.toString(),
        {
          headers: {
            ...DuckDuckGoSearcher.HEADERS,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          timeout: 30000 // 30 seconds
        }
      );

      // Parse HTML response
      const $ = cheerio.load(response.data);
      if (!$) {
        await ctx.error('Failed to parse HTML response');
        return [];
      }

      const results: SearchResult[] = [];
      
      $('.result').each((index, element) => {
        const $result = $(element);
        const $title = $result.find('.result__title');
        
        if (!$title.length) return;

        const $link = $title.find('a');
        if (!$link.length) return;

        const title = $link.text().trim();
        let link = $link.attr('href') || '';

        // Skip ad results
        if (link.includes('y.js')) return;

        // Clean up DuckDuckGo redirect URLs
        if (link.startsWith('//duckduckgo.com/l/?uddg=')) {
          const uddgMatch = link.match(/uddg=([^&]+)/);
          if (uddgMatch) {
            link = decodeURIComponent(uddgMatch[1]);
          }
        }

        const $snippet = $result.find('.result__snippet');
        const snippet = $snippet.length ? $snippet.text().trim() : '';

        results.push({
          title,
          link,
          snippet,
          position: results.length + 1
        });

        return results.length < maxResults;
      });

      await ctx.info(`Successfully found ${results.length} results`);
      return results;

    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.code === 'ECONNABORTED') {
          await ctx.error('Search request timed out');
        } else {
          await ctx.error(`HTTP error occurred: ${error.message}`);
        }
      } else {
        await ctx.error(`Unexpected error during search: ${error instanceof Error ? error.message : String(error)}`);
        console.error('Search error:', error);
      }
      return [];
    }
  }
}
