# API Testing Examples

## Quick Start Testing

### 1. Start the HTTP server
```bash
npm install express
node http-server.js
```

Server will run on http://localhost:3000

---

## cURL Commands for Testing

### Health Check
```bash
curl http://localhost:3000/health
```

### List Available Tools
```bash
curl http://localhost:3000/tools
```

---

## Test Format Email

### Basic Email Formatting
```bash
curl -X POST http://localhost:3000/format-email \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Based on our Q4 analysis, revenue increased by 15% compared to Q3. Key drivers were product launches in November and improved customer retention rates. The marketing team exceeded lead generation targets by 23%.",
    "recipient": "Sarah Johnson",
    "subject": "Q4 Performance Summary",
    "sender": "Audrey - Financial Analyst",
    "branding": "TechCorp Analytics Division"
  }'
```

### Email with No Disclaimer
```bash
curl -X POST http://localhost:3000/format-email \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Your appointment is confirmed for Tuesday, November 12th at 2:00 PM. Please arrive 10 minutes early.",
    "recipient": "Michael Chen",
    "subject": "Appointment Confirmation",
    "sender": "Office Manager Bot",
    "include_disclaimer": false
  }'
```

---

## Test Quality Validation

### Good Quality Response
```bash
curl -X POST http://localhost:3000/check-quality \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Under Section 271 of the contract, the termination clause requires 30 days written notice. Based on precedent in Smith v. Johnson (2019), the liability cap would apply here. I recommend reviewing clauses 4.2 and 4.3 before proceeding.",
    "role": "legal assistant"
  }'
```

### Poor Quality Response (Generic AI Language)
```bash
curl -X POST http://localhost:3000/check-quality \
  -H "Content-Type: application/json" \
  -d '{
    "content": "As an AI, I cannot provide legal advice. I do not have access to specific case law. You should consult with a licensed attorney for your situation.",
    "role": "legal assistant"
  }'
```

---

## Test Executive Summary
```bash
curl -X POST http://localhost:3000/tools/create_executive_summary \
  -H "Content-Type: application/json" \
  -d '{
    "full_content": "The quarterly performance review shows significant improvements across multiple metrics. Revenue grew 18% year-over-year, reaching $2.4M. Customer acquisition costs decreased by 12%, while retention improved to 94%. The engineering team shipped 47 features, including major platform updates. Support tickets decreased by 23% due to improved documentation. Employee satisfaction scores rose to 8.2/10. Three new enterprise clients were signed. The marketing campaign generated 1,200 qualified leads. Technical debt was reduced by implementing automated testing. Cloud infrastructure costs were optimized, saving $15K monthly.",
    "max_points": 5,
    "include_recommendations": true
  }'
```

---

## Test HTML Report Generation
```bash
curl -X POST http://localhost:3000/tools/format_report_html \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Monthly Sales Performance Report",
    "summary": "Sales exceeded targets by 12% with strong performance in Enterprise segment",
    "sections": [
      {
        "title": "Key Metrics",
        "content": "Revenue: $450K (+12% MoM), New Customers: 34, Average Deal Size: $13.2K"
      },
      {
        "title": "Top Performers",
        "content": "Sarah M. closed 8 deals ($106K), Mike R. closed 6 deals ($89K), Lisa K. closed 7 deals ($92K)"
      },
      {
        "title": "Challenges",
        "content": "Q4 pipeline needs attention. 15 deals in negotiation stage for 3+ weeks"
      }
    ],
    "branding": "SalesForce Pro"
  }' > report.html
```

Then open `report.html` in your browser to see the formatted report!

---

## Test Branding Application
```bash
curl -X POST http://localhost:3000/tools/add_branding \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Customer satisfaction improved to 96%. Support response time decreased to 2.4 hours. Product adoption rate increased by 34%.",
    "client_id": "techcorp-001",
    "brand_elements": {
      "company_name": "TechCorp Solutions",
      "primary_color": "#0066cc",
      "tagline": "Innovation Through Intelligence"
    }
  }'
```

---

## Testing with Your Platform Agents

### Example: Test Audrey's Output
```bash
# 1. Get output from Audrey (your legal assistant agent)
# 2. Test its quality:

curl -X POST http://localhost:3000/check-quality \
  -H "Content-Type: application/json" \
  -d '{
    "content": "PASTE_AUDREY_OUTPUT_HERE",
    "role": "legal assistant"
  }'

# 3. If quality is good, format it for email:

curl -X POST http://localhost:3000/format-email \
  -H "Content-Type: application/json" \
  -d '{
    "content": "PASTE_AUDREY_OUTPUT_HERE",
    "recipient": "CLIENT_NAME",
    "subject": "Legal Analysis Results",
    "sender": "Audrey - Legal Assistant"
  }'
```

---

## N8N Workflow JSON

Copy this workflow into N8N for automatic integration:

