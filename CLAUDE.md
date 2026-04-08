AI Sales Outreach Agent — CLAUDE.md (Compressed)
What It Is
An AI Sales Outreach Agent embedded as a live demo on a freelance portfolio website. Enter a target company, and the agent autonomously researches them, identifies their sharpest pain point, and writes a hyper-personalized cold email — one that reads like a real human spent 20 minutes on it. It is both the demo and the product: showing it live on a prospect's own company or a competitor is the single most effective sales tool on the site.
How It Works
The agent (not a fixed workflow) decides its own research sequence using four tools: web search, page fetching, email finder, and an internal pain point analysis step. This autonomy is what produces research-quality output.
The Email Rules (non-negotiable)
Open with a specific observation about the company. Lead with their pain before your offer. Use either FOMO framing ("competitors are already doing this") or Risk Aversion framing ("you're losing money without this") — whichever fits. Maximum 5–6 short sentences. Low-friction CTA ("Worth a 15-min call?"). Casual sign-off. Curiosity-driven subject line, no exclamation marks.
The Demo UI
Two-column layout: input form on the left, live agent activity feed on the right. The activity feed streams each tool call in real time as the agent works — this is what makes it feel alive. Final email appears below with copy buttons.
Deploying to Vercel
Needs three environment variables: ANTHROPIC_API_KEY, BRAVE_API_KEY (web search), and HUNTER_API_KEY (email lookup). The agent loop runs server-side and streams updates to the frontend via SSE to keep keys secure.