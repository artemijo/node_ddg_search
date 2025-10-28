// Simple test to check if the modules load correctly
console.log('🔍 Testing module imports...');

try {
  // Test if the built modules can be loaded
  const searcher = require('./dist/searcher.js');
  const fetcher = require('./dist/fetcher.js');
  const rateLimiter = require('./dist/rate-limiter.js');
  
  console.log('✅ All modules loaded successfully');
  console.log('✅ DuckDuckGoSearcher class:', typeof searcher.DuckDuckGoSearcher);
  console.log('✅ WebContentFetcher class:', typeof fetcher.WebContentFetcher);
  console.log('✅ RateLimiter class:', typeof rateLimiter.RateLimiter);
  
  // Test basic instantiation
  const testRateLimiter = new rateLimiter.RateLimiter(10);
  const testSearcher = new searcher.DuckDuckGoSearcher();
  const testFetcher = new fetcher.WebContentFetcher();
  
  console.log('✅ All classes can be instantiated');
  
  // Test a simple rate limiter function
  testRateLimiter.acquire().then(() => {
    console.log('✅ Rate limiter works');
    console.log('🎉 All tests passed! The Node.js MCP server should work correctly.');
  }).catch(err => {
    console.error('❌ Rate limiter error:', err);
  });
  
} catch (error) {
  console.error('❌ Error loading modules:', error);
  process.exit(1);
}
