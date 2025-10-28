import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { DuckDuckGoSearcher } from './searcher.js';
import { WebContentFetcher } from './fetcher.js';
import { Context } from './types.js';

class MCPContext implements Context {
  constructor(private server: Server) {}

  async info(message: string): Promise<void> {
    // Use server logging for info messages
    console.error(`[INFO] ${message}`);
  }

  async error(message: string): Promise<void> {
    // Use server logging for error messages
    console.error(`[ERROR] ${message}`);
  }
}

// Initialize searchers
const searcher = new DuckDuckGoSearcher();
const fetcher = new WebContentFetcher();

// Define the search tool
const searchTool: Tool = {
  name: 'search',
  description: 'Search DuckDuckGo and return formatted results.',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'The search query string'
      },
      max_results: {
        type: 'number',
        description: 'Maximum number of results to return (default: 10)',
        default: 10,
        minimum: 1,
        maximum: 20
      }
    },
    required: ['query']
  }
};

// Define the fetch_content tool
const fetchContentTool: Tool = {
  name: 'fetch_content',
  description: 'Fetch and parse content from a webpage URL.',
  inputSchema: {
    type: 'object',
    properties: {
      url: {
        type: 'string',
        description: 'The webpage URL to fetch content from',
        format: 'uri'
      }
    },
    required: ['url']
  }
};

// Set up the server
const server = new Server({
  name: 'ddg-search',
  version: '1.0.0',
}, {
  capabilities: {
    tools: {},
  },
});

// Register tools handler
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [searchTool, fetchContentTool]
  };
});

// Register tool call handler
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const context = new MCPContext(server);

  try {
    switch (request.params.name) {
      case 'search': {
        const query = request.params.arguments?.query as string;
        const maxResults = (request.params.arguments?.max_results as number) || 10;

        if (!query) {
          throw new Error('Query parameter is required');
        }

        const results = await searcher.search(query, context, maxResults);
        const formattedResults = searcher.formatResultsForLLM(results);

        return {
          content: [
            {
              type: 'text',
              text: formattedResults
            }
          ]
        };
      }

      case 'fetch_content': {
        const url = request.params.arguments?.url as string;

        if (!url) {
          throw new Error('URL parameter is required');
        }

        const content = await fetcher.fetchAndParse(url, context);

        return {
          content: [
            {
              type: 'text',
              text: content
            }
          ]
        };
      }

      default:
        throw new Error(`Unknown tool: ${request.params.name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    await context.error(`Error in ${request.params.name}: ${errorMessage}`);
    
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${errorMessage}`
        }
      ],
      isError: true
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('DDG Search MCP Server running on stdio');
}

// Handle process termination
process.on('SIGINT', async () => {
  console.error('Received SIGINT, shutting down gracefully');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.error('Received SIGTERM, shutting down gracefully');
  process.exit(0);
});

// Start the server
if (require.main === module) {
  main().catch((error) => {
    console.error('Server error:', error);
    process.exit(1);
  });
}
