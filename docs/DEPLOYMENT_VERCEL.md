# Deploying KIMPTO on Vercel

KIMPTO is pre-configured for **Vercel** as a full-stack Next.js 15 App Router application with Node.js Serverless Functions, runtime security headers, and optional Gemini multimodal AI acceleration.

---

## 1. Why Vercel Instead of Static GitHub Pages

Static hosts (such as GitHub Pages) only serve pre-built HTML/CSS/JS bundles and **cannot execute Next.js Route Handlers (`/api/generate`, `/api/status`)** or securely isolate `process.env.GEMINI_API_KEY`.

Deploying KIMPTO on Vercel unlocks:
- **Server-side Gemini proxy (`/api/generate`)** with zero client-side key exposure.
- **Configured serverless timeouts & memory (`vercel.json`)** for multimodal image + prompt reasoning (`60s` maxDuration, `1024 MB` memory).
- **Dynamic configuration checks (`/api/status`)** with `Cache-Control: no-store`.
- **Automated security headers (`next.config.ts`)** including CSP, HSTS, `X-Content-Type-Options`, and `Permissions-Policy`.
- **Automatic Preview Deployments** for every pull request without manual build scripts.

---

## 2. Deployment Configuration (`vercel.json`)

The root `vercel.json` pins framework detection and serverless limits:

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs",
  "functions": {
    "app/api/generate/route.ts": {
      "maxDuration": 60,
      "memory": 1024
    },
    "app/api/status/route.ts": {
      "maxDuration": 10
    }
  }
}
```

> **Note:** `maxDuration: 60` works cleanly across Vercel Hobby (with Fluid Compute) and Pro plans. Ensure **next.config.ts** does not set `output: "export"`, as API routes require server runtime support.

---

## 3. Environment Variables

Configure environment variables in **Vercel Dashboard -> Project -> Settings -> Environment Variables** across **Production**, **Preview**, and **Development** as needed:

| Variable | Required? | Default | Purpose |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | Optional | *(unset)* | Server-only Google AI Studio API key used by `/api/generate`. If omitted, KIMPTO automatically operates via its zero-cost Local Compiler + Canvas Pixel Vision. |
| `GEMINI_MODEL` | Optional | `gemini-4-hydrogen` | Overrides the default Gemini model ID used by the server route. |

**Critical rule:** Never prefix `GEMINI_API_KEY` with `NEXT_PUBLIC_`. Client code must never read provider secrets.

---

## 4. Option A — Deploy via Vercel Dashboard (Recommended)

1. Push your repository to **GitHub**, **GitLab**, or **Bitbucket**.
2. Open [vercel.com/new](https://vercel.com/new) and import the repository.
3. Keep **Framework Preset** as **Next.js** and **Root Directory** as `./`.
4. Expand **Environment Variables** and add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`).
5. Click **Deploy**.

---

## 5. Option B — Deploy via Vercel CLI

```bash
# Install Vercel CLI globally (once)
npm install -g vercel

# Authenticate and link the local workspace
vercel login
vercel link

# Add secrets interactively (encrypted by Vercel)
vercel env add GEMINI_API_KEY production
vercel env add GEMINI_MODEL production

# Deploy a preview build, then promote to production
vercel
vercel --prod
```

---

## 6. Post-Deploy Verification Checklist

After deployment finishes, run these checks against your `https://<your-project>.vercel.app` URL:

1. **Health & Key Probe (`GET /api/status`)**:
   ```bash
   curl -s https://<your-project>.vercel.app/api/status
   ```
   Expected JSON: `{"serverKeyConfigured":true,"defaultModel":"gemini-4-hydrogen"}` (or `false` if running in offline-only mode).
2. **Security Headers Check**:
   ```bash
   curl -sI https://<your-project>.vercel.app/ | grep -iE "content-security-policy|strict-transport-security|x-content-type-options"
   ```
3. **Studio End-to-End Check**:
   - Open `/` and click the circular arrow button to enter Studio.
   - Generate a prompt with **Local compiler** (`"fitness app"`), confirm short-brief expansion notice appears, and test **Copy prompt** + **Export .md**.
   - If `GEMINI_API_KEY` is configured, switch **Synthesis engine -> Gemini AI** (or inside Settings) and test an `Idea + Image` generation.
