// Local dev server — mirrors the Vercel API route behaviour
// Run: node server.js
// Then in a separate terminal: npm run dev

import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });
import http from 'http';
import { URL } from 'url';

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // ── CORS ──
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  if (url.pathname === '/api/fetch-page') {
    // Edge-style handler expects Request/Response
    const request = new Request(`http://localhost:3001${req.url}`);
    const handler = await import('./api/fetch-page.js');
    const response = await handler.default(request);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(await response.text());
    return;
  }

  if (url.pathname === '/api/run-agent') {
    // Node-style handler
    const handler = await import('./api/run-agent.js');
    await handler.default(req, res);
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(3001, () => {
  console.log('API server running at http://localhost:3001');
  console.log('Start Vite with: npm run dev');
});
