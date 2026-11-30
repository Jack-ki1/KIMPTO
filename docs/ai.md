# KIMPTO AI & Hybrid Prompt Engine Architecture

KIMPTO is built around a **dual-engine, privacy-conscious prompt synthesis architecture**. Unlike static prompt generators that only interpolate text templates or thin wrappers that fail without a paid API key, KIMPTO pairs an **offline browser-native compiler + pixel vision analyzer** with an optional **server-side Gemini multimodal proxy** hosted on Vercel.

---

## 1. Execution Modes Overview

| Capability | Engine 1: Local Compiler + Pixel Vision | Engine 2: Gemini Multimodal Proxy (`/api/generate`) |
| --- | --- | --- |
| **Where it runs** | 100% client-side in the browser | Server-side Next.js Node.js serverless function (`app/api/generate/route.ts`) |
| **API key required** | None (always free, zero latency) | Server-only `GEMINI_API_KEY` environment variable |
| **Image inspection** | Canvas Pixel Vision (`lib/image-analyzer.ts`) measures swatches, contrast, edge density, polarity, and layout regions locally | Pre-measured pixel telemetry + compressed WebP image bytes sent directly to Gemini multimodal vision |
| **Supported goals** | `build`, `study`, `design`, `write` | `build`, `study`, `design`, `write` |
| **Automatic fallback** | Default baseline | Automatically falls back to Engine 1 if `autoFallback` is enabled and the server key/network is unavailable |
| **Privacy model** | Prompts and screenshots never leave the browser | Processed in transit over HTTPS to Google's Gemini API; never stored in server databases |

---

## 2. Engine 1 — Offline Local Prompt Compiler (`lib/prompt-engine.ts`)

The local compiler (`buildLocalPromptPackage`) transforms short ideas, rich briefs, and extracted image telemetry into full, agent-ready Master Prompts without external LLM calls.

### 2.1 Four Creative Goal Pipelines
KIMPTO adapts its entire output structure, deliverables, and prompt sections based on the active `GoalCategory`:

1. **`build` (`Build & Code`)**
   - Outputs an engineering-ready specification with domain starter copy, TypeScript `interface` data contracts, copy-paste `:root` CSS variables, 3-breakpoint responsive layout architecture (`1440px / 768px / 390px`), motion choreography physics, optional React Three Fiber / Three.js spatial rig instructions, ordered file tree, build sequence, and QA acceptance checks.
2. **`study` (`Study & Revise`)**
   - Synthesizes a cognitive tutoring prompt featuring a 60-second calibration probe, first-principles intuition hook + ASCII causal diagram, a `[Common Vague Answer vs Full-Marks Precision]` mark-scheme contrast table, worked application walkthrough, and a **hard-stop answer-gated active recall quiz**.
3. **`design` (`Design & Visual`)**
   - Produces an art-direction brief containing `:root` design tokens, lighting/material rules, and **three aspect-specific visual generation prompts** (`16:9` Hero Banner, `4:3` Close-up Material/UI Frame, `3:4` Editorial Detail) with lens, Kelvin lighting, materiality, and `--no` exclusion tags.
4. **`write` (`Write & Plan`)**
   - Compiles an editorial or strategic prompt covering target reader tension, assertion-first narrative arc, `[INSERT VERIFIED METRIC]` proof placeholders, and an explicit ban list against generic AI phrasing clichés.

### 2.2 Brief Normalization & Short-Brief Expansion
To prevent raw imperative phrasing from leaking into UI copy or leaving sparse prompts half-empty:
- **`stripImperativeLead()`**: Strips leading verbs such as `"Build an immersive..."`, `"Create a..."`, `"Make a..."`, or `"Design..."` before generating project titles, taglines, and Hero H1 copy.
- **`expandShortObjective()`**: When a brief has `<= 5` words (for example, `"fitness app"` or `"cell biology"`), KIMPTO automatically infers domain modules, target audience context, and starter deliverables, returning a transparent `briefNotice` in the UI so the user knows what defaults were applied.

### 2.3 Domain Profiles & Craft Presets
- **14 Domain Profiles**: `spatial-launch`, `creative-portfolio`, `ai-saas`, `ecommerce`, `fintech`, `editorial-mag`, `developer-tool`, `health-wellness`, `education-study`, `travel-hospitality`, `audio-media`, `real-estate`, `mobile-app`, and `general`. Each profile defines light/dark palettes, typography stacks, starter nav/H1/CTA copy, typed `interface` schemas, and bespoke page sections.
- **6 Craft Style Presets (`CRAFT_STYLE_SPECS`)**:
  - `auto` (matched dynamically from brief + pixel polarity)
  - `editorial` (masked headline reveals, fluid whitespace, hairline rules)
  - `spatial-dark` (obsidian stage, directional spotlight glow, PBR/R3F hardware focus)
  - `precision-saas` (high-legibility workspaces, crisp 1px borders, zero clutter)
  - `swiss-grid` (stark ink polarity, rigid modular grids)
  - `tactile-craft` (warm paper surfaces, organic corner geometry, commerce clarity)

