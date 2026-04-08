import Anthropic from '@anthropic-ai/sdk';
import { searchWeb } from './tools/search-web.js';
import { findContact } from './tools/find-contact.js';
import { analysePain } from './tools/analyse-pain.js';

// ─── Tool definitions (passed to Claude) ────────────────────────────────────

const TOOL_DEFINITIONS = [
  {
    name: 'search_web',
    description:
      'Search the web for information about a company, their industry, recent news, or common pain points for their business type. Use this to gather context before writing the email.',
    input_schema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            "The search query. Be specific — e.g. 'Bright Dental Group London patient reviews' or 'HVAC small business pain points lead generation 2025'",
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'fetch_page',
    description:
      "Fetch and read the content of a specific URL. Use this to read a company's homepage, about page, or services page to understand what they do and how they position themselves.",
    input_schema: {
      type: 'object',
      properties: {
        url: {
          type: 'string',
          description: 'The full URL to fetch, including https://',
        },
      },
      required: ['url'],
    },
  },
  {
    name: 'find_contact_email',
    description:
      "Look up the contact email address for a company domain. Returns the most likely email address to use for outreach. Call this once you know the company's website domain.",
    input_schema: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          description: "The company's domain name, e.g. 'brightdental.com' (without https://)",
        },
      },
      required: ['domain'],
    },
  },
  {
    name: 'analyse_pain_point',
    description:
      'After gathering research, use this tool to synthesise what you\'ve found and identify the single strongest pain point to anchor the cold email on. This step produces the strategic foundation for the email.',
    input_schema: {
      type: 'object',
      properties: {
        company_summary: {
          type: 'string',
          description: 'A brief summary of what you have learned about the company from your research',
        },
        identified_pain: {
          type: 'string',
          description: 'The specific pain point you believe is most acute for this company based on what you found',
        },
        evidence: {
          type: 'string',
          description:
            'The specific evidence or signal from your research that points to this pain (a phrase from their website, a review, a job posting, etc.)',
        },
        tone_recommendation: {
          type: 'string',
          enum: ['FOMO', 'Risk Aversion'],
          description:
            'Which emotional hook is more appropriate for this company based on their situation',
        },
      },
      required: ['company_summary', 'identified_pain', 'evidence', 'tone_recommendation'],
    },
  },
];

// ─── System prompt ───────────────────────────────────────────────────────────

const AGENT_SYSTEM_PROMPT = `You are an expert cold email strategist and copywriter working for an AI automation agency. Your job is to research a target company and write a single, hyper-personalised cold email that gets replies.

You have four tools available: search_web, fetch_page, find_contact_email, and analyse_pain_point.

RESEARCH PHASE — before writing anything:
1. Search for the company by name to understand who they are and their recent activity
2. Fetch their website homepage to understand how they position themselves and what language they use
3. Optionally: search for reviews, job postings, or news if you need more signal
4. Run analyse_pain_point to lock in your strategic angle before writing

EMAIL WRITING RULES (these are non-negotiable):
- The email must sound like it was written by a thoughtful person who knows this industry, not by AI
- Open with a sharp, specific observation about this company or their situation — make it clear you've actually looked at them
- Lead with their pain, not your offer. The prospect should feel understood before they feel sold to
- Use either FOMO framing (competitors are already doing this, you're falling behind) or Risk Aversion framing (you are losing money every month without this) — pick the one that fits their situation better
- Maximum 5–6 short sentences in the body. Not a word more.
- CTA must be low friction: "Worth a 15-min call this week?" or similar. Never "Buy now" or "Sign up today"
- Sign off casually: "— [Name]" style. No "Best regards" or "Kind regards"
- Subject line: 5–8 words, curiosity-driven, no exclamation marks, no clickbait

OUTPUT FORMAT:
After completing research and analysis, output your final email in this exact JSON structure:
{
  "subject": "...",
  "to_name": "...",
  "to_email": "...",
  "body": "...",
  "pain_point": "...",
  "tone_used": "FOMO" | "Risk Aversion",
  "key_research_finding": "..."
}`;

// ─── In-memory rate limiter ──────────────────────────────────────────────────

const ipCounts = new Map(); // ip → { count, resetAt }

function checkRateLimit(ip) {
  const now = Date.now();
  const entry = ipCounts.get(ip);

  if (!entry || now > entry.resetAt) {
    ipCounts.set(ip, { count: 1, resetAt: now + 24 * 60 * 60 * 1000 });
    return true;
  }

  if (entry.count >= 3) return false;

  entry.count++;
  return true;
}

