# KIMPTO System Architecture

KIMPTO is a **full-stack Next.js 15 App Router** application engineered for **Vercel serverless hosting**, combining rich browser-side visual analysis and heuristic prompt synthesis with a secure server-side Gemini multimodal backend.

---

## 1. Evolution Beyond Static Hosting

Early prompt tools built for static hosts (such as GitHub Pages) suffer from three structural limitations:
1. **No safe API key boundary**: Calling an LLM provider directly from client JavaScript exposes credentials in network requests or forces users to paste API keys into browser storage.
2. **No server-side payload validation or rate limiting**: Static bundles cannot enforce request caps, model allowlists, or HTTP security headers like CSP and `no-store` API policies.
3. **No dynamic environment detection**: Static apps cannot inspect runtime environment configuration (`/api/status`) or run server-side SDK calls (`@google/genai`).

Transforming KIMPTO into a **Next.js 15 App Router + Vercel** architecture solves all three while retaining an instant offline-first browser compiler so the app never stalls if no external API key is configured.

---

## 2. High-Level Request & Data Flow

```text
+-------------------------------------------------------------------+
|                        Browser Client (React 19)                  |
|                                                                   |
|  HomeView (2D Interactive Desk + Lamp)                            |
|     └─► Studio Workbench (app/page.tsx + OutputWorkbench.tsx)     |
|           ├─► Canvas Pixel Vision (lib/image-analyzer.ts)         |
|           ├─► Offline Local Compiler (lib/prompt-engine.ts)       |
|           └─► Local Persistence (settings, history, saved vault)  |
+------------------------------+------------------------------------+
                               |
          HTTPS JSON (only when Gemini AI mode is active)
                               ▼
+-------------------------------------------------------------------+
|               Vercel / Next.js Server Routes (Node.js)            |
|                                                                   |
|  GET  /api/status    -> Reports serverKeyConfigured + defaultModel|
|  POST /api/generate  -> Rate limit, MIME/size/model validation,   |
|                         telemetry sanitization, JSON schema parse |
+------------------------------+------------------------------------+
                               |
                process.env.GEMINI_API_KEY (Server-only)
                               ▼
+-------------------------------------------------------------------+
|                 Google Gemini API (@google/genai)                 |
+-------------------------------------------------------------------+
```

---

## 3. Repository & Directory Structure

```text
/
├── app/
│   ├── api/
│   │   ├── generate/route.ts    # Hardened Gemini multimodal proxy route
│   │   └── status/route.ts      # Dynamic server configuration probe
│   ├── globals.css              # Design tokens, dark/light themes, container queries
│   ├── layout.tsx               # Root HTML shell, metadata, OpenGraph & font loading
│   └── page.tsx                 # Main workspace shell, top navigation & state controller
├── components/
│   ├── HomeView.tsx             # Single-screen 2D desk + articulated lamp showcase
│   ├── OutputWorkbench.tsx      # Pipeline status, refinement chips, code viewer & exports
│   ├── SettingsView.tsx         # AI engine selector, free AI presets & live Font Lab
│   └── TemplatesView.tsx        # Filterable, expandable prompt blueprints library
├── docs/
│   ├── ai.md                    # Dual AI engine, Pixel Vision & prompt compiler deep-dive
│   ├── ARCHITECTURE.md          # System architecture, directory map & styling system
│   ├── DEPLOYMENT_VERCEL.md     # Production Vercel deployment & environment guide
│   ├── PRODUCT_ROADMAP.md       # Current capabilities & multi-release roadmap
│   ├── PROMPT_ENGINE_SPEC.md    # Input/output contracts & prompt generation rules
│   └── SECURITY.md              # Threat model, validation rules & header hardening
├── lib/
│   ├── image-analyzer.ts        # Browser canvas CV quantization, contrast & region scanner
│   ├── prompt-engine.ts         # 14 domain profiles, 6 craft specs, compiler & serializers
│   ├── settings.ts              # Validated studio settings schema & CSS variable applier
│   ├── templates.ts             # Curated blueprints across Build, Study, Design & Write
│   └── types.ts                 # Shared TypeScript contracts
├── public/
│   └── favicon.svg              # Vector brand icon
├── .env.example                 # Safe template for GEMINI_API_KEY & GEMINI_MODEL
├── next.config.ts               # CSP, HSTS, security headers & image formats
├── package.json                 # Next 15.5.29, React 19, Motion, Three, Lucide, GenAI
├── tsconfig.json                # Strict TypeScript config with @/* path alias
├── vercel.json                  # Vercel framework & serverless function memory/timeouts
└── README.md                    # Complete project handbook
```

---

## 4. UI Architecture & Responsive Strategy

### 4.1 Signature Lavender & Plum Theme System
All workspaces share KIMPTO's signature lavender and plum palette defined as CSS custom properties in `app/globals.css`:
- **Light Mode**: `--paper: #FCFAFE`, `--surface: #FFFFFF`, `--surface-elevated: #F5EFFB`, `--lavender: #C2B0DC`, `--plum: #72558F`, `--plum-deep: #503A68`, `--ink: #33283E`.
- **Dark Mode (`html.dark`)**: `--paper: #120D1A`, `--surface: #1B1426`, `--surface-elevated: #261D36`, `--plum: #A990C9`, `--ink: #F7F3FC`.

### 4.2 Container-Query & Viewport Adaptivity
- **Top Navigation Bar (`.top-nav-bar`)**: Uses `overflow-x: hidden` with a scrollable, scrollbar-hidden link strip (`.top-nav-links`) so active bottom indicators never clip and secondary action labels collapse cleanly into icon buttons below `1024px`.
- **Left Input Sidebar (`.studio-sidebar`)**: Declares `container-type: inline-size; container-name: sidebar;` so `.controls-grid` (`Target` + `Stack`) stacks cleanly below `520px`, avoiding truncated select values.
- **Output Workbench (`.workbench-output`)**: Declares `container-type: inline-size; container-name: workbench;` so `.output-header` wraps `.output-actions` below the title block in split panes (`<= 960px`) rather than squeezing headings.

---

## 5. Browser Persistence Model

KIMPTO uses isolated, validated `localStorage` keys (no credentials are ever written to browser storage):

| Storage Key | Cap | Purpose | Validation |
| --- | --- | --- | --- |
| `kimpto_studio_settings_v2` | 1 object | Theme, engine mode, typography tuning, defaults | Validated against enum sets, numeric clamps, and `http:`/`https:` URL check in `lib/settings.ts` |
| `kimpto_visual_history_v1` | 30 entries | Recent compiled prompts | Shape-verified array in `app/page.tsx` |
| `kimpto_visual_library_v1` | 50 entries | User-pinned Vault prompts | Shape-verified array in `app/page.tsx` |

Users can export a full JSON workspace backup or clear local history directly from **Settings -> Workflow Defaults & Data**.
