# omnisocial
Omni Social is all in one social media website. We can access Facebook, Tiktok, Instagram, Youtube, X, Threads. All in one social media website. I am planning to build the mobile application also very soon.

````markdown
# OmniSocial (updated)

What I changed:
- Fixed syntax and JS errors in omnisocial.html.
- Added a small Express backend (server.js) that:
  - Proxies AI requests to Google Gemini API (POST /api/generate).
  - Serves mock feed and wallet endpoints (/api/feed, /api/wallet).
- Updated front-end to use the backend for AI and data.

Getting started:
1. Copy the files to your repo root (omnisocial.html, server.js, package.json, .env.example).
2. Create `.env` from `.env.example` and set GEMINI_API_KEY.
3. Install dependencies:
   npm install
4. Start the server:
   npm start
5. Open http://localhost:3000/omnisocial.html

Notes:
- The backend currently proxies to Google's Generative Language API model indicated in server.js. Make sure your key has permission.
- If you prefer OpenAI or another provider, adapt /api/generate accordingly.
- The mock endpoints are small; replace with real DB logic as needed.