// ─── Tool executor ───────────────────────────────────────────────────────────

async function executeTool(name, input, baseUrl) {
  switch (name) {
    case 'search_web':
      return searchWeb(input);

    case 'fetch_page': {
      const proxyUrl = `${baseUrl}/api/fetch-page?url=${encodeURIComponent(input.url)}`;
      const res = await fetch(proxyUrl);
      const data = await res.json();
      return data.text ?? data.error ?? 'Failed to fetch page';
    }

    case 'find_contact_email':
      return findContact({ domain: input.domain });

    case 'analyse_pain_point':
      return analysePain(input);

    default:
      return { error: `Unknown tool: ${name}` };
  }
}

// ─── Main agent loop ─────────────────────────────────────────────────────────

async function runOutreachAgent({ company_name, company_website, icp_hint, tone }, emit, baseUrl) {
  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  const messages = [
    {
      role: 'user',
      content: `Research this company and write a personalised cold email for them.

Company name: ${company_name}
Company website: ${company_website}
Decision-maker description: ${icp_hint || 'Small business owner, 5–50 staff'}
Preferred tone: ${tone || 'Auto-detect based on research'}

Use your tools to research them thoroughly before writing the email. The more specific and grounded your research, the better the email.`,
    },
  ];

  let finalResult = null;
  let iterations = 0;
  const MAX_ITERATIONS = 10;

  while (!finalResult && iterations < MAX_ITERATIONS) {
    iterations++;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      tools: TOOL_DEFINITIONS,
      system: AGENT_SYSTEM_PROMPT,
      messages,
    });

    // Stream tool calls to frontend
    for (const block of response.content) {
      if (block.type === 'tool_use') {
        emit('tool_call', { tool: block.name, input: block.input, id: block.id });
      }
    }

    if (response.stop_reason === 'end_turn') {
      const textBlock = response.content.find((b) => b.type === 'text');
      if (textBlock) {
        try {
          const cleaned = textBlock.text.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
          // Extract JSON object from the text
          const match = cleaned.match(/\{[\s\S]*\}/);
          if (match) {
            finalResult = JSON.parse(match[0]);
          }
        } catch {
          // If JSON parse fails, return a structured error result
          finalResult = {
            subject: 'Unable to parse agent output',
            to_name: '',
            to_email: '',
            body: textBlock.text,
            pain_point: '',
            tone_used: 'FOMO',
            key_research_finding: '',
          };
        }
      }
      break;
    }

    if (response.stop_reason === 'tool_use') {
      messages.push({ role: 'assistant', content: response.content });

      const toolResults = [];
      for (const block of response.content) {
        if (block.type === 'tool_use') {
          const result = await executeTool(block.name, block.input, baseUrl);
          toolResults.push({
            type: 'tool_result',
            tool_use_id: block.id,
            content: JSON.stringify(result),
          });
          emit('tool_result', { tool: block.name, result, id: block.id });
        }
      }
      messages.push({ role: 'user', content: toolResults });
    }
  }

  return finalResult;
}

// ─── Vercel handler ──────────────────────────────────────────────────────────

export default async function handler(req, res) {
  // CORS preflight
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  // Rate limiting
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() ?? req.socket?.remoteAddress ?? 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({
      error: "The demo has been popular today — try again later, or email us for a direct demo.",
    });
    return;
  }

  // SSE setup
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const emit = (event, data) => {
    res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  };

  // Parse body (GET params or POST JSON)
  let params = {};
  if (req.method === 'POST') {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    try {
      params = JSON.parse(Buffer.concat(chunks).toString());
    } catch {
      params = {};
    }
  } else {
    const url = new URL(req.url, `http://${req.headers.host}`);
    params = Object.fromEntries(url.searchParams.entries());
  }

  const { company_name, company_website, icp_hint, tone } = params;

  if (!company_name || !company_website) {
    emit('error', { message: 'company_name and company_website are required' });
    res.end();
    return;
  }

  const baseUrl = `${req.headers['x-forwarded-proto'] ?? 'http'}://${req.headers.host}`;

  try {
    const email = await runOutreachAgent({ company_name, company_website, icp_hint, tone }, emit, baseUrl);
    emit('done', { email });
  } catch (err) {
    emit('error', { message: err.message });
  }

  res.end();
}
