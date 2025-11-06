# 🏗️ Architecture & Integration Flow

## How Everything Connects

```
┌─────────────────────────────────────────────────────────────────┐
│                    YOUR AI OPERATIONS PLATFORM                   │
│                         (TDM Platform)                           │
└────────────┬────────────────────────────────────┬────────────────┘
             │                                    │
             │ Agent Output                       │ Customer Request
             │                                    │
             ▼                                    ▼
    ┌────────────────┐                  ┌─────────────────┐
    │  Agent: Audrey │                  │   N8N Workflow  │
    │ (Legal Assist) │                  │   Automation    │
    └────────┬───────┘                  └────────┬────────┘
             │                                    │
             │ Response Text                      │ HTTP POST
             │                                    │
             └────────────────┬───────────────────┘
                              │
                              ▼
                ┌──────────────────────────────┐
                │   REPORT BUILDER MCP API     │
                │  https://your-mcp.repl.co    │
                └──────────────┬───────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐   ┌──────────────────┐   ┌─────────────┐
│ Check Quality │   │  Format Email    │   │ Create HTML │
│   Tool        │   │     Tool         │   │   Report    │
└───────┬───────┘   └────────┬─────────┘   └──────┬──────┘
        │                    │                     │
        │ Quality Score      │ Formatted Email     │ HTML Report
        │                    │                     │
        └────────────────────┼─────────────────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │  Final Output   │
                    │  to Customer    │
                    └─────────────────┘
```

## Integration Patterns

### Pattern 1: Quality Check Before Sending
```
1. Audrey generates legal analysis
2. Send to MCP: validate_output_quality
3. If score > 80:
   ├─ Format with create_email_template
   └─ Send to customer
4. If score < 80:
   ├─ Log issues for review
   └─ Request human review
```

### Pattern 2: Automated Report Generation
```
1. Agent completes analysis
2. Send to MCP: format_report_html
3. Add branding: add_branding
4. Email to customer automatically
```

### Pattern 3: Executive Summary Pipeline
```
1. Long-form report from agent
2. Send to MCP: create_executive_summary
3. Format: create_email_template
4. Deliver both versions to customer
```

## Data Flow Example

### Input (from your platform agent):
```json
{
  "agent_name": "Audrey",
  "agent_output": "Based on Section 271 of the contract...",
  "customer_name": "John Smith",
  "report_type": "legal_analysis"
}
```

### Step 1: Quality Check
```http
POST /check-quality
{
  "content": "Based on Section 271...",
  "role": "legal assistant"
}
```

### Response:
```json
{
  "quality_score": 92,
  "status": "GOOD",
  "issues": [],
  "suggestions": []
}
```

### Step 2: Format for Email
```http
POST /format-email
{
  "content": "Based on Section 271...",
  "recipient": "John Smith",
  "subject": "Legal Analysis - Contract Review",
  "sender": "Audrey - Legal Assistant"
}
```

### Response:
```
Subject: Legal Analysis - Contract Review

Dear John Smith,

Based on Section 271 of the contract...

---
This message was prepared with AI assistance.

Best regards,
Audrey - Legal Assistant
```

### Step 3: Deliver to Customer ✅

## N8N Workflow Visualization

```
┌─────────────┐
│  Webhook    │ ← Platform sends agent output
│   Trigger   │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   HTTP:     │
│ Check       │ → POST /check-quality
│ Quality     │
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ If Quality  │
│  Score > 80 │
└──┬───────┬──┘
   │ YES   │ NO
   │       └────────────┐
   ▼                    ▼
┌─────────────┐  ┌──────────────┐
│   HTTP:     │  │  Log Error   │
│ Format      │  │  & Alert     │
│ Email       │  └──────────────┘
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Return    │
│  Formatted  │
│   Email     │
└─────────────┘
```

## Technology Stack

```
┌──────────────────────────────────────────┐
│         YOUR PLATFORM LAYER              │
│  • TDM Platform (Agent Management)       │
│  • N8N (Workflow Automation)             │
│  • MCP Integration (Agent Tools)         │
└──────────────┬───────────────────────────┘
               │
┌──────────────▼───────────────────────────┐
│         MCP SERVER LAYER                 │
│  • Express.js (HTTP API)                 │
│  • @modelcontextprotocol/sdk             │
│  • Node.js 18+                           │
└──────────────┬───────────────────────────┘
               │
┌──────────────▼───────────────────────────┐
│         DEPLOYMENT LAYER                 │
│  • Replit (Testing)                      │
│  • Railway (Production)                  │
│  • Render (Alternative)                  │
└──────────────────────────────────────────┘
```

