#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// Create the MCP server
const server = new Server(
  {
    name: "report-builder-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define your tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "create_email_template",
        description: "Converts raw agent output into an email-ready format with proper formatting, subject line, and professional structure",
        inputSchema: {
          type: "object",
          properties: {
            content: {
              type: "string",
              description: "The raw content from the AI agent to format",
            },
            recipient_name: {
              type: "string",
              description: "Name of the email recipient",
            },
            subject: {
              type: "string",
              description: "Email subject line",
            },
            sender_name: {
              type: "string",
              description: "Name of the sender/agent (optional)",
              default: "AI Operations Team",
            },
            branding: {
              type: "string",
              description: "Client branding identifier (optional)",
            },
            include_disclaimer: {
              type: "boolean",
              description: "Whether to include AI-generated disclaimer",
              default: true,
            },
          },
          required: ["content", "recipient_name", "subject"],
        },
      },
      {
        name: "format_report_html",
        description: "Formats agent output as a professional HTML report with sections, styling, and proper structure",
        inputSchema: {
          type: "object",
          properties: {
            title: {
              type: "string",
              description: "Report title",
            },
            content: {
              type: "string",
              description: "Main report content",
            },
            sections: {
              type: "array",
              description: "Array of report sections with titles and content",
              items: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  content: { type: "string" },
                },
              },
            },
            summary: {
              type: "string",
              description: "Executive summary (optional)",
            },
            branding: {
              type: "string",
              description: "Client branding/company name",
            },
          },
          required: ["title", "content"],
        },
      },
      {
        name: "create_executive_summary",
        description: "Condenses long agent outputs into a concise executive summary with key points and recommendations",
        inputSchema: {
          type: "object",
          properties: {
            full_content: {
              type: "string",
              description: "The full content to summarize",
            },
            max_points: {
              type: "number",
              description: "Maximum number of key points to extract",
              default: 5,
            },
            include_recommendations: {
              type: "boolean",
              description: "Whether to include actionable recommendations",
              default: true,
            },
          },
          required: ["full_content"],
        },
      },
      {
        name: "add_branding",
        description: "Applies client-specific branding (headers, footers, colors, logos) to formatted content",
        inputSchema: {
          type: "object",
          properties: {
            content: {
              type: "string",
              description: "Content to brand",
            },
            client_id: {
              type: "string",
              description: "Client identifier for branding lookup",
            },
            brand_elements: {
              type: "object",
              description: "Custom brand elements to apply",
              properties: {
                primary_color: { type: "string" },
                company_name: { type: "string" },
                logo_url: { type: "string" },
                tagline: { type: "string" },
              },
            },
          },
          required: ["content"],
        },
      },
      {
        name: "validate_output_quality",
        description: "Checks agent output quality - detects generic AI language, ensures specialization, and provides improvement suggestions",
        inputSchema: {
          type: "object",
          properties: {
            content: {
              type: "string",
              description: "Agent output to validate",
            },
            expected_role: {
              type: "string",
              description: "Expected role specialization (e.g., 'legal assistant', 'marketing expert')",
            },
            check_tone: {
              type: "boolean",
              description: "Check for appropriate professional tone",
              default: true,
            },
          },
          required: ["content"],
        },
      },
    ],
  };
});

