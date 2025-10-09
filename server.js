/**
 * Minimal backend for OmniSocial.
 * - POST /api/generate  -> proxies to Google Gemini Generative Language API
 * - GET  /api/feed      -> returns mock feed JSON
 * - GET  /api/wallet    -> returns mock wallet JSON
 *
 * Usage:
 *   - create a .env with GEMINI_API_KEY=<your_key>
 *   - npm install
 *   - node server.js
 */

const express = require('express');
const fetch = require('node-fetch'); // if using Node 18+, you can use global fetch instead
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname))); // serve static files (omnisocial.html)

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

const MOCK = {
  feed: [
    { type: 'faces', data: { id: 'f1', user: 'TechGuru', avatar: 'T', color: '4f46e5', time: '2h ago', text: 'Just launched my new project, OmniSocial!' , likes: 120, comments: 12 } },
    { type: 'chirps', data: { id: 'c1', user: 'CodeWizard', handle: '@codewiz', avatar: 'C', color: 'f59e0b', time: '5m', text: 'Tailwind CSS is a game-changer.' , likes: 32, comments: 4 } },
    { type: 'tubes', data: { id: 1, title: 'Building a Social Media Dashboard with HTML & JS', channel: 'Dev Explained', views: '1.2M views', time: '2 weeks ago', thumbnail: 'https://placehold.co/400x225/1e293b/ffffff?text=Video1' } }
  ],
  wallet: {
    totalBalanceUSD: "1,234.56",
    assets: [
      { name: 'OmniCoin', symbol: 'OMNI', amount: '150.75', usdValue: '753.75', color: 'indigo' },
      { name: 'Bitcoin', symbol: 'BTC', amount: '0.005', usdValue: '250.81', color: 'yellow' }
    ],
    transactions: [
      { type: 'Received', from: '@TravelerJane', date: 'Oct 07, 2025', amount: '+ 25.00 OMNI', usdValue: '+$12.50' },
      { type: 'Sent', to: '@CodeWizard', date: 'Oct 06, 2025', amount: '- 0.001 BTC', usdValue: '-$50.16' }
    ]
  }
};

// simple feed endpoint
app.get('/api/feed', (req, res) => {
  res.json(MOCK.feed);
});

// simple wallet endpoint
app.get('/api/wallet', (req, res) => {
  res.json(MOCK.wallet);
});

// AI generate endpoint - proxies to Gemini (Generative Language API)
// Ensure you have set GEMINI_API_KEY in environment
app.post('/api/generate', async (req, res) => {
  const { prompt, maxTokens = 512 } = req.body || {};
  if (!prompt) return res.status(400).json({ error: 'Missing prompt' });

  if (!GEMINI_API_KEY) {
    // If no key, return a simple fallback or an error
    return res.json({ output: 'AI backend not configured. Set GEMINI_API_KEY in environment to enable AI.' });
  }

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${GEMINI_API_KEY}`;

  const payload = {
    prompt: {
      text: prompt
    },
    safetySettings: [],
    temperature: 0.7,
    maxOutputTokens: maxTokens
  };

  try {
    const r = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: { text: prompt }, temperature: 0.7, maxOutputTokens: maxTokens })
    });
    if (!r.ok) {
      const text = await r.text();
      console.error('Gemini API error', r.status, text);
      return res.status(502).json({ error: 'AI provider error', details: text });
    }
    const j = await r.json();
    // Try common fields -> adapt to actual provider response shape
    const outputText = j?.candidates?.[0]?.content?.parts?.[0]?.text || j?.output?.[0]?.content?.text || JSON.stringify(j);
    res.json({ output: outputText, raw: j });
  } catch (err) {
    console.error('AI proxy error', err);
    res.status(500).json({ error: 'AI proxy failed', details: err.message });
  }
});

// start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`OmniSocial backend running on http://localhost:${PORT}`));
