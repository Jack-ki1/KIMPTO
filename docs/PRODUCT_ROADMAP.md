# KIMPTO — Product and engineering roadmap

## Product definition

KIMPTO is a multimodal design-to-build prompt engine. It converts a natural-language idea, one or more visual references, or both into a structured implementation brief and a copy-ready prompt tailored to an AI coding agent.

It is not intended to compete as another full website builder. Its value is the quality of the context it gives to existing builders and coding agents.

## Why this product exists

The market already contains products that convert screenshots into code, visual site builders, design-reference archives, component registries and MCP integrations. Those solve adjacent parts of the workflow. KIMPTO's opportunity is to sit before code generation and produce a high-quality, tool-aware specification that combines:

- The user's intent and business requirements.
- What can actually be observed in the visual reference.
- Design-system and page-architecture decisions.
- Interaction and motion behaviour.
- A deliberate decision about whether 3D is needed and how it should be built.
- A feasible implementation sequence for a selected coding agent.
- Testable completion criteria and explicit assumptions.

## Release 1 — Working foundation (included)

- Idea, image and combined input modes.
- Up to two PNG/JPEG/WebP references with client-side compression.
- Reference intent selector: interface recreation, visual style, real image asset, sketch/wireframe.
- Target-specific output for Claude Code, Cursor, Lovable, Bolt, v0, Replit Agent, Windsurf, Codex, Google AI Studio and universal agents.
- Framework selector, motion intensity, 3D exploration, responsive requirements and implementation depth.
- Gemini multimodal analysis through a server-side route.
- Explicit observation/assumption distinction.
- Master prompt, visual blueprint, motion/3D plan, build sequence and acceptance criteria.
- Markdown export, copy actions, local history and local saved library.
- Rule-based offline draft that does not pretend to inspect image pixels.
- Vercel-compatible Next.js application and environment-variable setup.

## Release 2 — Evidence-first analysis

Goal: increase screenshot fidelity and reduce hallucination.

1. Split generation into two model passes: visual evidence extraction, then prompt synthesis.
2. Record per-observation confidence and evidence source (image, user brief or recommendation).
3. Add screen-region descriptions and a layout map: viewport, header, hero, content columns, cards, footer and overlays.
4. Add side-by-side reference comparison and contradiction detection for multiple screenshots.
5. Allow the user to correct extracted details before synthesising the master prompt.
6. Add a structured design-token output with colour samples, type hierarchy, spacing scale, radii, borders and shadows.
7. Add screenshot crops and multiple viewport captures.

## Release 3 — Motion and 3D intelligence

Goal: translate visual ambition into technically defensible implementation decisions.

1. Classify the visual treatment as static, CSS motion, SVG/Lottie, Rive, Canvas/WebGL or real-time 3D.
2. Generate a scene specification for true 3D: objects, geometry source, camera, lighting, materials, environment, interactions, responsive behaviour, loading and fallback.
3. Produce a motion timeline: trigger, initial state, end state, timing recommendation, easing, stagger, scroll coupling and reduced-motion behaviour.
4. Add model/asset requirements: GLB/GLTF, texture size, polygon budget, compression, lazy loading and poster state.
5. Add Three.js / React Three Fiber / Drei / Spline / GSAP / Motion / Rive-specific output variants.
6. Add performance budgets for LCP, CLS, JS size and 3D loading.

## Release 4 — Project-aware and tool-aware output

Goal: make KIMPTO aware of the target codebase and builder limitations.

1. Add optional project context: repository URL, package manifest, folder tree and existing design conventions.
2. Generate repo-aware instructions that reuse components and avoid destructive rewrites.
3. Add tool-specific adapters and validation for Cursor, Claude Code, Codex, Lovable, Bolt, v0 and Replit.
4. Add shadcn/ui, 21st.dev, Aceternity, React Bits and other registry recommendations only when relevant to the design.
5. Produce `AGENTS.md`, `DESIGN.md`, `motion-system.md`, asset manifests and implementation tickets as optional exports.
6. Add Figma URL ingestion through official Figma MCP or approved APIs, with the user's permission.

## Release 5 — Visual iteration and quality assurance

Goal: close the loop between prompt and implementation.

1. Accept a screenshot of the generated result.
2. Compare generated output against the initial reference.
3. Detect high-impact layout, spacing, colour, hierarchy and asset differences.
4. Generate a precise fix prompt instead of rewriting the entire site.
5. Maintain a visual iteration history with before/after screenshots.
6. Score prompt readiness and implementation completeness using a documented rubric.

## Release 6 — Accounts and collaboration

Only add persistent backend services when users need cross-device access or teams.

- Authentication and user-owned projects.
- Database-backed history and prompt library.
- Cloud image storage with retention controls.
- Team workspaces and shared brand/design systems.
- Usage metering, model choice and billing.
- Durable rate limiting, abuse detection and per-user quotas.
- Prompt templates and community contributions.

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

- Keep provider keys server-side or in session memory only; never persist them in browser localStorage or commit them to Git.
- If using a shared server-side key on a public deployment, add durable rate limiting and authentication before inviting external traffic. The included in-memory limiter is only a lightweight guard.
- Validate MIME types and file sizes; compress references before sending them to the model.
- Avoid fetching arbitrary user URLs from the server until SSRF protection, domain allowlists, redirect validation and timeouts are implemented.
- Do not store uploaded images without an explicit retention policy and user-visible deletion controls.
- Do not send image or prompt content to analytics by default.
- Respect source-site rights: describe and recreate the user's supplied design reference; do not claim ownership of third-party logos, images or protected assets.
