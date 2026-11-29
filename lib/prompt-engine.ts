import type { BuildTarget, InputMode, PromptPackage } from "./types";

type EngineInput = {
  mode: InputMode;
  idea: string;
  target: BuildTarget;
  framework: string;
  motion: string;
  threeD: boolean;
  responsive: boolean;
  depth: string;
  additionalNotes: string;
  imageNames: string[];
  referenceIntent: string;
};

const safe = (value: string) => value.trim() || "Not specified";

export function buildAnalysisInstruction(input: EngineInput) {
  return `PROJECT BRIEF
Input mode: ${input.mode}
User's idea / intent: ${safe(input.idea)}
Target coding agent: ${input.target}
Preferred framework and styling: ${input.framework}
Motion ambition: ${input.motion}
3D requested: ${input.threeD ? "Yes — evaluate where real 3D is justified" : "No — do not add 3D unless the reference clearly requires it"}
Responsive behaviour: ${input.responsive ? "Specify desktop, tablet and mobile behaviour" : "Desktop-first; still prevent overflow and unusable layouts"}
Implementation depth: ${input.depth}
Additional direction: ${safe(input.additionalNotes)}
Reference files: ${input.imageNames.length ? input.imageNames.join(", ") : "None"}
Reference intent: ${input.referenceIntent}

TASK
Act as a principal product designer, visual reverse-engineer, creative technologist, motion designer and senior frontend architect. Transform the supplied idea and visual references into a rigorous build specification for the selected coding agent.

TARGET ADAPTER
- Claude Code: request repository inspection, a plan, direct file edits, terminal verification and a final change summary.
- Cursor: make the agent mode implement the whole scoped experience, inspect the live preview and fix errors; avoid broad unrequested rewrites.
- Lovable: express the product structure, page-level sections, responsive styling and interaction behaviour in clear staged build instructions.
- Bolt: specify the framework, file boundaries, working interactions and runnable preview; prioritise a complete frontend flow.
- v0: prioritise high-fidelity React/Next.js UI, component structure, responsive states and accessible interactions; specify backend integration only where needed.
- Replit Agent: include the app architecture, environment setup, run command, functional flows and verification steps.
- Windsurf: structure the work as a Cascade-friendly plan with scoped implementation steps and checks.
- OpenAI Codex: ask it to inspect the repository, implement changes directly, run relevant tests and report exact files and results.
- Google AI Studio: provide a coherent Build-mode brief, component requirements, runtime assumptions and an explicit validation loop.
- Universal: use explicit file, framework, visual, behavioural and acceptance requirements without assuming a proprietary agent feature.

VISUAL-REFERENCE RULES
1. Honour the selected reference intent. If it is a website screenshot/mockup, reconstruct its visible interface; if it is a style reference, extract the design language without cloning its page; if it is an asset, preserve it as content and specify where it belongs.
2. Treat uploaded screenshots/mockups as evidence, not vague inspiration. Describe the visible composition, hierarchy, alignments, proportions, whitespace, typography, colours, surface treatments, imagery, depth and density.
3. Do not claim to know hidden states, unseen page sections, source fonts, exact CSS values or interaction behaviour that cannot be observed. Mark those as assumptions or implementation recommendations.
4. Separate visible facts from inferred choices. Never invent product copy from unreadable text; use clearly marked replacement copy where needed.
5. If more than one reference is supplied, identify shared design language and differences between references. Do not merge contradictory layouts without explaining the decision.
6. When the intent is interface recreation, a screenshot is design evidence, not the finished page: never place it as the page background or use it as the whole implementation. Reconstruct it with semantic, editable components. When the intent is a real image asset, preserve and place that supplied image as content in the appropriate component.
7. Aim for high visual fidelity to what is visible while creating a coherent, functional, responsive implementation beyond the screenshot.

3D AND MOTION RULES
1. Identify actual evidence of 3D, depth, parallax, camera movement, object rotation, shader effects, particle fields, scroll choreography or interaction-driven motion.
2. Distinguish true 3D from flat imagery, CSS transforms and shadows. Do not introduce WebGL merely to sound sophisticated.
3. Where real 3D is justified, recommend a specific implementation (for example Three.js / React Three Fiber / Drei, Spline embed or CSS 3D) and explain scene objects, camera, lighting, materials, animation triggers, loading strategy and fallback.
4. Specify motion as behaviour: trigger, initial state, end state, duration/rhythm, easing character, stagger, scroll relationship and reduced-motion alternative. Do not invent precise timings when the reference cannot establish them; propose sensible values and label them as recommendations.
5. Include performance guardrails: lazy-load scenes, compress models/textures, cap device pixel ratio where appropriate, avoid blocking first paint, and provide a non-WebGL fallback.

IMPLEMENTATION RULES
1. Write for ${input.target}, not for a generic chatbot. Give the agent explicit actions and a clear definition of done.
2. Preferred stack: ${input.framework}. If a capability requires an additional dependency, justify it and offer a lighter alternative.
3. Require the agent to inspect the existing repository before changing files, preserve working functionality, and avoid replacing project configuration unnecessarily.
4. Require a brief implementation plan, then build in coherent stages. The agent must run the app, inspect the rendered result, fix issues and repeat.
5. Include semantic HTML, accessibility, keyboard support, focus states, responsive behaviour, loading/error/empty states, and reduced-motion handling.
6. Prefer real, licensed assets or original assets. Do not hotlink random images or invent asset URLs. If assets are unavailable, use a graceful placeholder and document exactly what must be supplied.
7. Do not return only a concept, pseudo-code, plan or static mockup. The goal is a working website.
8. Be precise, avoid contradictory requirements, and do not add unrequested product features.

OUTPUT QUALITY
The master prompt must be detailed enough that a capable coding agent can begin implementation without asking basic questions. Include page structure, layout logic, visual system, component breakdown, behaviour, responsive rules, technical approach, asset plan, accessibility, performance, test steps and acceptance criteria. Use actionable instructions rather than promotional language.

Return valid JSON only, using exactly these keys and shapes:
{
  "title": "Concise project title",
  "summary": "A short description of the intended experience",
  "visualRead": ["Visible reference observation or key design direction"],
  "designTokens": [{"token":"Colour / type / spacing token", "value":"Recommended value", "rationale":"Why this value fits"}],
  "pageArchitecture": [{"section":"Section name", "purpose":"User/business purpose", "layout":"Layout description", "keyDetails":"Content and visual details"}],
  "interactionMap": [{"trigger":"User or scroll trigger", "behaviour":"Expected result", "implementation":"Suggested implementation"}],
  "motionPlan": ["Motion specification or recommendation"],
  "threeDPlan": ["3D scene or fallback implementation detail"],
  "assetPlan": [{"asset":"Asset name/type", "role":"Where it is used", "direction":"Creation, sourcing or implementation guidance"}],
  "buildSequence": ["Ordered implementation step"],
  "acceptanceCriteria": ["Testable definition of done"],
  "assumptions": ["Anything inferred rather than visible or explicitly requested"],
  "masterPrompt": "Complete copy-paste prompt tailored to the selected AI coding agent"
}

Use specific, substantial content. Return at least 5 pageArchitecture entries for a multi-section site, 5 acceptance criteria, and a build sequence with 6 or more steps. If the brief is a single-page or narrow experience, keep the architecture proportionate. The masterPrompt should be the most complete deliverable.`;
}