## File Structure

```
report-builder-mcp/
├── server.js                    ← MCP server (stdio)
├── http-server.js              ← HTTP wrapper for platform
├── test-server.js              ← Automated tests
├── package.json                ← Dependencies
├── .replit                     ← Replit config
├── railway.json                ← Railway config
├── START_HERE.md              ← Quick start guide
├── README.md                   ← Full documentation
├── EXAMPLES.md                 ← Testing commands
└── DEPLOYMENT.md               ← Deploy instructions
```

## Security Architecture

```
┌─────────────────────────────────────────┐
│          PUBLIC INTERNET                │
└──────────────┬──────────────────────────┘
               │
               │ HTTPS (TLS 1.3)
               │
┌──────────────▼──────────────────────────┐
│         DEPLOYED MCP API                │
│  • CORS: Configured domains only        │
│  • Rate Limiting: 100 req/hour          │
│  • API Key: Optional authentication     │
└──────────────┬──────────────────────────┘
               │
               │ Internal Communication
               │
┌──────────────▼──────────────────────────┐
│         MCP TOOLS                       │
│  • Input validation                     │
│  • Error handling                       │
│  • Timeout protection (10s)             │
└─────────────────────────────────────────┘
```

## Scaling Considerations

### Current Setup (Good for 0-1000 requests/day):
- Single MCP instance
- Free tier hosting
- 10s timeout per request

### Scale to 1000-10000 requests/day:
- Railway Pro ($5/mo)
- Add Redis caching
- Implement request queuing

### Scale to 10000+ requests/day:
- Multiple MCP instances
- Load balancer
- Dedicated database
- Monitoring (Datadog/New Relic)

## Monitoring Setup

```javascript
// Add to http-server.js for basic monitoring

let requestCount = 0;
let errorCount = 0;

app.use((req, res, next) => {
  requestCount++;
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

app.get('/metrics', (req, res) => {
  res.json({
    total_requests: requestCount,
    total_errors: errorCount,
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});
```

## Error Handling Flow

```
Request → Validate Input
            │
            ├─ Invalid → Return 400 Bad Request
            │
            ▼
         Call MCP Tool
            │
            ├─ Timeout → Return 504 Gateway Timeout
            ├─ Error → Log & Return 500 Internal Error
            │
            ▼
       Parse Response
            │
            ├─ Invalid → Return 502 Bad Gateway
            │
            ▼
     Return Success 200
```

## Development Workflow

```
1. Local Development
   ├─ Edit server.js
   ├─ Run: npm test
   └─ Test: node http-server.js

2. Commit & Push
   ├─ git add .
   ├─ git commit -m "Add feature"
   └─ git push origin main

3. Auto-Deploy
   ├─ Railway detects push
   ├─ Runs: npm install
   ├─ Starts: node http-server.js
   └─ Goes live automatically

4. Test Production
   ├─ curl https://your-app.railway.app/health
   └─ Monitor logs in Railway dashboard
```

## Quick Reference URLs

After deployment, your MCP will have these endpoints:

```
Base URL: https://your-mcp.repl.co

GET  /                          → API documentation
GET  /health                    → Health check
GET  /tools                     → List all tools

POST /tools/create_email_template
POST /tools/format_report_html
POST /tools/create_executive_summary
POST /tools/add_branding
POST /tools/validate_output_quality

POST /format-email              → Convenience endpoint
POST /check-quality             → Convenience endpoint
```

## Testing Checklist

- [ ] Local: `npm test` passes
- [ ] Local: `curl http://localhost:3000/health` works
- [ ] Deployed: Health check returns 200
- [ ] Deployed: Tools list loads
- [ ] N8N: Workflow receives response
- [ ] Platform: Agent output gets formatted
- [ ] End-to-end: Customer receives formatted email

---

**This architecture supports your action items and scales with your platform growth!**