// Handle tool execution
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    if (name === "create_email_template") {
      const { 
        content, 
        recipient_name, 
        subject, 
        sender_name = "AI Operations Team",
        branding,
        include_disclaimer = true 
      } = args;

      const emailTemplate = `Subject: ${subject}

Dear ${recipient_name},

${content}

${include_disclaimer ? '\n---\nThis message was prepared with AI assistance to ensure accuracy and efficiency.\n' : ''}
Best regards,
${sender_name}${branding ? `\n${branding}` : ''}`;

      return {
        content: [
          {
            type: "text",
            text: emailTemplate,
          },
        ],
      };
    }

    if (name === "format_report_html") {
      const { title, content, sections = [], summary, branding = "AI Operations Platform" } = args;

      let sectionsHtml = '';
      if (sections.length > 0) {
        sectionsHtml = sections.map(section => `
          <div class="section">
            <h2>${section.title}</h2>
            <div class="section-content">${section.content}</div>
          </div>
        `).join('\n');
      }

      const htmlReport = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 900px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .report-container {
            background: white;
            padding: 40px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        .header {
            border-bottom: 3px solid #0066cc;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        h1 {
            color: #0066cc;
            margin: 0 0 10px 0;
        }
        .company-name {
            color: #666;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .summary {
            background: #f0f7ff;
            padding: 20px;
            border-left: 4px solid #0066cc;
            margin: 20px 0;
        }
        .summary h2 {
            margin-top: 0;
            color: #0066cc;
        }
        .section {
            margin: 30px 0;
        }
        .section h2 {
            color: #0066cc;
            border-bottom: 2px solid #e0e0e0;
            padding-bottom: 10px;
        }
        .section-content {
            padding: 15px 0;
        }
        .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e0e0e0;
            text-align: center;
            color: #666;
            font-size: 12px;
        }
        .timestamp {
            color: #999;
            font-size: 12px;
        }
    </style>
</head>
<body>
    <div class="report-container">
        <div class="header">
            <h1>${title}</h1>
            <div class="company-name">${branding}</div>
            <div class="timestamp">Generated: ${new Date().toLocaleString()}</div>
        </div>
        
        ${summary ? `
        <div class="summary">
            <h2>Executive Summary</h2>
            <p>${summary}</p>
        </div>
        ` : ''}
        
        ${sectionsHtml || `<div class="section-content">${content}</div>`}
        
        <div class="footer">
            Report generated by ${branding}<br>
            This report was prepared with AI assistance
        </div>
    </div>
</body>
</html>`;

      return {
        content: [
          {
            type: "text",
            text: htmlReport,
          },
        ],
      };
    }

    if (name === "create_executive_summary") {
      const { full_content, max_points = 5, include_recommendations = true } = args;

      // Simple extraction logic (in production, you'd use NLP or an LLM)
      const sentences = full_content.split(/[.!?]+/).filter(s => s.trim().length > 20);
      const keyPoints = sentences.slice(0, max_points).map((s, i) => `${i + 1}. ${s.trim()}`);

      const summary = `EXECUTIVE SUMMARY
${'='.repeat(50)}

KEY POINTS:
${keyPoints.join('\n')}

${include_recommendations ? `
RECOMMENDATIONS:
• Review the detailed analysis below
• Consider implementing suggested action items
• Schedule follow-up review within 30 days
` : ''}

---
Full content length: ${full_content.length} characters
Summary ratio: ${Math.round((keyPoints.join('').length / full_content.length) * 100)}%
`;

      return {
        content: [
          {
            type: "text",
            text: summary,
          },
        ],
      };
    }

    if (name === "add_branding") {
      const { content, client_id, brand_elements = {} } = args;

      const {
        primary_color = "#0066cc",
        company_name = "Your Company",
        logo_url,
        tagline = "Excellence in AI Operations"
      } = brand_elements;

      const brandedContent = `
╔${'═'.repeat(60)}╗
║  ${company_name.toUpperCase().padEnd(58)}║
║  ${tagline.padEnd(58)}║
╚${'═'.repeat(60)}╝

${content}

${'─'.repeat(62)}
${company_name} | ${tagline}
${client_id ? `Client ID: ${client_id}` : ''}
Generated: ${new Date().toLocaleString()}
`;

      return {
        content: [
          {
            type: "text",
            text: brandedContent,
          },
        ],
      };
    }

    if (name === "validate_output_quality") {
      const { content, expected_role, check_tone = true } = args;

      const issues = [];
      const suggestions = [];
      let qualityScore = 100;

      // Check for generic AI phrases
      const genericPhrases = [
        "as an ai", "i'm an ai", "i don't have", "i cannot", 
        "i'm not able to", "as a language model", "i apologize"
      ];
      
      genericPhrases.forEach(phrase => {
        if (content.toLowerCase().includes(phrase)) {
          issues.push(`Generic AI language detected: "${phrase}"`);
          qualityScore -= 15;
        }
      });

      // Check for role specialization
      if (expected_role) {
        const roleKeywords = expected_role.toLowerCase().split(' ');
        const hasRoleContext = roleKeywords.some(keyword => 
          content.toLowerCase().includes(keyword)
        );
        
        if (!hasRoleContext) {
          issues.push(`Content lacks ${expected_role} specialization`);
          suggestions.push(`Include terminology specific to ${expected_role}`);
          qualityScore -= 20;
        }
      }

      // Check for deflective language
      const deflectivePhrases = ["it depends", "you should consult", "i recommend seeking"];
      deflectivePhrases.forEach(phrase => {
        if (content.toLowerCase().includes(phrase)) {
          issues.push("Contains deflective language");
          suggestions.push("Provide more direct, actionable guidance");
          qualityScore -= 10;
        }
      });

      // Check tone (if enabled)
      if (check_tone) {
        const exclamationCount = (content.match(/!/g) || []).length;
        if (exclamationCount > 3) {
          issues.push("Overly enthusiastic tone (too many exclamation marks)");
          suggestions.push("Maintain professional, measured tone");
          qualityScore -= 5;
        }
      }

      // Check for adequate length
      if (content.length < 50) {
        issues.push("Response too brief - may lack detail");
        suggestions.push("Provide more comprehensive information");
        qualityScore -= 10;
      }

      const report = {
        quality_score: Math.max(0, qualityScore),
        status: qualityScore >= 80 ? "GOOD" : qualityScore >= 60 ? "NEEDS_IMPROVEMENT" : "POOR",
        issues_found: issues.length,
        issues: issues,
        suggestions: suggestions,
        content_length: content.length,
        expected_role: expected_role || "Not specified",
        analysis_timestamp: new Date().toISOString()
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(report, null, 2),
          },
        ],
      };
    }

    throw new Error(`Unknown tool: ${name}`);
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error executing ${name}: ${error.message}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Report Builder MCP Server running on stdio");
}

main().catch((error) => {
  console.error("Fatal server error:", error);
  process.exit(1);
});