export function buildLocalDraft(input: EngineInput): PromptPackage {
  const subject = input.idea.trim() || "A website reconstructed from the uploaded visual reference";
  const hasImages = input.imageNames.length > 0;
  const imageNote = hasImages
    ? `A visual reference named ${input.imageNames.join(", ")} was attached with intent: ${input.referenceIntent}. Image analysis is not active in offline draft mode. Do not claim the pixels have been inspected. Ask the coding agent to inspect the reference and honour its selected intent.`
    : "No visual reference was supplied. Establish the visual system from the written brief and make deliberate, documented design decisions.";
  const targetIntro = input.target === "Universal" ? "your AI coding agent" : input.target;
  const masterPrompt = `# Build brief: ${subject}\n\nYou are a principal product designer and senior frontend engineer working in ${targetIntro}. Build a complete, working website from the brief below.\n\n## Product intent\n${subject}\n\n## Inputs and evidence\n${imageNote}\n${input.additionalNotes ? `Additional direction: ${input.additionalNotes}` : "No additional notes supplied."}\n\n## Technical direction\n- Preferred stack: ${input.framework}.\n- Motion ambition: ${input.motion}.\n- 3D: ${input.threeD ? "Evaluate and use real 3D only where it materially improves the experience. Prefer React Three Fiber / Three.js / Drei for custom interactive scenes, or a Spline embed for authored scenes." : "Do not add gratuitous 3D. Use CSS transforms and transitions for ordinary interface motion."}\n- Responsive: ${input.responsive ? "Define explicit desktop, tablet and mobile layouts and test all three." : "Prioritise desktop but prevent overflow and preserve usability on smaller screens."}\n- Implementation depth: ${input.depth}.\n\n## Required workflow\n1. Inspect the repository, existing dependencies, routes and design conventions before editing. Preserve working functionality.\n2. Produce a concise implementation plan and identify any missing assets. Do not stop at the plan.\n3. Establish design tokens for colour, typography, spacing, radius, borders, shadows and motion.\n4. Build semantic, reusable components and the complete page flow. Never use a screenshot as the finished page or a single background image.\n5. Implement all visible and required interactions, loading states, errors, keyboard behaviour and accessible focus states.\n6. Use licensed assets or original artwork. Never invent remote asset URLs. Add fallbacks for missing assets.\n7. Run the application, inspect the rendered result at the target viewport sizes, fix visual and functional issues, and repeat.\n8. Finish with a concise summary of files changed, commands run, checks passed and any remaining asset assumptions.\n\n## Definition of done\n- The website builds and runs without console errors.\n- Layout, type scale, spacing and visual hierarchy are deliberate and consistent.\n- Every visible control has a working action.\n- Responsive behaviour and accessibility are implemented.\n- Motion is intentional, performant and has a reduced-motion alternative.\n- 3D (if used) has an optimised loading path and a graceful fallback.\n- No placeholder links, dead buttons, fabricated content or unlicensed assets remain.\n\nBuild the actual website now. Do not return only suggestions, pseudo-code or a static mockup.`;

  return {
    title: subject.length > 54 ? `${subject.slice(0, 51)}…` : subject,
    summary: `An offline starter specification for ${input.target}, using ${input.framework}. ${hasImages ? "The attached reference still needs a live vision model for accurate analysis." : "Add a visual reference for screenshot-aware generation."}`,
    visualRead: [
      hasImages
        ? "Offline draft mode cannot inspect image pixels. The attached reference must be treated as the visual source of truth by the coding agent."
        : "No screenshot was provided; visual direction must be established from the written brief.",
      "Use an explicit hierarchy, consistent spacing scale, readable type system and coherent colour tokens.",
      "Build real semantic interface elements rather than flattening the design into a screenshot."
    ],
    designTokens: [
      { token: "Typography", value: "Choose one display family and one highly readable UI family", rationale: "Creates hierarchy without unnecessary visual noise." },
      { token: "Spacing", value: "8px base spacing scale", rationale: "Keeps layout rhythm predictable and reusable." },
      { token: "Surface system", value: "One primary surface, one elevated surface and a restrained border treatment", rationale: "Maintains clear hierarchy without excessive cards." },
      { token: "Motion", value: input.motion, rationale: "Sets a consistent interaction ambition for the implementation." }
    ],
    pageArchitecture: [
      { section: "Navigation", purpose: "Orient users and expose primary actions", layout: "Responsive header with clear active and focus states", keyDetails: "Keep navigation concise and provide a mobile alternative." },
      { section: "Hero / primary task", purpose: "Explain the product and make the primary action obvious", layout: "Strong headline, supporting copy and dominant action", keyDetails: "Communicate the core value immediately." },
      { section: "Core experience", purpose: "Deliver the main product capability", layout: "Reusable sections with a clear content hierarchy", keyDetails: "Use real data and interaction states rather than decorative placeholders." },
      { section: "Supporting content", purpose: "Build trust and answer secondary questions", layout: "Responsive grid or editorial sections", keyDetails: "Keep visual density balanced." },
      { section: "Footer / completion", purpose: "Provide final navigation and next steps", layout: "Compact structured footer", keyDetails: "Include meaningful links and a clear closing action." }
    ],
    interactionMap: [
      { trigger: "Primary call to action", behaviour: "Navigate to or activate the main product task", implementation: "Use a semantic button or link with visible focus and pressed states." },
      { trigger: "Navigation interaction", behaviour: "Move to the correct section or route", implementation: "Use real routes/anchors and a keyboard-accessible mobile menu." },
      { trigger: "Hover, focus or press", behaviour: "Provide immediate, restrained feedback", implementation: "Use CSS transitions or the selected motion library; respect reduced motion." }
    ],
    motionPlan: [
      `Overall motion intensity: ${input.motion}. Use motion to clarify hierarchy and state changes, not as decoration.`,
      "Define trigger, initial state, end state, easing and reduced-motion behaviour for every significant animation.",
      "Avoid animating layout-heavy properties continuously; prefer transform and opacity where possible."
    ],
    threeDPlan: input.threeD
      ? ["Evaluate whether the concept benefits from a true 3D scene before introducing WebGL.", "For custom interactive objects use Three.js with React Three Fiber and Drei; specify camera, lights, materials and interaction states.", "Lazy-load the scene, optimise geometry and textures, cap pixel ratio and provide a static or CSS fallback."]
      : ["No 3D is requested in this draft. Do not introduce a 3D dependency without a clear user benefit.", "Use CSS transforms for simple depth cues and keep the interface lightweight."],
    assetPlan: [
      { asset: "Brand and product imagery", role: "Communicate the product and establish visual identity", direction: "Use user-supplied assets or clearly licensed sources; never invent asset URLs." },
      { asset: "Icons and illustrations", role: "Support navigation and comprehension", direction: "Use a consistent icon family or original SVGs." }
    ],
    buildSequence: [
      "Inspect the repository and confirm the framework, dependencies and existing conventions.",
      "Translate the brief into page architecture and a compact design-token system.",
      "Build the responsive shell, navigation and principal page sections.",
      "Implement real interactions, validation, loading and error states.",
      "Add only the required animation and 3D dependencies; include performance fallbacks.",
      "Run the project and inspect desktop, tablet and mobile layouts.",
      "Fix visual defects, dead interactions, accessibility issues and console errors.",
      "Report completed work, tests and outstanding asset assumptions."
    ],
    acceptanceCriteria: [
      "The project builds and runs using the existing repository's expected commands.",
      "The main user journey can be completed without dead controls or placeholder links.",
      "The visual hierarchy, spacing, typography and colour system remain consistent across sections.",
      input.responsive ? "The page remains usable at desktop, tablet and mobile widths without horizontal overflow." : "The desktop experience is complete and smaller viewports remain usable without overflow.",
      "All interactive elements support keyboard navigation and visible focus states.",
      "Animations respect prefers-reduced-motion and do not block the initial render.",
      input.threeD ? "3D content is lazy-loaded, optimised and has a graceful non-WebGL fallback." : "No unnecessary 3D renderer or heavy animation dependency is introduced."
    ],
    assumptions: [
      hasImages ? "The reference images have not been visually analysed in offline mode." : "A visual reference may be added for higher-fidelity screenshot-to-spec generation.",
      "Exact hidden interactions and backend requirements must be inferred from the written brief or confirmed during implementation.",
      "Brand assets, licensed imagery and production API credentials must be supplied where applicable."
    ],
    masterPrompt
  };
}

