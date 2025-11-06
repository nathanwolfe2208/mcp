# 🎯 Quick Reference Card

## Deploy in 3 Commands

```bash
cd report-builder-mcp
npm install
node http-server.js
```

**Your API is now running on http://localhost:3000** ✅

---

## 5 Tools Quick Reference

### 1. 📧 create_email_template
```bash
POST /format-email
{
  "content": "Your content",
  "recipient": "Name",
  "subject": "Title"
}
```

### 2. ✅ validate_output_quality
```bash
POST /check-quality
{
  "content": "Agent output",
  "role": "legal assistant"
}
```

### 3. 📄 format_report_html
```bash
POST /tools/format_report_html
{
  "title": "Report Title",
  "content": "Main content"
}
```

### 4. 📝 create_executive_summary
```bash
POST /tools/create_executive_summary
{
  "full_content": "Long text..."
}
```

### 5. 🎨 add_branding
```bash
POST /tools/add_branding
{
  "content": "Text",
  "brand_elements": {...}
}
```

---

## Health Check

```bash
curl http://localhost:3000/health
```

Expected: `{"status": "healthy"}`

---

## Test Audrey's Output

```bash
# 1. Copy Audrey's response
# 2. Run this:
curl -X POST http://localhost:3000/check-quality \
  -H "Content-Type: application/json" \
  -d '{"content": "PASTE_HERE", "role": "legal assistant"}'

# 3. Get quality score!
```

---

## Deploy to Replit

1. Upload files to Replit
2. Run: `npm install`
3. Click "Run" button
4. Get public URL

**Time: 5 minutes** ⏱️

---

## N8N Integration

Import this workflow from EXAMPLES.md:

```
Webhook → Check Quality → Format Email → Return
```

---

## File Guide

- **START_HERE.md** ← Read first
- **EXAMPLES.md** ← Copy test commands
- **DEPLOYMENT.md** ← Deploy instructions
- **README.md** ← Full docs

---

## Common Commands

```bash
# Install
npm install

# Test all tools
npm test

# Start HTTP server
node http-server.js

# Start MCP server (for Claude Desktop)
node server.js
```

---

## Action Items Status

- ✅ Validate Audrey → use `check-quality`
- ✅ Format outputs → use `format-email`
- ✅ MCP integration → 5 tools ready
- ✅ Platform ready → HTTP API live

---

## Endpoints at a Glance

```
GET  /health           Health check
GET  /tools            List all tools
POST /format-email     Quick email formatting
POST /check-quality    Quick quality check
POST /tools/:toolName  Execute any tool
```

---

## Quality Scores

- 80-100: ✅ GOOD - Send to customer
- 60-79: ⚠️ NEEDS WORK - Review first
- 0-59: ❌ POOR - Revise instructions

---

## Show Chris

> "Live API: https://your-url.com/health
> 5 tools working
> Tested with Audrey
> Ready for N8N"

---

## Emergency Troubleshooting

**Port in use?**
```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

**Module errors?**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Can't deploy?**
- Try Replit first (easiest)
- Check DEPLOYMENT.md
- Node.js 18+ required

---

## Your Next 15 Minutes

1. [ ] Extract ZIP
2. [ ] `npm install && npm test`
3. [ ] `node http-server.js`
4. [ ] Test one endpoint with curl
5. [ ] Show Chris ✨

---

**Print this card and keep it handy!** 📋
