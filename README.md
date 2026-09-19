<p align="center">
  <img src="icons/icon-192.png" width="96" height="96" alt="Kimpto icon — gradient K with prism" />
</p>

<h1 align="center">Kimpto — Prompt Engineering Studio for Open Models</h1>

<p align="center">
  <em>Turn one task into 8 prompt-engineered versions, tuned for <strong>Llama · Qwen · Mistral · Gemma · DeepSeek · Phi</strong></em><br>
  Static · Private · Open · No backend required — host on GitHub Pages
</p>

<p align="center">
  <img src="https://img.shields.io/badge/static-GitHub_Pages-111115?style=flat" alt="GitHub Pages">
  <img src="https://img.shields.io/badge/providers-7-7c5cff?style=flat" alt="Providers">
  <img src="https://img.shields.io/badge/techniques-8-ec4899?style=flat" alt="Techniques">
  <img src="https://img.shields.io/badge/PWA-ready-10b981?style=flat" alt="PWA">
  <img src="https://img.shields.io/badge/license-MIT-f59e0b?style=flat" alt="MIT">
</p>

---

## ✨ Screenshots

> **Add your screenshots to `docs/screenshots/` — these paths are already wired in the README. Replace the placeholders with real captures after you host.**

| Hero — Empty State | Generation — Cards | Settings — Providers |
|---|---|---|
| ![Hero Screenshot](docs/screenshots/hero.png) | ![Thread Screenshot](docs/screenshots/thread.png) | ![Settings Screenshot](docs/screenshots/settings.png) |
| *Welcome, stats, 6 example cards + floating composer* | *8 technique cards, lint score, Copy-as, Compare* | *7 providers, model picker, technique editor* |

**More views to add:**

- `docs/screenshots/mobile.png` — Responsive (sidebar as drawer, bottom composer)
- `docs/screenshots/diff.png` — Compare modal word-diff
- `docs/screenshots/library.png` — Library & history with search

```bash
# after hosting, take screenshots and drop them here:
docs/screenshots/hero.png
docs/screenshots/thread.png
docs/screenshots/settings.png
docs/screenshots/mobile.png
```

---

## 🧠 What is Kimpto?

Kimpto is your **personal prompt generator** — you describe a task once, it fans out into **8 genuinely different prompt constructions** (Direct, Role-Based, Few-Shot, Chain-of-Thought, Structured, Meta-Prompt, Scaffold, Constraint-First), each tuned to the target model's conventions and context window.

**Built for open & free first:** one key for many `:free` models via OpenRouter, direct HF Inference, local Ollama/LM Studio, or no-key demo via Puter. Claude/Gemini remain as direct browser BYOK. No Flask, no server to pay for.

- **Static:** `index.html + js/ + data/*.json + css/` — runs from `file://` via `python3 -m http.server`
- **Private:** History, library, keys (optional `Remember key`) live in **your browser only** (`localStorage`/`sessionStorage`). BYOK keys go straight to the provider's API.
- **Fast:** Offline shell via `service-worker.js:1`, stale-while-revalidate for `data/*.json`.

---

## 🚀 Features

### 7 Providers (CORS-friendly, no mandatory proxy)
| Provider | Auth | Free story | File |
|---|---|---|---|
| **Puter** (demo) | none | 42 models via `js.puter.com` — rate-limited, no key | `js/providers/puter.js:1` |
| **OpenRouter** | `sk-or-v1-…` | 9 `:free` models (`qwen/qwen3-32b:free`, `meta-llama/llama-3.3-70b:free`…) | `js/providers/openrouter.js:1` |
| **Hugging Face** | `hf_…` | Any repo (`Qwen/Qwen2.5-72B-Instruct`…) | `js/providers/huggingface.js:1` |
| **Groq** | `gsk_…` | Fast Llama/Qwen | `js/providers/groq.js:1` |
| **Local / Custom** | optional | Ollama `http://localhost:11434/v1/chat/completions`, LM Studio, Together — `OLLAMA_ORIGINS=*` | `js/providers/openai-compatible.js:1` |
| **Claude** (Anthropic) | `sk-ant-…` | Direct via `anthropic-dangerous-direct-browser-access` | `js/providers/claude.js:1` |
| **Gemini** (Google) | `AIza…` | Direct `generateContent` | `js/providers/gemini.js:1` |

> **Opt-in Worker:** `workers/proxy.js:1` — Cloudflare Worker to add CORS for non-CORS upstreams (OpenAI, custom). Copy-paste, `UPSTREAM_URL` env. Not required to use the app.

