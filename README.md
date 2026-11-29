# KIMPTO — Visual Prompt Studio

KIMPTO turns an idea, screenshot, mockup or a combination of text and visual references into an implementation-ready prompt package for AI coding agents. It is designed for ordinary websites as well as motion-heavy and 3D experiences.

## What is included

- **Idea → prompt:** describe the website or digital experience in natural language.
- **Image → prompt:** upload up to two screenshots, mockups or sketches for multimodal visual analysis.
- **Idea + image:** combine a written brief with visual evidence to explain what a screenshot cannot show.
- **Agent-specific output:** Claude Code, Cursor, Lovable, Bolt, v0, Replit Agent, Windsurf, Codex, Google AI Studio or a universal target.
- **Structured deliverables:** master prompt, visual blueprint, design tokens, page architecture, interaction map, motion and 3D plan, asset plan, build sequence, assumptions and acceptance criteria.
- **History and saved prompts:** stored locally in the browser. Images and API keys are not stored in local history.
- **Markdown export and copy:** export the full prompt package or copy individual sections.
- **Offline draft:** a rule-based first draft is available without a key. It does not analyse image pixels; use a connected Gemini model for actual visual analysis.

## Run locally

Requirements: Node.js 20.9 or later.

```bash
npm install
cp .env.example .env.local
# Add your Gemini API key to .env.local (recommended)
npm run dev
```

Open http://localhost:3000.

Get a Gemini API key at <https://aistudio.google.com/apikey>.

### API key options

**Recommended for a deployed app:** set `GEMINI_API_KEY` in Vercel → Project → Settings → Environment Variables. Set it for Preview and Production as needed, then redeploy.

**Temporary session key:** open Settings in KIMPTO and paste a Gemini API key. The key is held in React memory only, is not written to localStorage, and is sent to the app's `/api/generate` route over HTTPS. The server forwards it to Google and does not return it to the browser in the response.

Optional model override:

```env
GEMINI_MODEL=gemini-3.8-flash
```

Use a model ID available to your Google AI Studio project. Model availability, quotas and pricing are controlled by Google and can change.

## Deploy to Vercel

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Keep the framework preset as **Next.js** and the root directory as the repository root.
4. Add `GEMINI_API_KEY` in Project Settings → Environment Variables. Optionally add `GEMINI_MODEL`.
5. Deploy. Vercel detects the Next.js app automatically.

You can also deploy with the Vercel CLI:

```bash
npm install -g vercel
vercel
```

## Architecture

```text
app/
  api/
    generate/route.ts     # Server-side Gemini multimodal request
    status/route.ts       # Reports whether a server key is configured
  globals.css             # UI system; based on the supplied lilac/Poppins reference
  layout.tsx
  page.tsx                # Main KIMPTO workspace
lib/
  prompt-engine.ts        # Analysis instructions, offline draft, output normalisation
  types.ts
public/
  favicon.svg
```

The API key is never bundled into client-side JavaScript. The app accepts up to two PNG/JPEG/WebP references and compresses them in the browser before upload. The API route validates MIME types, image count and total payload size and applies a small per-instance rate limit. The in-memory rate limiter is a basic abuse guard, not a replacement for durable rate limiting on a public multi-instance service.

## Product limitations and next steps

- A single screenshot cannot reveal hidden interaction states, hover behaviour, responsive layouts or backend logic. KIMPTO labels those points as assumptions and asks the coding agent to verify them.
- The first release uses Gemini for live multimodal analysis. The prompt-generation engine is deliberately separated from UI code so additional providers can be added later.
- Local history is browser-specific and does not synchronise across devices. Add authentication and a database only when cross-device projects, teams or billing are required.
- For very large originals or multiple high-resolution screenshots, use browser resizing and keep each generation to a small set of representative references. This keeps Vercel function request sizes practical.

## Design reference

The supplied HTML was used only for its lilac colour direction (`#C2B0DC`), restrained composition and typography choices (Poppins and Baloo 2). Its smoothie-store content, art assets, scene structure and interactions were not reused.
