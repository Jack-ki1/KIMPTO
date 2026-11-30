# KIMPTO — Multimodal Visual Prompt Studio

> **Turn raw ideas, UI screenshots, sketches, and study topics into complete, tool-aware Master Prompts—powered by an offline-first heuristic compiler + Canvas Pixel Vision and a Vercel-hosted server-side Gemini multimodal proxy.**

KIMPTO has evolved from a simple static client-side prompt helper (traditionally limited to static hosting like GitHub Pages) into a **full-stack Next.js 15 App Router web application engineered for Vercel**, featuring server-side AI routing, HTTP security headers, browser computer-vision telemetry, multi-domain prompt compilation, live typography customization, and multi-format specification exports (`Master`, `XML`, `DESIGN.md`, `AGENTS.md`).

---

## Table of Contents

1. [Why KIMPTO Exists & Evolution to Vercel Full-Stack](#1-why-kimpto-exists--evolution-to-vercel-full-stack)
2. [Core Capabilities](#2-core-capabilities)
3. [Dual-Engine AI & Pixel Vision Architecture](#3-dual-engine-ai--pixel-vision-architecture)
4. [Workspace Views & Features](#4-workspace-views--features)
5. [Project Structure](#5-project-structure)
6. [Local Development Setup](#6-local-development-setup)
7. [Deploying to Vercel](#7-deploying-to-vercel)
8. [Security Architecture](#8-security-architecture)
9. [Documentation Index](#9-documentation-index)
10. [Tech Stack & License](#10-tech-stack--license)

---

## 1. Why KIMPTO Exists & Evolution to Vercel Full-Stack

Most AI coding tools and general chatbots produce generic output when given vague prompts (`"build me a SaaS dashboard"`). Meanwhile, simple static prompt builders deployed on GitHub Pages cannot safely call LLM APIs without exposing credentials or enforce real server validation.

KIMPTO bridges that gap by sitting **before** generation:

| Aspect | Legacy Static Prompt Sites (GitHub Pages) | KIMPTO v3.0 (Next.js 15 + Vercel) |
| --- | --- | --- |
| **Runtime** | Static HTML/JS only | Full-stack Next.js 15 App Router + Node.js Serverless Functions |
| **AI Execution** | Unsafe client-side key entry or static strings only | **Dual-Engine**: Instant zero-cost Local Compiler + hardened server-side `/api/generate` Gemini Multimodal Proxy |
| **Image Understanding** | Ignored or mocked locally | Real browser **Canvas Pixel Vision** (`lib/image-analyzer.ts`) measuring swatches, contrast, edge density & layout geometry |
| **Credential Security** | Keys exposed in browser requests or `localStorage` | Server-only `process.env.GEMINI_API_KEY`; zero secret fields in client UI |
| **HTTP Security** | No custom response headers or API rate limits | Full CSP, HSTS, `Permissions-Policy`, `no-store` API policies, payload limits & rate limiting |
| **Hosting** | Static pages only | First-class **Vercel** hosting (`vercel.json`) with Preview & Production environments |

---

## 2. Core Capabilities

### Four Specialized Creative Modes
- **`Build & Code`**: Generates complete build specifications tailored to **Claude Code, Cursor, Lovable, Bolt, v0, Replit Agent, Windsurf, OpenAI Codex, Google AI Studio, DeepSeek, Ollama**, or **Universal**—complete with starter domain copy, TypeScript `interface` contracts, `:root` CSS variables, 3-breakpoint layouts (`1440px / 768px / 390px`), Motion/R3F 3D plans, ordered file trees, and acceptance checklists.
- **`Study & Revise`**: Compiles an active-recall tutoring prompt featuring a 60-second calibration probe, first-principles analogies, ASCII causal chains, `[Vague vs Full-Marks Precision]` mark-scheme contrast tables, worked examples, and answer-gated quiz questions.
- **`Design & Visual`**: Produces art-direction CSS token specs alongside three aspect-locked visual generation prompt briefs (`16:9` Hero, `4:3` Macro/UI Detail, `3:4` Editorial Shot) with lighting Kelvin temperatures, lens specs, and negative exclusion tags.
- **`Write & Plan`**: Crafts assertion-first product strategy PRDs, pitch narratives, lesson plans, and research essays with `[INSERT VERIFIED METRIC]` proof slots and banned AI-cliché guardrails.

### Three Input Workflows
- **Idea**: Natural-language brief (even short 2-word triggers like `"fitness app"` automatically expand with smart domain defaults and an inline transparency notice).
- **Image**: Upload up to 2 PNG, JPEG, or WebP screenshots, sketches, or study diagrams.
- **Idea + Image**: Combine architectural notes or change directives with measured visual reference evidence.

### Four Copy-Ready Export Formats
- **Master (`Markdown`)**: Complete, unified single-paste Master Prompt.
- **XML (`<master_prompt>`)**: Tagged structured prompt optimized for Claude and strict parsers.
- **`DESIGN.md`**: Extracted token specification table paired with full build context.
- **`AGENTS.md`**: Agent-scoped execution manual ready to place in a project root.

---

## 3. Dual-Engine AI & Pixel Vision Architecture

KIMPTO operates cleanly **with or without an API key**:

1. **Offline Local Prompt Compiler (`lib/prompt-engine.ts`)**:
   - Classifies the brief across **14 domain profiles** and **6 aesthetic craft presets** (`editorial`, `spatial-dark`, `precision-saas`, `swiss-grid`, `tactile-craft`, `auto`).
   - Strips leading imperative verbs (`"Build an immersive..."`, `"Create a..."`) before synthesizing Hero H1 headlines and titles.
   - Deduplicates sections and aligns negative anti-slop rules with explicit user palette preferences.
   - Supports one-click post-compile refinements (`+ CSS tokens & grain`, `+ Scroll choreography`, `+ Full seed dataset`, `+ Motion physics`, `+ Anti-slop audit`, `+ Accessibility`, `+ Edge states`, plus study refinements and custom directives).
2. **Browser Canvas Pixel Vision (`lib/image-analyzer.ts`)**:
   - Compresses uploads to WebP (`<= 1280px`) and analyzes a `160px` sample grid in `< 15ms` entirely on the client.
   - Extracts semantic color swatches (`Canvas`, `Surface`, `Ink`, `Muted Ink`, `Primary Accent`, `Secondary Accent`), computes WCAG contrast ratios, detects left sidebar dividers, and scans edge density across 4 horizontal bands.
3. **Server-Side Gemini Multimodal Proxy (`app/api/generate/route.ts`)**:
   - When configured with `GEMINI_API_KEY` on Vercel/Node, sends compressed images alongside pre-measured pixel telemetry to `@google/genai` (`gemini-4-hydrogen`, `gemini-2.5-flash`, `gemini-2.5-pro`).
   - Normalizes and validates JSON outputs (`normalisePromptPackage`), falling back gracefully to the Local Compiler if offline or unconfigured.

> For a deep technical walkthrough of all three engines, see **[`docs/ai.md`](docs/ai.md)**.

---

## 4. Workspace Views & Features

- **Home (`components/HomeView.tsx`)**: Interactive single-screen 2D lavender studio desk with pointer-reactive articulated lamp illumination over `"KIMPTO"` and a direct Studio entry trigger.
- **Studio (`app/page.tsx` + `components/OutputWorkbench.tsx`)**: Two-pane responsive workbench with sticky input sidebar, live signal preview (`Target`, `Detected Direction`, `Extracted Modules`, `Pixel Read`), animated synthesis pipeline, refinement chips with applied checkmarks, temporary `"Copied"` / `"Saved"` feedback, and smooth format switching.
- **Templates (`components/TemplatesView.tsx`)**: Filterable, searchable two-column blueprints across Build, Study, Design, and Write with expandable starter briefs and 1-click **Instant Compile**.
- **History & Saved Vault**: Browser-persisted local compilation log (`30` entries) and pinned prompt vault (`50` entries) with instant reload into Studio.
- **Settings & Font Lab (`components/SettingsView.tsx`)**:
  - Switch between **Local Prompt Compiler** and **Gemini Multimodal Proxy**.
  - Pick zero-cost destination presets (**KIMPTO Built-in**, **Google AI Studio / Gemini**, **DeepSeek**, **Claude Free**, **ChatGPT Free**, **Perplexity**, **Ollama Local Open Weights**).
  - Tune live display, body, and monospace fonts, font sizes, line height, corner geometry, and Light / Dark themes—all persisted safely and exportable as a workspace JSON backup.

---

## 5. Project Structure

```text
kimpto/
├── app/
│   ├── api/
│   │   ├── generate/route.ts       # Hardened server-side Gemini multimodal proxy
│   │   └── status/route.ts         # Dynamic runtime status check (serverKeyConfigured)
│   ├── globals.css                 # Signature lavender/plum tokens, light/dark themes, container queries
│   ├── layout.tsx                  # Root layout, fonts, OpenGraph & viewport config
│   └── page.tsx                    # Workspace shell, navigation, state management & Studio view
├── components/
│   ├── HomeView.tsx                # Single-screen interactive 2D desk showcase
│   ├── OutputWorkbench.tsx         # Live synthesis pipeline, format switcher & prompt viewer
│   ├── SettingsView.tsx            # AI engine config, free AI tool presets & live Font Lab
│   └── TemplatesView.tsx           # Detailed prompt blueprints gallery
├── docs/
│   ├── ai.md                       # AI engines, Canvas Pixel Vision & compiler internals
│   ├── ARCHITECTURE.md             # Full-stack system design, styling & storage contracts
│   ├── DEPLOYMENT_VERCEL.md        # Vercel hosting, vercel.json & environment setup
│   ├── PRODUCT_ROADMAP.md          # Shipped baseline & upcoming milestones
│   ├── PROMPT_ENGINE_SPEC.md       # Input/output schemas & prompt-generation invariants
│   └── SECURITY.md                 # Threat model, validation rules & HTTP header hardening
├── lib/
│   ├── image-analyzer.ts           # Client-side Canvas CV swatch & layout scanner
│   ├── prompt-engine.ts            # Heuristic compiler, domain profiles, refinements & exports
│   ├── settings.ts                 # Validated Studio settings loader & DOM token injector
│   ├── templates.ts                # Curated multi-domain starter blueprints
│   └── types.ts                    # Shared TypeScript interfaces
├── public/
│   └── favicon.svg                 # KIMPTO brand mark
├── .env.example                    # Environment variable template (GEMINI_API_KEY, GEMINI_MODEL)
├── .gitignore
├── LICENSE
├── next.config.ts                  # Security headers (CSP, HSTS, nosniff) & image settings
├── package.json                    # Scripts & dependencies (Next 15.5.29, React 19, GenAI, Motion, Three)
├── tsconfig.json
├── vercel.json                     # Vercel serverless function timeout & memory configuration
└── README.md
```

---

## 6. Local Development Setup

### Prerequisites
- **Node.js `>= 20.9.0`** (or **Bun `>= 1.2`**)
- Optional: A Google AI Studio API key from <https://aistudio.google.com/apikey> (only needed for Gemini Multimodal mode; Local Compiler works offline without a key).

### Installation & Run

```bash
# 1. Install dependencies
npm install
# or: bun install

# 2. Create local environment file (optional if using Local Compiler only)
cp .env.example .env.local
# Edit .env.local and set GEMINI_API_KEY=your_key_here

# 3. Start the development server on http://localhost:3000
npm run dev
```

### Verification Commands

```bash
# Typecheck generated routes + TypeScript codebase
npx next typegen && npx tsc --noEmit

# Production build check
npm run build

# Dependency vulnerability scan (with bun.lock)
bun audit
```

---

## 7. Deploying to Vercel

KIMPTO is pre-configured for **Vercel** via [`vercel.json`](vercel.json) and [`next.config.ts`](next.config.ts).

1. Push the repository to GitHub/GitLab/Bitbucket and import it at [vercel.com/new](https://vercel.com/new).
2. Keep **Framework Preset** set to **Next.js**.
3. Under **Project Settings -> Environment Variables**, add:
   - `GEMINI_API_KEY` *(server-only secret; leave unset if deploying in Local Compiler mode)*
   - `GEMINI_MODEL` *(optional, defaults to `gemini-4-hydrogen`)*
4. Deploy—or deploy via CLI:

```bash
npm install -g vercel
vercel
vercel --prod
```

> Full Vercel configuration, Preview/Production scoping, and post-deploy verification steps are documented in **[`docs/DEPLOYMENT_VERCEL.md`](docs/DEPLOYMENT_VERCEL.md)**.

---

## 8. Security Architecture

KIMPTO enforces defense-in-depth across client and server boundaries:
- **Zero Client Secrets**: `GEMINI_API_KEY` stays strictly in server-side `process.env`; no `NEXT_PUBLIC_` API keys or UI secret inputs exist.
- **Hardened `/api/generate` Route**: Enforces `application/json`, `4.2 MB` raw request cap, `ALLOWED_MODELS` allowlist, base64 regex + MIME verification (`png`/`jpeg`/`webp`, max 2 images), `visualReports` numeric/string sanitization, per-IP rate limiting with `Retry-After` & expired-bucket pruning, and non-leaking error responses.
- **HTTP Security Headers (`next.config.ts`)**: Emits `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`, and `Cache-Control: no-store` on all `/api/*` endpoints.
- **Client Validation**: Sanitizes all restored `localStorage` preferences, numeric sliders, `http:`/`https:` local endpoints, and history arrays; renders all prompt output strictly via safe JSX text bindings.
- **Patched Runtime**: Upgraded to **`next@15.5.29`** to eliminate upstream framework advisories.

> Complete threat model and verification details live in **[`docs/SECURITY.md`](docs/SECURITY.md)**.

---

## 9. Documentation Index

| Document | Description |
| --- | --- |
| [`docs/ai.md`](docs/ai.md) | Deep dive into KIMPTO's Local Compiler, Canvas Pixel Vision, Gemini Proxy & Free AI adapters |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | System architecture, module boundaries, container-query CSS & persistence model |
| [`docs/DEPLOYMENT_VERCEL.md`](docs/DEPLOYMENT_VERCEL.md) | Step-by-step Vercel hosting, `vercel.json`, environment variables & health checks |
| [`docs/SECURITY.md`](docs/SECURITY.md) | Trust boundaries, API validation, CSP headers & production scaling checklist |
| [`docs/PROMPT_ENGINE_SPEC.md`](docs/PROMPT_ENGINE_SPEC.md) | Input/output contracts, export formats & anti-pattern prevention rules |
| [`docs/PRODUCT_ROADMAP.md`](docs/PRODUCT_ROADMAP.md) | Shipped v3.0 capabilities and upcoming phases |

---

## 10. Tech Stack & License

- **Framework**: Next.js 15 (`15.5.29`), React 19, TypeScript 5
- **AI SDK**: `@google/genai`
- **Motion & 3D Ecosystem**: `motion`, `three`, `lucide-react`
- **Styling**: Custom CSS variables + container queries (`app/globals.css`)
- **License**: See [`LICENSE`](LICENSE)