### 8 Techniques (open-weight friendly)
| # | Id | Label | Principle | For small models |
|---|---|---|---|---|
| 1 | `direct` | Direct & Concise | RTF | Hard ceiling `{words}` |
| 2 | `role` | Role-Based & Detailed | Persona framing | `You are a …` + 3 steps |
| 3 | `fewshot` | Creative & Few-Shot | Few-shot | `{{variable}}` + `Input→Output` |
| 4 | `cot` | Chain-of-Thought | Wei et al. | `step-by-step` |
| 5 | `structured` | Structured Output | Schema pinning | JSON keys inline |
| 6 | `metaprompt` | Meta-Prompt | Reflexion | draft→critique→refine |
| 7 | `scaffold` | Scaffold & Template | Scaffolding | Reusable `{{placeholders}}` |
| 8 | `constraint` | Constraint-First | Negative prompting | Hard constraints upfront |

*Add your own in Settings → Techniques → `+ Custom` — stored in `localStorage:kimpto_user_techniques_v1` and merged at `js/catalog.js:18`.*

### UX Highlights
- **Hero examples** (`index.html:71` 6 cards) → one click fills composer
- **Composer:** floating `24px` bar, `Shift+Enter` newline / `Enter` send, `+` for role/audience/format/constraints, voice input (`js/voice.js:1`), `Surprise me`
- **Cards:** lint score `js/catalog.js:155` (format/constraints/persona/length + technique-aware), `Copy` / `Copy as` (ChatML/Llama3/Mistral/Plain `js/catalog.js:350`), `Save` → Library, `Test` (live run with `sample input`), `Code` (provider-aware Python snippet), `Compare` (word-diff `js/catalog.js:197`), `Refine` (in-place), `Listen` (TTS)
- **Sidebar:** History (search inside prompt bodies) + Library, `Today: N prompts` (`js/main.js:56`), `New generation` archives thread
- **Settings drawer:** provider grid, model picker with `contextWindow` badge, per-provider key/endpoint + `Remember key`, technique chips (custom deletable), generation (length/language/tone), export/import JSON + Markdown, `⌘K`/`/` shortcuts
- **Visual:** gradient `K` identity (`css/styles.css:42`), light/dark `html[data-color-mode]`, glass topbar, card lift, skeleton shimmer, slide-in drawer

---

## 📁 Folder Structure

```
KIMPTO/
├── index.html                 # entry — relative paths for GH Pages subpath (./css/… ./js/… )
├── manifest.webmanifest       # PWA — name, icons, start_url ./, maskable
├── service-worker.js          # offline shell (kimpto-shell-v2) + stale-while-revalidate for data/*.json
├── .nojekyll                  # GH Pages: skip Jekyll
├── css/
│   └── styles.css             # design system — tokens, light/dark, sidebar/hero/composer/cards/settings
├── data/
│   ├── models.json            # providers[] + providerModels{openrouter,…} + free[]/byok + conventions (source of truth for catalog)
│   └── techniques.json        # 8 base techniques (overridable via localStorage user techniques)
├── js/
│   ├── main.js                # state + wiring, persist via storage.js, handleGenerate/handleRefine
│   ├── catalog.js             # loadCatalog, buildSystemPrompt/buildMessages, extractJSON, lintPrompt, formatPromptForTarget
│   ├── api.js                 # provider dispatch (normalizeChoice, callForChoice, withRetry, chunk)
│   ├── providers/
│   │   ├── puter.js           # Puter demo
│   │   ├── openrouter.js      # OpenRouter :free
│   │   ├── huggingface.js     # HF Inference
│   │   ├── groq.js            # Groq
│   │   ├── openai-compatible.js # Ollama / LM Studio / custom
│   │   ├── claude.js          # Anthropic direct
│   │   └── gemini.js          # Google direct
│   ├── ui.js                  # renderSidebar, buildComposer, renderThread, renderCard, renderSettings
│   ├── dom.js                 # h() hyperscript + clear()
│   ├── storage.js             # kimpto_state_v2 + migrateV1toV2 + export/import + persistKeys
│   ├── voice.js               # Web Speech API wrappers
│   └── icons.js               # stroke icons (no external font)
├── icons/
│   ├── favicon-32.png         # 32 — gradient K
│   ├── favicon-64.png         # 64
│   ├── icon-192.png           # 192
│   ├── icon-512.png           # 512
│   ├── icon-maskable-512.png  # 512 maskable (80% safe area)
│   └── apple-touch-180.png    # 180 iOS
├── workers/
│   └── proxy.js               # optional Cloudflare Worker for CORS
└── docs/
    └── screenshots/           # ← put hero.png, thread.png, settings.png here (see table above)
        └── .gitkeep
```

