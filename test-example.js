#!/usr/bin/env node

/**
 * Simple test script to verify the MCP server setup
 * This script can be used to test the server manually
 */

const { spawn } = require('child_process');
const path = require('path');

function testMCPServer() {
  console.log('🚀 Starting MCP Server test...\n');
  
  // Change to the project directory
  process.chdir(__dirname);
  
  // Try to run the built server first, fall back to ts-node
  const serverProcess = spawn('npm', ['run', 'dev'], {
    stdio: ['pipe', 'pipe', 'pipe'],
    shell: true
  });

  let serverOutput = '';
  let serverError = '';

  serverProcess.stdout.on('data', (data) => {
    serverOutput += data.toString();
    console.log('Server:', data.toString().trim());
  });

  serverProcess.stderr.on('data', (data) => {
    serverError += data.toString();
    console.error('Server Error:', data.toString().trim());
  });

  serverProcess.on('close', (code) => {
    if (code === 0) {
      console.log('\n✅ Server test completed successfully');
    } else {
      console.log(`\n❌ Server exited with code ${code}`);
    }
  });

  // Send a simple MCP initialization message after a short delay
  setTimeout(() => {
    const initMessage = JSON.stringify({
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
    
    console.log('\n📤 Sending initialization message...');
    serverProcess.stdin.write(initMessage + '\n');
    
    // Send tools/list request
    setTimeout(() => {
      const toolsMessage = JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/list",
        params: {}
      });
      
      console.log('📤 Requesting tools list...');
      serverProcess.stdin.write(toolsMessage + '\n');
      
      // Close the process after getting response
      setTimeout(() => {
        console.log('\n🔚 Closing test...');
        serverProcess.kill();
      }, 2000);
    }, 1000);
  }, 2000);

  // Handle process termination
  process.on('SIGINT', () => {
    console.log('\n\n🛑 Terminating test...');
    serverProcess.kill();
    process.exit(0);
  });
}

// Check if required dependencies are available
function checkDependencies() {
  const fs = require('fs');
  
  if (!fs.existsSync('package.json')) {
    console.error('❌ package.json not found');
    process.exit(1);
  }
  
  if (!fs.existsSync('src')) {
    console.error('❌ src directory not found');
    process.exit(1);
  }
  
  try {
    require('child_process').execSync('npm list @modelcontextprotocol/sdk', { stdio: 'pipe' });
  } catch (error) {
    console.log('⚠️  Dependencies not installed. Running npm install...');
    require('child_process').execSync('npm install', { stdio: 'inherit' });
  }
}

// Run the test
console.log('🔍 Checking dependencies...');
checkDependencies();
testMCPServer();
