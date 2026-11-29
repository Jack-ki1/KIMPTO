# KIMPTO prompt-engine specification

## Core invariant

The product must distinguish:

1. **Observed evidence** — directly visible in an uploaded reference.
2. **User requirements** — explicitly written by the user.
3. **Recommendations** — reasonable implementation choices suggested by the model.
4. **Assumptions** — hidden states or technical details that cannot be known from the available evidence.

Never present an assumption as if it were observed.

## Input contract

```ts
type PromptInput = {
  mode: "idea" | "image" | "combined";
  idea: string;
  references: Array<{
    fileName: string;
    mimeType: "image/png" | "image/jpeg" | "image/webp";
    base64: string;
    intent:
      | "recreate-interface"
      | "style-reference"
      | "real-asset"
      | "sketch-wireframe";
  }>;
  targetAgent: string;
  framework: string;
  motionLevel: "subtle" | "balanced" | "cinematic";
  allow3D: boolean;
  responsive: boolean;
  implementationDepth: string;
  additionalRequirements: string;
};
```

## Output contract

- `title`: concise project title.
- `summary`: one-paragraph project summary.
- `visualRead[]`: concrete reference observations and design direction.
- `designTokens[]`: token, value and rationale.
- `pageArchitecture[]`: section, purpose, layout and key details.
- `interactionMap[]`: trigger, behaviour and implementation.
- `motionPlan[]`: trigger, state, timing recommendation, easing, sequence and accessibility.
- `threeDPlan[]`: scene approach, technology, assets, performance and fallback.
- `assetPlan[]`: asset, role and sourcing/creation direction.
- `buildSequence[]`: ordered agent tasks.
- `acceptanceCriteria[]`: testable completion requirements.
- `assumptions[]`: unknowns and recommended validations.
- `masterPrompt`: complete, copy-ready implementation instruction for the selected agent.

## Agent-adapter requirements

- **Claude Code / Codex:** repository inspection, plan, direct edits, terminal checks, actual browser inspection and final report.
- **Cursor / Windsurf:** scoped agent-mode task, preserve existing project conventions, preview and iterate.
- **Lovable / Bolt:** explicit product scope, page hierarchy, UI states, responsive behaviour and build sequence.
- **v0:** high-fidelity component-first React/Next UI, design system, accessibility and integration boundaries.
- **Replit Agent:** dependencies, environment, start command, modules, end-to-end functionality and test procedure.
- **Google AI Studio:** Build-mode implementation brief, supported runtime assumptions, component plan and validation loop.
- **Universal:** framework-neutral, explicit, testable instructions.

## Image interpretation rules

- Identify viewport and crop. Do not infer content beyond the shown area.
- Read major regions from top to bottom and left to right.
- Describe relative size and position when exact pixel measurements are unavailable.
- Report visible text only when legible; otherwise mark it unreadable and propose replacement copy.
- Infer a font category if exact font identification is uncertain.
- Estimate colour families rather than pretending to know exact hex values from a compressed screenshot.
- Infer interaction only from clear visual cues; otherwise label it as a recommendation.
- When the image is a brand/product asset, preserve it as content rather than treating it as a complete page to recreate.
- For multiple images, identify the viewport and shared design rules for each reference.

## Technical decision rules

- Use CSS transitions for simple hover and state changes.
- Use Motion for component transitions and gestures when React UI behaviour benefits from it.
- Use GSAP/ScrollTrigger for timeline-heavy scroll choreography.
- Use Rive or Lottie for authored vector motion and stateful illustrations.
- Use Three.js / React Three Fiber / Drei for real-time scenes, camera control, lighting, materials and interactive geometry.
- Use Spline when the scene is authored visually and can be embedded appropriately.
- Do not introduce WebGL for a static image, simple hover effect or ordinary card.
- For all 3D outputs, specify a static fallback and reduced-motion path.

## Master prompt structure

1. Role and responsibility.
2. Product objective and intended audience.
3. Reference intent and evidence summary.
4. Visual system: hierarchy, layout, typography, colours, spacing, surface and imagery.
5. Page/route architecture.
6. Component and content requirements.
7. Interaction and state requirements.
8. Motion and 3D implementation details.
9. Asset and dependency requirements.
10. Responsive behaviour.
11. Accessibility and performance.
12. Ordered implementation stages.
13. Validation and visual iteration loop.
14. Testable definition of done.
15. Assumptions and missing inputs.

## Anti-patterns to prevent

- “Make it modern, beautiful and premium” without specifying what that means.
- Using the screenshot itself as the finished website.
- Inventing hidden pages, transitions or text and calling them visible evidence.
- Adding Three.js or GSAP when simple CSS is the correct solution.
- Specifying 3D without a model/geometry, camera, lighting, material, interaction, loading or fallback plan.
- Rewriting the whole repository when a scoped change is required.
- Claiming the page is complete without running it and inspecting the result.
- Treating a successful build as proof of visual fidelity.
