# DuckDuckGo Search MCP Server (Node.js)

A Node.js implementation of the DuckDuckGo search MCP (Model Context Protocol) server, converted from the original Python version.

## Features

- **DuckDuckGo Search**: Search the web using DuckDuckGo's HTML interface
- **Web Content Fetching**: Fetch and parse content from web pages
- **Rate Limiting**: Built-in rate limiting to respect usage limits
- **Error Handling**: Comprehensive error handling and logging
- **TypeScript**: Fully typed implementation for better reliability

## Installation

1. Clone or download this repository
2. Install dependencies:

```bash
npm install
```

3. Build the project:

```bash
npm run build
```

## Usage

### Development Mode

Run the server in development mode with TypeScript compilation:

```bash
npm run dev
```

### Production Mode

Run the built server:

```bash
npm start
```

## MCP Tools

The server provides two tools:

### 1. `search`

Search DuckDuckGo and return formatted results.

**Parameters:**
- `query` (string, required): The search query
- `max_results` (number, optional): Maximum results to return (default: 10, max: 20)

**Example:**
```json
{
  "name": "search",
  "arguments": {
    "query": "Node.js web scraping",
    "max_results": 5
  }
}
```

### 2. `fetch_content`

Fetch and parse content from a webpage URL.

**Parameters:**
- `url` (string, required): The webpage URL to fetch

**Example:**
```json
{
  "name": "fetch_content",
  "arguments": {
    "url": "https://example.com"
  }
}
```

## Configuration

### Rate Limiting

- **Search**: 30 requests per minute
- **Content Fetching**: 20 requests per minute

These limits are automatically enforced to prevent overwhelming DuckDuckGo's servers.

### User Agent

The server uses a realistic browser user agent to avoid being blocked:

```
Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36
```

## Development

### Project Structure

```
src/
├── index.ts          # Main MCP server
├── types.ts          # TypeScript interfaces
├── rate-limiter.ts   # Rate limiting implementation
├── searcher.ts       # DuckDuckGo search functionality
└── fetcher.ts        # Web content fetching
```

### Scripts

- `npm run build`: Compile TypeScript to JavaScript
- `npm run dev`: Run in development mode with ts-node
- `npm start`: Run the built server
- `npm run clean`: Clean the build directory

## Dependencies

- `@modelcontextprotocol/sdk`: MCP server implementation
- `axios`: HTTP client for web requests
- `cheerio`: HTML parsing (server-side jQuery)
- `typescript`: TypeScript compiler

## Differences from Python Version

This Node.js implementation maintains feature parity with the original Python version:

| Feature | Python | Node.js |
|---------|--------|---------|
| HTTP Client | httpx | axios |
| HTML Parser | BeautifulSoup | cheerio |
| Rate Limiting | asyncio | Promises |
| Types | dataclasses | interfaces |
| MCP Server | FastMCP | @modelcontextprotocol/sdk |

## Error Handling

The server includes comprehensive error handling for:

- Network timeouts (30 seconds)
- HTTP errors
- HTML parsing failures
- Rate limiting
- Invalid parameters

All errors are logged and returned in a user-friendly format.

## License

MIT License