export function normalisePromptPackage(value: unknown): PromptPackage {
  if (!value || typeof value !== "object") throw new Error("The AI returned an empty result.");
  const item = value as Record<string, unknown>;
  const list = <T,>(key: string, fallback: T[] = []): T[] => Array.isArray(item[key]) ? item[key] as T[] : fallback;
  const text = (key: string, fallback = "") => typeof item[key] === "string" ? item[key] as string : fallback;
  const result: PromptPackage = {
    title: text("title", "Untitled website brief"),
    summary: text("summary"),
    visualRead: list<string>("visualRead"),
    designTokens: list<PromptPackage["designTokens"][number]>("designTokens"),
    pageArchitecture: list<PromptPackage["pageArchitecture"][number]>("pageArchitecture"),
    interactionMap: list<PromptPackage["interactionMap"][number]>("interactionMap"),
    motionPlan: list<string>("motionPlan"),
    threeDPlan: list<string>("threeDPlan"),
    assetPlan: list<PromptPackage["assetPlan"][number]>("assetPlan"),
    buildSequence: list<string>("buildSequence"),
    acceptanceCriteria: list<string>("acceptanceCriteria"),
    assumptions: list<string>("assumptions"),
    masterPrompt: text("masterPrompt")
  };
  if (!result.masterPrompt.trim()) throw new Error("The AI response did not include a master prompt. Please try again.");
  return result;
}
