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

## 2. Engine 1 — Modular Offline Prompt Compiler (`lib/prompt-engine.ts`, `lib/prompt-domain.ts`, `lib/visual-prompt-compiler.ts`)

The local compiler (`buildLocalPromptPackage`) combines dynamic domain synthesis, Prompt Pattern Library structures (Persona, Cognitive Verifier, Chain-of-Thought, Flipped Interaction, Template, Self-Critique), XML agent delimiters, and Fooocus/MagicPrompt visual compilation without requiring external LLM calls.

### 2.1 Four Creative Goal Pipelines
KIMPTO adapts its entire architecture, deliverables, and target syntax based on the active `GoalCategory`:

1. **`build` (`Build & Code`)**
   - Automatically distinguishes **Frontend / Full-Stack UI** briefs from **Non-UI CLI / Backend** stacks (`Python CLI / FastAPI`, workers, terminal pipelines).
   - UI builds output bespoke starter copy, typed `interface` + seed records, `:root` CSS variables, 3-breakpoint responsive contracts (`1440px / 768px / 390px`), motion physics, optional Three.js/R3F rigs, ordered file trees, and Loading/Empty/Error state coverage.
   - Coding-agent targets (`Claude Code`, `Cursor`, `Windsurf`, `OpenAI Codex`, `Claude`) use strict `<role>`, `<objective>`, `<cognitive_execution_plan>`, `<starter_copy_and_schema>`, `<visual_system_and_tokens>`, `<architecture_and_interactions>`, `<constraints>`, and `<verification_protocol>` XML blocks; local open-weight models (`Ollama`) receive numbered, low-ambiguity deterministic instructions.
2. **`study` (`Study & Revise`)**
   - Synthesizes an adaptive Cognitive Tutor prompt with a 60-second Flipped calibration probe, everyday analogy + ASCII causal diagram, `[Common Vague Phrasing | Why Marks Drop | Top-Band Precision]` contrast table, worked step-by-step walkthrough, and an **answer-gated 5-question quiz with a strict HARD STOP** prior to Turn-2 diagnostic grading.
3. **`design` (`Design & Visual` — `lib/visual-prompt-compiler.ts`)**
   - Classifies the subject across 8 visual mediums (`cyberpunk-sci-fi`, `studio-product`, `architectural-space`, `editorial-portrait`, `botanical-culinary`, `stylised-illustration`, `ui-interface-concept`, `cinematic-photo`).
   - Synthesizes **4 multi-engine prompts** (`16:9 Hero`, `4:3 Macro Materiality`, `3:4 Environmental`, `16:9 Dramatic Alternate`) with separated **Fooocus / SDXL Positive & Negative prompts**, **Midjourney v6.1 `--ar --style raw --stylize --no` parameters**, recommended **Fooocus Style Stack + Sampler/CFG**, `:root` CSS tokens, and ControlNet (`ImagePrompt` / `CPDS` / `PyraCanny`) guidance when reference images are attached.
4. **`write` (`Write & Plan`)**
   - Compiles an editorial or executive strategy meta-prompt using Cognitive Verifier missing-metric checks (`[INSERT VERIFIED METRIC]`), reader stakes, assertion-first section/slide titles, explicit banned cliché lists, and a Self-Critique polish pass.

### 2.2 Brief Normalization, Dynamic Domain Synthesis & Expansion
- **`stripImperativeLead()`**: Strips leading verbs (`"Build an immersive..."`, `"Create a..."`) and cleans parenthetical clauses before forming titles and hero copy.
- **`synthesizeCustomProfile()`**: When a brief falls outside preset verticals, dynamically builds a bespoke TypeScript domain entity (`interface` + seed item), nav links, headline, and ordered modules directly from the prompt's extracted nouns instead of falling back to generic portfolio templates.
- **`expandShortObjective()`**: Expands sparse `<= 5` word prompts automatically while reporting applied assumptions transparently via `briefNotice`.

### 2.3 Target Adapters, Export Formats & Refinements
- **20 Target Adapters**: Routes syntax between XML coding agents (`Claude Code`, `Cursor`, `Codex`), single-shot UI builders (`v0`, `Lovable`, `Bolt`), open-weight local runners (`Ollama`), image generators (`Midjourney / Image AI`), and general reasoning models.
- **4 Export Formats (`formatPromptExport`)**: `master` (Markdown), `xml` (`<kimpto_prompt_specification>` structured XML with escaped metadata/tokens/architecture + CDATA body), `design-md` (`DESIGN.md`), and `agents-md` (`AGENTS.md`).
- **Goal-Specific Refinements (`refinePromptPackage`)**: Tailored one-click passes for Build (`tokens-css`, `scroll-choreography`, `dataset`, `prompt-patterns`, `few-shot`, `anti-slop`, `accessibility`, `edge-states`), Design (`negative-camera`, `tokens-css`, `anti-slop`, `prompt-patterns`), Write (`prompt-patterns`, `simpler`, `analogies`), and Study (`active-recall`, `exam-traps`, `analogies`, `simpler`), plus custom directives.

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
