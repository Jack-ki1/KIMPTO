# KIMPTO — Product and Engineering Roadmap

## Product Definition

KIMPTO is a full-stack multimodal prompt engineering studio hosted on Vercel. It transforms natural-language ideas, UI screenshots, sketches, or study notes into structured, tool-aware Master Prompts (`Master`, `XML`, `DESIGN.md`, `AGENTS.md`) for coding agents, reasoning models, design generators, and local open-weight runtimes.

---

## Shipped in KIMPTO v3.0 (Current Production Baseline)

- **Multi-Goal Creative Engine (`Build`, `Study`, `Design`, `Write`)**: Dedicated prompt compilers for software engineering, exam revision/active recall, visual art-direction, and strategy/pitch writing.
- **Offline Local Compiler + Browser Canvas Pixel Vision**: Zero-cost local compilation with automated swatch quantization, WCAG contrast checks, spatial band density scanning, 14 domain profiles, 6 craft presets, short-brief expansion, and imperative-lead sanitization.
- **Server-Side Gemini Multimodal Proxy (`/api/generate`)**: Hardened Vercel Node.js function using `@google/genai`, strict allowlists, payload/MIME validation, rate limiting, and automatic local fallback.
- **20 Target Adapters & 4 Export Serializers**: Claude Code, Cursor, Codex, Lovable, Bolt, v0, Windsurf, Ollama, DeepSeek, Gemini, Claude, ChatGPT, Perplexity, and more—exportable as `Master`, `XML`, `DESIGN.md`, or `AGENTS.md`.
- **Workspace Ecosystem**:
  - Interactive 2D Studio Desk showcase (`HomeView`).
  - Responsive split-pane Studio Workbench with live signal preview, one-click refinement chips, and custom directive injection.
  - Filterable Template Blueprints (`TemplatesView`), History Log, and Saved Vault.
  - Settings & Font Lab (`SettingsView`) with Light/Dark theme switcher, live font pairing/sizing, Free AI tool presets, and JSON workspace backup.
- **Production Hardening & Vercel Readiness**: `next@15.5.29`, `vercel.json` function config, CSP + HSTS security headers, and strict client storage sanitization.

---

## Next Planned Milestones

### Phase 2 — Two-Pass Verification & Interactive Diffing
1. Expose editable visual evidence cards before prompt synthesis so users can override detected layout bands or swatches directly.
2. Add side-by-side reference comparison for dual-screenshot workflows.
3. Add repository-tree upload (`package.json` / folder structure) for repo-aware enhancement prompts.

### Phase 3 — Visual QA & Iteration Loop

Goal: close the loop between prompt and implementation.

1. Accept a screenshot of the generated result and compare it against the initial reference via Pixel Vision.
2. Detect high-impact layout, spacing, colour, hierarchy and asset differences.
3. Generate a targeted surgical fix prompt instead of rewriting the entire site.
4. Score prompt readiness and implementation completeness using the documented rubric below.

### Phase 4 — Deep Tool & Figma Ingestion

1. Add optional project context ingestion (`package.json`, folder tree, existing Tailwind/CSS tokens) for non-destructive codebase enhancements.
2. Add `motion-system.md` and asset manifest exports alongside `DESIGN.md` and `AGENTS.md`.
3. Add Figma URL ingestion through official Figma MCP or approved APIs, with explicit user permission and SSRF safeguards.

### Phase 5 — Accounts & Collaboration (Optional Cloud Tier)

Only introduce persistent backend databases when users need cross-device workspaces or team sharing:
- Authentication and user-owned projects.
- Database-backed history, team prompt vaults, and shared design systems.
- Durable distributed rate limiting (e.g., Upstash Redis), usage quotas, and per-user audit trails.

## Prompt-quality rubric

A future KIMPTO quality score should not reward length alone. Evaluate each output against these dimensions:

| Dimension | What a high score means |
|---|---|
| Intent fidelity | The product purpose and user goals are preserved. |
| Visual evidence | Visible details are concrete; unobservable details are not fabricated. |
| Design completeness | Tokens, layout, hierarchy and components are actionable. |
| Behaviour | Interactions, triggers and states are specified. |
| Motion quality | Motion is intentional, technically appropriate and accessible. |
| 3D feasibility | True 3D is used only where justified and includes performance/fallback details. |
| Agent compatibility | The prompt matches the selected tool's workflow and capabilities. |
| Implementation sequence | Work is ordered, scoped and testable. |
| Acceptance criteria | Completion can be evaluated rather than judged by vague adjectives. |

## Evaluation strategy

Build a small, versioned golden set of reference projects: SaaS landing page, editorial portfolio, commerce, dashboard, 3D product launch, scroll-storytelling page, mobile interface and a sketch/wireframe. For each, keep the source image, user brief, human-reviewed design analysis and reference implementation notes.

Evaluate prompt outputs for factual grounding, coverage, actionability, stack compatibility and absence of unsupported assumptions. Run regression evaluations when the system instruction, model or output schema changes. Include at least one image-only, one idea-only and one combined-input case per category.

## Security and operational guardrails

- Keep provider keys strictly server-side (`process.env.GEMINI_API_KEY`); never collect or persist API keys in browser UI or `localStorage`, and never commit secrets to Git.
- If using a shared server-side key on a public deployment, add durable distributed rate limiting and authentication before inviting external traffic. The included in-memory limiter is a lightweight per-instance guard.
- Validate MIME types, base64 payloads, model allowlists, and file sizes server-side before forwarding to upstream AI models.
- Avoid fetching arbitrary user URLs from the server until SSRF protection, domain allowlists, redirect validation and timeouts are implemented.
- Do not store uploaded images on servers without an explicit retention policy and user-visible deletion controls.
- Do not send image or prompt content to third-party analytics by default.
- Respect source-site rights: describe and recreate the user's supplied design reference; do not claim ownership of third-party logos, images or protected assets.