---

## ⚡ Quick Start

### Preview locally (no install)
```bash
git clone https://github.com/<you>/KIMPTO.git
cd KIMPTO
python3 -m http.server 8000
# open http://127.0.0.1:8000
```
> `file://` won’t work — `fetch("./data/…")` needs HTTP (`README` prior limitation, still true).

### Host on GitHub Pages (static)
```bash
# from KIMPTO root
git init
git add .
git commit -m "Kimpto v2 — open prompt studio"
git branch -M main
git remote add origin git@github.com:<you>/KIMPTO.git
git push -u origin main
```
Then **GitHub → Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)` → Save** → `https://<you>.github.io/KIMPTO/` in ~1 min. No env vars, no build step. `.nojekyll` already included. Custom domain: add `CNAME` file at root.

---

## 🔑 Providers — How to Use Free

- **Puter (no key):** Settings → **Puter** → pick any of 42 models → Generate. Good for quick checks, rate-limited.
- **OpenRouter (recommended free):** Create key at `https://openrouter.ai/keys` → Settings → **OpenRouter** → paste → choose `qwen/qwen3-32b:free` / `meta-llama/llama-3.3-70b:free` / `deepseek/deepseek-r1:free` … CORS allowed, one key for 9 free models. Check `Remember key` to persist.
- **Hugging Face:** Token at `https://huggingface.co/settings/tokens` → **Hugging Face** → pick repo e.g. `Qwen/Qwen2.5-72B-Instruct`.
- **Local:** `OLLAMA_ORIGINS=* ollama serve` (or LM Studio → Enable CORS) → Settings → **Local / Custom** → Endpoint `http://localhost:11434/v1/chat/completions` → choose `llama3.3` etc. **Note:** `localhost` only works when you serve **locally** (`python3 -m http.server`), not from `*.github.io`.
- **Groq / Claude / Gemini:** Paste their keys → direct browser calls.

**Security:** With no server, keys go *straight* to the provider’s API (`js/providers/*.js:1`). Not persisted to `localStorage` unless you tick `Remember key` (`js/storage.js:62` strips otherwise). `data/models.json` never holds secrets.

---

## 🧩 Techniques & Conventions

`data/techniques.json:1` is the base (8). User techniques live in `localStorage:kimpto_user_techniques_v1` and merge at `js/catalog.js:18`. `js/catalog.js:65` maps:

```
claude → XML <role><task>…   gpt → ### Instructions Markdown
gemini → PTCF "Persona: …"   universal/llama/mistral/qwen → plain structured prose
```

`js/catalog.js:77` `buildSystemPrompt` scales `{words}` by `contextWindow` (`js/catalog.js:108` `getContextWindow`) so Phi-4 (16k) gets tighter prompts than Gemini 1M. `js/catalog.js:130` `extractJSON` is quote-aware with trailing-comma repair for small models.

---

## 🔒 PWA & Offline

- Shell cached as `kimpto-shell-v2` (`service-worker.js:6`) — `index.html`, `css/`, `js/`, `js/providers/*`, `icons`, `data/*.json`.
- `data/*.json` uses **stale-while-revalidate** so catalog updates without hard refresh.
- Generation always needs network (provider calls are never cached — `service-worker.js:43` origin check).

---

## 🛠️ Customization

- **Add technique:** Settings → Techniques → `+ Custom` → label + template must contain `{words}` and optionally `{{var}}`.
- **Export targets per card:** `Copy as` → `Plain` / `ChatML` (`<|im_start|>`) / `Llama3` (`<|begin_of_text|>`) / `Mistral` (`[INST]`) via `js/catalog.js:350`.
- **Portability:** Settings → Data → `Export JSON` (`exportState` `js/storage.js:105`) / `Import JSON` (validates `state` shape) — also per-turn `Export md`.
- **Theme:** `html[data-color-mode]` (`js/main.js:68`) + `localStorage:kimpto_state_v2.colorMode`.

---

## 🤝 Contributing

PRs welcome — keep it static (no build step) and provider-agnostic.

```bash
# after editing techniques/models (manual edit now, no Flask needed):
# just edit data/techniques.json or data/models.json directly and commit
python3 -m http.server 8000  # verify hero, generation, settings
```

---

## 📄 License

MIT — see `LICENSE` (same as Flask original). Icons are original gradient “K + prism” work for this fork.

---

<p align="center"><em>Add your screenshots to <code>docs/screenshots/</code> and push — the README table will light up.</em></p>
