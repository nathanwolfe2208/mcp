# 🚀 Deployment Guide

## Option 1: Deploy to Replit (Easiest - 5 minutes)

### Step 1: Create Replit Account
1. Go to https://replit.com
2. Sign up (free account is fine)

### Step 2: Import This Project
1. Click "Create Repl"
2. Choose "Import from GitHub" OR
3. Create a blank Node.js repl and upload these files

### Step 3: Install & Run
```bash
# In the Replit shell
npm install
node http-server.js
```

### Step 4: Test It
- Replit will show you a webview
- Click the URL (looks like: `https://project-name.username.repl.co`)
- You should see the API documentation

### Step 5: Get Your Public URL
- Your MCP API is now live at: `https://your-repl.repl.co`
- Use this URL in your N8N workflows!

**Example N8N HTTP Request:**
```
https://your-repl.repl.co/format-email
```

---

## Option 2: Deploy to Railway (Production - 10 minutes)

### Step 1: Push to GitHub
```bash
git init
git add .
git commit -m "Initial MCP server"
git remote add origin https://github.com/yourusername/report-builder-mcp.git
git push -u origin main
```

### Step 2: Deploy to Railway
1. Go to https://railway.app
2. Sign up with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Choose your `report-builder-mcp` repo
6. Railway will auto-detect Node.js and deploy!

### Step 3: Get Your URL
1. Click on your deployment
2. Go to "Settings" → "Generate Domain"
3. Your API is now at: `https://your-project.up.railway.app`

### Step 4: Configure Environment (Optional)
- Add environment variables if needed
- Railway gives you $5 free credit monthly

---

## Option 3: Deploy to Render (Alternative - 10 minutes)

### Step 1: Push to GitHub (same as Railway)

### Step 2: Deploy to Render
1. Go to https://render.com
2. Sign up (free tier available)
3. Click "New +" → "Web Service"
4. Connect your GitHub repo
5. Configure:
   - **Name:** report-builder-mcp
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `node http-server.js`
6. Click "Create Web Service"

### Step 3: Wait for Deploy (2-3 minutes)
- Render will build and deploy automatically
- Your URL: `https://your-service.onrender.com`

**Note:** Free tier spins down after inactivity, but great for testing!

---

## Option 4: Local Development + ngrok (Testing)

Perfect for testing before deploying:

### Step 1: Install
```bash
npm install
```

### Step 2: Run Locally
```bash
node http-server.js
```
Server runs at `http://localhost:3000`

### Step 3: Expose with ngrok (Optional)
```bash
# Install ngrok: https://ngrok.com/download
ngrok http 3000
```

ngrok gives you a public URL like: `https://abc123.ngrok.io`

Now your local MCP is accessible from anywhere (including N8N)!

---

## Connecting to Your Platform

Once deployed, here's how to integrate:

### In N8N Workflow

1. Create HTTP Request node
2. Set URL: `https://your-deployed-url.com/format-email`
3. Method: POST
4. Body:
```json
{
  "content": "{{ $json.agent_output }}",
  "recipient": "{{ $json.customer_name }}",
  "subject": "{{ $json.report_title }}",
  "sender": "{{ $json.agent_name }}"
}
```

### In Your Platform (Direct Integration)

If your platform supports webhooks/HTTP:

```javascript
const mcpResponse = await fetch('https://your-mcp-url.com/format-email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    content: agentOutput,
    recipient: customerName,
    subject: reportTitle,
    sender: agentName
  })
});

const { email } = await mcpResponse.json();
// Use the formatted email
```

---

## Testing Your Deployment

### Quick Health Check
```bash
curl https://your-deployed-url.com/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "Report Builder MCP",
  "version": "1.0.0",
  "timestamp": "2025-11-05T..."
}
```

### Test a Tool
```bash
curl -X POST https://your-deployed-url.com/format-email \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Test content",
    "recipient": "Test User",
    "subject": "Test Email"
  }'
```

---

## Monitoring Your Deployment

### Replit
- Built-in logs in the console
- Can see all requests in real-time

### Railway
- Click "View Logs" in your deployment
- Shows all HTTP requests and errors
- Built-in metrics dashboard

### Render
- "Logs" tab shows recent activity
- "Metrics" tab for performance
- Email alerts for downtime

---

## Troubleshooting Deployments

### "Module not found" Error
```bash
# Make sure package.json is included
# Railway/Render will run: npm install
# Check build logs for errors
```

### Port Issues
- Replit: Uses port 3000 automatically
- Railway/Render: Use `process.env.PORT || 3000`
- Already configured in http-server.js ✅

### Memory/Timeout Issues
- Free tiers have limits (~512MB RAM)
- MCP calls timeout after 10 seconds (configurable)
- Upgrade to paid tier if needed

---

## Cost Estimates

**Replit:**
- Free: Always-on during active use
- Hacker ($7/mo): Always-on, faster
- Best for: Testing & development

**Railway:**
- Free: $5 credit/month (enough for testing)
- Pro ($5/mo): $5 credit + $0.000463/GB-hour
- Best for: Production use

**Render:**
- Free: Spins down after 15min inactivity
- Starter ($7/mo): Always-on
- Best for: Budget production

**Recommendation:** Start with Replit for testing, move to Railway for production.

---

## Next Steps After Deployment

1. ✅ Test all endpoints with EXAMPLES.md commands
2. ✅ Create N8N workflow using the provided JSON
3. ✅ Connect to your "Audrey" agent for testing
4. ✅ Monitor logs to see requests coming through
5. ✅ Share the URL with Chris for review

---

## Security Considerations

**For Production:**
1. Add API key authentication:
```javascript
// In http-server.js
app.use((req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  if (apiKey !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
});
```

2. Add rate limiting:
```bash
npm install express-rate-limit
```

3. Add CORS restrictions:
```javascript
// Limit to your platform domain
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'https://yourplatform.com');
  next();
});
```

4. Use environment variables for sensitive data

---

## Getting Help

**Deployment Issues:**
- Railway: https://railway.app/discord
- Render: https://render.com/support
- Replit: https://replit.com/support

**MCP Issues:**
- MCP Docs: https://modelcontextprotocol.io
- Discord: https://discord.gg/anthropic

**Platform Integration:**
- Ask Chris or check your platform docs
- Test with ngrok first before deploying

---

## Quick Start Checklist

- [ ] Code pushed to GitHub
- [ ] Deployed to Railway/Replit/Render
- [ ] Health check returns 200 OK
- [ ] Test one tool with curl
- [ ] N8N workflow created
- [ ] Connected to platform
- [ ] Tested with real agent output
- [ ] Shared with team

**Estimated total time: 15 minutes** 🚀

Need help? Check EXAMPLES.md for testing commands!