```json
{
  "name": "MCP Report Builder Integration",
  "nodes": [
    {
      "parameters": {
        "httpMethod": "POST",
        "path": "agent-output",
        "responseMode": "responseNode",
        "options": {}
      },
      "name": "Webhook - Agent Output",
      "type": "n8n-nodes-base.webhook",
      "position": [250, 300],
      "webhookId": "your-webhook-id"
    },
    {
      "parameters": {
        "method": "POST",
        "url": "https://your-mcp-server.com/check-quality",
        "authentication": "none",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "content",
              "value": "={{ $json.agent_output }}"
            },
            {
              "name": "role",
              "value": "={{ $json.agent_role }}"
            }
          ]
        },
        "options": {}
      },
      "name": "Check Output Quality",
      "type": "n8n-nodes-base.httpRequest",
      "position": [450, 300]
    },
    {
      "parameters": {
        "conditions": {
          "number": [
            {
              "value1": "={{ $json.analysis.quality_score }}",
              "operation": "larger",
              "value2": 70
            }
          ]
        }
      },
      "name": "Quality Check",
      "type": "n8n-nodes-base.if",
      "position": [650, 300]
    },
    {
      "parameters": {
        "method": "POST",
        "url": "https://your-mcp-server.com/format-email",
        "sendBody": true,
        "bodyParameters": {
          "parameters": [
            {
              "name": "content",
              "value": "={{ $node['Webhook - Agent Output'].json.agent_output }}"
            },
            {
              "name": "recipient",
              "value": "={{ $node['Webhook - Agent Output'].json.recipient }}"
            },
            {
              "name": "subject",
              "value": "={{ $node['Webhook - Agent Output'].json.subject }}"
            },
            {
              "name": "sender",
              "value": "={{ $node['Webhook - Agent Output'].json.agent_name }}"
            }
          ]
        }
      },
      "name": "Format Email",
      "type": "n8n-nodes-base.httpRequest",
      "position": [850, 200]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ $json }}"
      },
      "name": "Return Success",
      "type": "n8n-nodes-base.respondToWebhook",
      "position": [1050, 200]
    },
    {
      "parameters": {
        "respondWith": "json",
        "responseBody": "={{ { \"error\": \"Quality check failed\", \"issues\": $node['Check Output Quality'].json.analysis.issues } }}"
      },
      "name": "Return Quality Issues",
      "type": "n8n-nodes-base.respondToWebhook",
      "position": [850, 400]
    }
  ],
  "connections": {
    "Webhook - Agent Output": {
      "main": [
        [
          {
            "node": "Check Output Quality",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Check Output Quality": {
      "main": [
        [
          {
            "node": "Quality Check",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Quality Check": {
      "main": [
        [
          {
            "node": "Format Email",
            "type": "main",
            "index": 0
          }
        ],
        [
          {
            "node": "Return Quality Issues",
            "type": "main",
            "index": 0
          }
        ]
      ]
    },
    "Format Email": {
      "main": [
        [
          {
            "node": "Return Success",
            "type": "main",
            "index": 0
          }
        ]
      ]
    }
  }
}
```

### How to Use the N8N Workflow:

1. Import the JSON into N8N
2. Update the MCP server URL in the HTTP Request nodes
3. Activate the workflow
4. Send POST requests to the webhook URL with:
```json
{
  "agent_output": "The agent's response text...",
  "agent_role": "legal assistant",
  "agent_name": "Audrey",
  "recipient": "John Smith",
  "subject": "Legal Analysis"
}
```

---

## Testing Against Your Action Items

### Action Item: "Test and tweak Audrey's responses"
```bash
# Step 1: Get Audrey's output from your platform
# Step 2: Check quality
curl -X POST http://localhost:3000/check-quality \
  -H "Content-Type: application/json" \
  -d '{
    "content": "AUDREY_OUTPUT_HERE",
    "role": "legal assistant"
  }'

# Step 3: Review quality_score and suggestions
# Step 4: Adjust Audrey's instructions based on feedback
```

### Action Item: "Implement method for agents to format outputs"
```bash
# Use format-email endpoint in your agent workflow
curl -X POST http://localhost:3000/format-email \
  -H "Content-Type: application/json" \
  -d '{
    "content": "AGENT_OUTPUT",
    "recipient": "CUSTOMER_NAME",
    "subject": "REPORT_TITLE",
    "sender": "AGENT_NAME"
  }'
```

---

## Load Testing

Test with multiple concurrent requests:
```bash
# Install Apache Bench
# Ubuntu/Debian: apt-get install apache2-utils
# Mac: brew install httpd

# Run 100 requests, 10 concurrent
ab -n 100 -c 10 -T 'application/json' \
  -p test-data.json \
  http://localhost:3000/check-quality
```

---

## Monitoring

Check server health periodically:
```bash
# Simple health monitoring
watch -n 5 'curl -s http://localhost:3000/health | jq'
```

Add this to your platform's monitoring dashboard!
