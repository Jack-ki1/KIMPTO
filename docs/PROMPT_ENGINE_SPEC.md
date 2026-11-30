# KIMPTO Prompt-Engine Specification (v3.0)

## 1. Core Invariant

Every compiled prompt package must distinguish:
1. **Observed evidence** — directly measured from uploaded visual references (`lib/image-analyzer.ts`) or multimodal vision.
2. **User requirements** — explicitly written in the user's brief, stack selector, or extra constraints.
3. **Recommendations** — domain-matched typography, tokens, interactions, and file structures suggested by KIMPTO.
4. **Assumptions** — hidden states, API contracts, or interactions that cannot be inferred from a static brief or screenshot.

Never present an unverified assumption as observed visual evidence, and never leak raw imperative brief leads (`"Build an immersive..."`) into generated brand headlines or product titles.

---

## 2. Input Contract (`EngineInput`)

```ts
type EngineInput = {
  goal?: "build" | "study" | "design" | "write";
  mode: "idea" | "image" | "combined";
  idea: string;
  target: BuildTarget;          // 20 targets (Claude Code, Cursor, Codex, Lovable, Bolt, v0, Ollama, etc.)
  framework: string;            // Stack, Study method, Design deliverable, or Writing format
  motion: string;               // "Subtle" | "Balanced" | "Cinematic"
  threeD: boolean;              // Evaluate real-time WebGL / Three.js / R3F
  responsive: boolean;          // Specify 1440px / 768px / 390px layout rules
  depth: string;                // Rigor depth
  additionalNotes: string;
  imageNames: string[];
  referenceIntent: string;
  craftPreset?: "auto" | "editorial" | "spatial-dark" | "precision-saas" | "swiss-grid" | "tactile-craft";
  visualReports?: VisualAnalysisReport[]; // Pre-measured pixel swatches, contrast, region edge density
};
```

---

## 3. Output Contract (`PromptPackage`)

- `title`: Normalized subject title (imperative verbs stripped).
- `summary`: Concise 1-sentence specification summary.
- `goal`: Active category (`build`, `study`, `design`, `write`).
- `domain`: Detected domain profile label (`14` specialized profiles).
- `visualRead[]`: Observed pixel measurements or art-direction notes.
- `designTokens[]`: Token name, concrete hex/value, and rationale.
- `pageArchitecture[]`: Ordered sections/phases (`section`, `purpose`, `layout`, `keyDetails`).
- `interactionMap[]`: Triggers, expected behaviors, and implementation strategies.
- `motionPlan[]`: Timing curves, staggers, scroll rules, and `prefers-reduced-motion` fallbacks.
- `threeDPlan[]`: Geometry, camera damping, lighting rig, and static poster fallback (only when 3D is justified).
- `assetPlan[]`: Media slots, roles, and sourcing/SVG asset guidance.
- `fileTree[]`: Framework-specific folder & module boundaries.
- `buildSequence[]`: Ordered execution tasks for the chosen target AI.
- `acceptanceCriteria[]`: Measurable QA verification checklist.
- `assumptions[]`: Open questions and hidden states to confirm.
- `briefNotice?`: Inline explanation emitted when a short brief (`<= 5` words) is auto-expanded.
- `masterPrompt`: Single self-contained, copy-ready Markdown master specification.

---

## 4. Export Serializations (`formatPromptExport`)

| Format Key | Label | Output Structure |
| --- | --- | --- |
| `master` | `Master` | Complete unified Markdown prompt (`masterPrompt`). |
| `xml` | `XML` | `<master_prompt target="..." domain="...">` structured XML wrapper. |
| `design-md` | `DESIGN.md` | Markdown token table followed by full architectural prompt context. |
| `agents-md` | `AGENTS.md` | Target-scoped agent rules header followed by full prompt specification. |

---

## 5. Image Interpretation & Pixel Vision Rules

- Compress uploads client-side to WebP (`<= 1280px` max edge, max `2` images).
- Run `analyzeImageCanvas()` locally to capture canvas/surface/ink/accent swatches, WCAG contrast ratio, viewport aspect class, polarity, and 4 vertical spatial bands before compiling.
- When **Reference Intent** is *"Use this image as a real website asset"*, treat the upload as focal media inside the layout rather than an entire UI screenshot to clone.
- Never fabricate hidden navigation routes or unverified external stock image URLs.

---

## 6. Anti-Patterns Prevented

- **Imperative Leakage**: Never embed `"Build an immersive..."` inside generated Hero H1 copy.
- **Redundant Sections**: Deduplicate repeated 3D rig lines and repeated hex blocks across sections.
- **Self-Contradictory Bans**: Suppress anti-slop rules (such as avoiding purple or badges) whenever the user brief or visual evidence explicitly requests them.
- **Unjustified 3D**: Never recommend WebGL/Three.js for standard editorial/study tasks where CSS transitions or Motion suffice.
- **Dead States**: Every build prompt explicitly specifies Loading, Empty, Error, and Keyboard navigation coverage.
