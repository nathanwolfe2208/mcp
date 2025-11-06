#!/usr/bin/env node

/**
 * Test script for Report Builder MCP
 * Run with: node test-server.js
 */

import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

console.log('🧪 Testing Report Builder MCP Server...\n');

// Test cases
const tests = [
  {
    name: "Create Email Template",
    request: {
      jsonrpc: "2.0",
      id: 1,
      method: "tools/call",
      params: {
        name: "create_email_template",
        arguments: {
          content: "Based on our analysis, Q4 revenue exceeded expectations by 15%. Key drivers included strong product launches and improved customer retention.",
          recipient_name: "John Smith",
          subject: "Q4 Performance Report",
          sender_name: "Audrey - Financial Analyst",
          branding: "TechCorp Analytics Division"
        }
      }
    }
  },
  {
    name: "Validate Output Quality",
    request: {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/call",
      params: {
        name: "validate_output_quality",
        arguments: {
          content: "As an AI, I don't have access to real-time data, but I can help you understand legal concepts. You should consult a lawyer for specific advice.",
          expected_role: "legal assistant"
        }
      }
    }
  },
  {
    name: "Create Executive Summary",
    request: {
      jsonrpc: "2.0",
      id: 3,
      method: "tools/call",
      params: {
        name: "create_executive_summary",
        arguments: {
          full_content: "The quarterly analysis reveals significant growth in customer acquisition. Our marketing campaigns achieved a 45% increase in leads. The sales team closed 23% more deals compared to last quarter. Customer satisfaction scores improved by 12 points. We identified three key areas for improvement: response time, product documentation, and onboarding process. The technical infrastructure proved stable with 99.9% uptime. Budget utilization was optimal at 94%. Team productivity metrics exceeded targets across all departments.",
          max_points: 4,
          include_recommendations: true
        }
      }
    }
  }
];

// Function to test each case
async function runTest(test) {
  return new Promise((resolve) => {
    console.log(`\n${'─'.repeat(60)}`);
    console.log(`📝 Test: ${test.name}`);
    console.log(`${'─'.repeat(60)}`);
    
    const serverPath = join(__dirname, 'server.js');
    const mcpProcess = spawn('node', [serverPath]);
    
    let output = '';
    let errorOutput = '';
    
    mcpProcess.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    mcpProcess.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });
    
    // Send the test request
    mcpProcess.stdin.write(JSON.stringify(test.request) + '\n');
    
    // Wait for response
    setTimeout(() => {
      mcpProcess.kill();
      
      try {
        // Parse output - look for JSON response
        const lines = output.split('\n').filter(line => line.trim());
        let response = null;
        
        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.result) {
              response = parsed;
              break;
            }
          } catch (e) {
            // Not JSON, skip
          }
        }
        
        if (response && response.result) {
          console.log('✅ SUCCESS');
          console.log('\nResponse:');
          const content = response.result.content[0].text;
          console.log(content.substring(0, 500) + (content.length > 500 ? '...' : ''));
        } else {
          console.log('⚠️  No valid response received');
          if (errorOutput) {
            console.log('Server stderr:', errorOutput);
          }
        }
      } catch (error) {
        console.log('❌ FAILED:', error.message);
      }
      
      resolve();
    }, 2000);
  });
}

// Run all tests
async function runAllTests() {
  for (const test of tests) {
    await runTest(test);
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('✨ Testing complete!');
  console.log('='.repeat(60));
  console.log('\nTo use this MCP server:');
  console.log('1. Install in Claude Desktop config');
  console.log('2. Or wrap in HTTP API for platform integration');
  console.log('3. Connect to N8N workflows\n');
}

runAllTests().catch(console.error);
