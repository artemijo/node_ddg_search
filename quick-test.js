const { spawn } = require('child_process');

console.log('🚀 Testing MCP Server startup...');

// Start the server
const server = spawn('node', ['dist/index.js'], {
  stdio: ['pipe', 'pipe', 'pipe']
});

let output = '';
let errorOutput = '';

server.stdout.on('data', (data) => {
  output += data.toString();
  console.log('STDOUT:', data.toString().trim());
});

server.stderr.on('data', (data) => {
  errorOutput += data.toString();
  console.log('STDERR:', data.toString().trim());
});

// Check if server started successfully
setTimeout(() => {
  if (errorOutput.includes('DDG Search MCP Server running on stdio')) {
    console.log('✅ Server started successfully!');
    
    // Test a simple MCP message
    const testMessage = JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2024-11-05",
        capabilities: {},
        clientInfo: {
          name: "test-client",
          version: "1.0.0"
        }
      }
    });
    
    console.log('📤 Sending test message...');
    server.stdin.write(testMessage + '\n');
    
    // Give it time to respond
    setTimeout(() => {
      console.log('🔚 Test complete. Stopping server...');
      server.kill();
      process.exit(0);
    }, 2000);
    
  } else {
    console.log('❌ Server did not start as expected');
    console.log('Error output:', errorOutput);
    server.kill();
    process.exit(1);
  }
}, 3000);

server.on('close', (code) => {
  console.log(`Server process exited with code ${code}`);
});

server.on('error', (err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