### 2.4 Context-Aligned Anti-Slop Rules
`buildContextAlignedBans()` inspects the user's brief and visual references before emitting negative constraints—ensuring KIMPTO never contradicts explicit user choices (for example, suppressing generic `"avoid purple"` bans when the user explicitly requests a lavender/plum theme or neon aesthetic).

### 2.5 Target Agent Adapters & Export Serializers
- **20 Target Adapters**: Tailors workflow instructions for **Claude Code**, **Cursor**, **Lovable**, **Bolt**, **v0**, **Replit Agent**, **Windsurf**, **OpenAI Codex**, **Google AI Studio**, **ChatGPT**, **Claude**, **Gemini**, **DeepSeek**, **Perplexity**, **HuggingChat**, **Ollama (Local Free)**, **Midjourney / Image AI**, **Figma / Design AI**, **Claude / Gemini**, and **Universal**.
- **4 Export Formats (`formatPromptExport`)**:
  - `master`: Clean Markdown specification (`COMPLETE MASTER PROMPT`).
  - `xml`: Structured `<master_prompt>` XML wrapper ideal for Claude and strict prompt parsers.
  - `design-md`: Token table + system context ready to commit as `DESIGN.md`.
  - `agents-md`: Target-scoped instruction file ready to commit as `AGENTS.md`.
- **Interactive Refinements (`refinePromptPackage`)**: One-click passes (`tokens-css`, `scroll-choreography`, `dataset`, `motion`, `anti-slop`, `accessibility`, `edge-states`, plus study refinements `active-recall`, `exam-traps`, `analogies`, `simpler`, and custom constraints) deduplicate cleanly against already-applied headings.

---

## 3. Engine 2 — Browser Canvas Pixel Vision (`lib/image-analyzer.ts`)

When the user drops up to 2 screenshots, mockups, or study diagrams (`PNG`, `JPEG`, `WEBP`), `app/page.tsx` compresses them to WebP (`max 1280px` edge) and runs `analyzeImageCanvas()` locally before any network call:

1. **Downsampled Analysis Grid**: Scales to `<= 160px` max edge so full CV analysis executes in `< 15ms`.
2. **Color Quantization & Clustering**: Bins RGB pixels into 4-bit-per-channel buckets (`4,096` bins) and merges Euclidean neighbors (`distance < 42`).
3. **Semantic Swatch Extraction**: Assigns `Canvas`, `Surface`, `Ink`, `Muted Ink`, `Primary Accent`, and `Secondary Accent` hex roles with coverage percentage, WCAG relative luminance, and saturation.
4. **Contrast & Polarity Classification**: Computes primary ink-to-canvas contrast ratio and classifies polarity (`Dark UI`, `Light UI`, `High-Contrast Editorial`, `Warm Neutral`).
5. **Spatial Edge & Layout Scan**: Divides the image into 4 vertical bands (`Top Navigation`, `Hero / Upper Band`, `Primary Content`, `Lower / Footer`), measures edge density (`Sparse / Balanced / Dense`), detects vertical left-sidebar dividers (`15%–30%` width), and classifies `layoutPattern` and `depthCue`.

---

## 4. Engine 3 — Server-Side Gemini Multimodal Proxy (`app/api/generate/route.ts`)

When `enginePreference` is set to `"gemini"` and `GEMINI_API_KEY` is configured on the server:

1. Browser `POST`s the brief, settings, compressed WebP base64 images, and pre-measured `visualReports` to `/api/generate`.
2. The route validates payload size, MIME types, base64 structure, target tool, craft preset, and model against an explicit `ALLOWED_MODELS` set (`gemini-4-hydrogen`, `gemini-2.5-flash`, `gemini-2.5-pro`, `gemini-3.8-flash`, `gemini-3.5-flash`, or `process.env.GEMINI_MODEL`).
3. `buildAnalysisInstruction()` embeds the pre-measured pixel telemetry directly into the prompt so Gemini treats measured hexes and layout bands as factual evidence rather than guessing.
4. `@google/genai` (`ai.models.generateContent`) runs with `responseMimeType: "application/json"` and a hardened system instruction isolating untrusted user text/images from role control.
5. `normalisePromptPackage()` validates the returned JSON and automatically backfills missing design tokens, motion/3D plans, or file trees before returning the response.

---

## 5. Free & Open-Weight AI Destinations (`lib/settings.ts`)

Inside **Settings -> Free & Open AI Tools**, users can lock formatting and launch links for zero-cost tools:
- **KIMPTO Built-in Engine** (100% offline)
- **Google Gemini / AI Studio** (`aistudio.google.com`)
- **DeepSeek Web** (`chat.deepseek.com`)
- **Claude Free** (`claude.ai`)
- **ChatGPT Free** (`chatgpt.com`)
- **Perplexity Free** (`perplexity.ai`)
- **Ollama / Local Open Weights** (`ollama.com`, configurable local model tag such as `qwen2.5-coder:14b` and endpoint URL)
