import express from 'express';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(express.json());

// CORS middleware for platform integration
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'Report Builder MCP',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// List available tools
app.get('/tools', (req, res) => {
  res.json({
    tools: [
      {
        name: 'create_email_template',
        description: 'Converts raw agent output into email-ready format',
        endpoint: '/tools/create_email_template'
      },
      {
        name: 'format_report_html',
        description: 'Formats agent output as professional HTML report',
        endpoint: '/tools/format_report_html'
      },
      {
        name: 'create_executive_summary',
        description: 'Condenses long outputs into executive summary',
        endpoint: '/tools/create_executive_summary'
      },
      {
        name: 'add_branding',
        description: 'Applies client-specific branding to content',
        endpoint: '/tools/add_branding'
      },
      {
        name: 'validate_output_quality',
        description: 'Checks agent output quality and provides suggestions',
        endpoint: '/tools/validate_output_quality'
      }
    ]
  });
});

// Generic tool execution endpoint
app.post('/tools/:toolName', async (req, res) => {
  const { toolName } = req.params;
  const args = req.body;

  try {
    const result = await callMCPTool(toolName, args);
    res.json({
      success: true,
      tool: toolName,
      result: result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      tool: toolName,
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Function to call MCP server tool
function callMCPTool(toolName, args) {
  return new Promise((resolve, reject) => {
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
    
    // Send MCP request
    const request = {
      jsonrpc: "2.0",
      id: Date.now(),
      method: "tools/call",
      params: {
        name: toolName,
        arguments: args
      }
    };
    
    mcpProcess.stdin.write(JSON.stringify(request) + '\n');
    mcpProcess.stdin.end();
    
    // Collect response
    mcpProcess.on('close', (code) => {
      if (code !== 0 && errorOutput) {
        return reject(new Error(`MCP process failed: ${errorOutput}`));
      }
      
      try {
        // Parse output - look for JSON response
        const lines = output.split('\n').filter(line => line.trim());
        
        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);
            if (parsed.result && parsed.result.content) {
              return resolve(parsed.result.content[0].text);
            }
          } catch (e) {
            // Not JSON, skip
          }
        }
        
        reject(new Error('No valid response from MCP server'));
      } catch (error) {
        reject(error);
      }
    });
    
    // Timeout after 10 seconds
    setTimeout(() => {
      mcpProcess.kill();
      reject(new Error('MCP request timeout'));
    }, 10000);
  });
}

// Convenience endpoints for common operations
app.post('/format-email', async (req, res) => {
  const { content, recipient, subject } = req.body;
  
  if (!content || !recipient || !subject) {
    return res.status(400).json({
      error: 'Missing required fields: content, recipient, subject'
    });
  }
  
  try {
    const result = await callMCPTool('create_email_template', {
      content,
      recipient_name: recipient,
      subject,
      sender_name: req.body.sender || 'AI Operations Team',
      branding: req.body.branding,
      include_disclaimer: req.body.include_disclaimer !== false
    });
    
    res.json({
      success: true,
      email: result
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.post('/check-quality', async (req, res) => {
  const { content, role } = req.body;
  
  if (!content) {
    return res.status(400).json({
      error: 'Missing required field: content'
    });
  }
  
  try {
    const result = await callMCPTool('validate_output_quality', {
      content,
      expected_role: role,
      check_tone: true
    });
    
    res.json({
      success: true,
      analysis: JSON.parse(result)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Documentation endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'Report Builder MCP API',
    version: '1.0.0',
    description: 'HTTP wrapper for Report Builder MCP server',
    documentation: {
      health: 'GET /health - Check service status',
      tools: 'GET /tools - List available tools',
      execute: 'POST /tools/:toolName - Execute a tool',
      formatEmail: 'POST /format-email - Quick email formatting',
      checkQuality: 'POST /check-quality - Quick quality check'
    },
    examples: {
      formatEmail: {
        url: 'POST /format-email',
        body: {
          content: 'Your content here',
          recipient: 'John Smith',
          subject: 'Report Title',
          sender: 'AI Agent Name',
          branding: 'Company Name'
        }
      },
      checkQuality: {
        url: 'POST /check-quality',
        body: {
          content: 'Agent output to validate',
          role: 'legal assistant'
        }
      }
    }
  });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Report Builder MCP API running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`📚 Documentation: http://localhost:${PORT}/`);
  console.log(`🔧 Tools list: http://localhost:${PORT}/tools`);
});
