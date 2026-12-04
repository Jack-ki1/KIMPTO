import type {
  BuildTarget,
  CraftPreset,
  ExportFormat,
  GoalCategory,
  InputMode,
  PromptPackage,
  RefinementAction,
  VisualAnalysisReport,
} from "./types";
import {
  CRAFT_STYLE_SPECS,
  DOMAIN_PROFILES,
  FEATURE_DETECTORS,
  TONE_KEYWORDS,
  detectGoalFromText,
  extractBrandName,
  extractEntities,
  hasKeyword,
  synthesizeCustomProfile,
  toCleanTopicSubject,
  type DomainInteraction,
  type DomainProfile,
  type DomainSection,
  type ExtractedEntities,
  type ResolvedCraftSpec,
} from "./prompt-domain";
import { buildVisualDesignPackage } from "./visual-prompt-compiler";

export type EngineInput = {
  goal?: GoalCategory;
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
  craftPreset?: CraftPreset;
  visualReports?: VisualAnalysisReport[];
};

export type BriefAnalysis = {
  goal: GoalCategory;
  profile: DomainProfile;
  craftSpec: ResolvedCraftSpec;
  subject: string;
  brandName: string | null;
  entities: ExtractedEntities;
  features: string[];
  tones: string[];
  prefersDark: boolean;
  wants3D: boolean;
  wantsScrollChoreography: boolean;
  hasVisualEvidence: boolean;
  mergedSwatches: Array<{ role: string; hex: string; note: string }>;
  mergedLayout: string;
  mergedPolarity: string;
};

function resolveCraftSpec(
  preset: CraftPreset | undefined,
  profile: DomainProfile,
  tones: string[],
  prefersDark: boolean
): ResolvedCraftSpec {
  if (preset && preset !== "auto") return CRAFT_STYLE_SPECS[preset];
  if (tones.includes("swiss") || tones.includes("brutalist")) return CRAFT_STYLE_SPECS["swiss-grid"];
  if (tones.includes("editorial") || tones.includes("monochrome") || tones.includes("art-directed")) return CRAFT_STYLE_SPECS.editorial;
  if (tones.includes("tactile") || tones.includes("warm")) return CRAFT_STYLE_SPECS["tactile-craft"];
  if (prefersDark && (tones.includes("cinematic") || tones.includes("atmospheric"))) return CRAFT_STYLE_SPECS["spatial-dark"];
  return CRAFT_STYLE_SPECS[profile.defaultCraft];
}

export function analyzeBrief(input: EngineInput): BriefAnalysis {
  const combinedText = `${input.idea}\n${input.additionalNotes}`.trim();
  const lower = combinedText.toLowerCase();
  const goal = detectGoalFromText(combinedText, input.goal);
  const entities = extractEntities(input.idea, input.additionalNotes);
  const tones = TONE_KEYWORDS.filter((t) => hasKeyword(combinedText, t));
  const brandName = extractBrandName(input.idea);
  const reports = input.visualReports ?? [];
  const primaryReport = reports[0];
  const hasVisualEvidence = reports.length > 0;

  let bestProfile = DOMAIN_PROFILES[0];
  let bestScore = -1;

  for (const profile of DOMAIN_PROFILES) {
    let score = 0;
    for (const kw of profile.keywords) {
      if (hasKeyword(combinedText, kw)) {
        score += kw.includes(" ") ? 4 : 2;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestProfile = profile;
    }
  }

  const explicitDark = /\b(?:dark\s*(?:mode|theme|interface|ui|canvas|background)?|cyberpunk|noir|night|rain-soaked|chiaroscuro|sci-fi|obsidian)\b/i.test(combinedText);
  const explicitLight = /\b(?:light\s*(?:mode|theme|interface|ui|canvas|background)?|daylight|sunlit)\b/i.test(combinedText);
  const prefersDarkHint = explicitDark
    ? true
    : explicitLight
    ? false
    : primaryReport
    ? primaryReport.polarity === "Dark UI"
    : input.craftPreset === "spatial-dark";

  if (bestScore < 2) {
    if (input.idea.trim().length >= 3) {
      bestProfile = synthesizeCustomProfile(input.idea, entities, tones, Boolean(prefersDarkHint));
    } else if (primaryReport) {
      if (primaryReport.depthCue === "Atmospheric / 3D Lighting") bestProfile = DOMAIN_PROFILES.find((p) => p.id === "spatial-launch")!;
      else if (primaryReport.density === "High-Density Workspace") bestProfile = DOMAIN_PROFILES.find((p) => p.id === "saas-analytics")!;
      else if (primaryReport.viewportClass === "Mobile Portrait") bestProfile = DOMAIN_PROFILES.find((p) => p.id === "mobile-habit")!;
      else bestProfile = DOMAIN_PROFILES.find((p) => p.id === "editorial-portfolio")!;
    }
  }

  const features = FEATURE_DETECTORS.filter((d) => d.pattern.test(combinedText)).map((d) => d.label);

  const prefersDark = explicitDark
    ? true
    : explicitLight
    ? false
    : primaryReport
    ? primaryReport.polarity === "Dark UI"
    : input.craftPreset === "spatial-dark"
    ? true
    : input.craftPreset === "tactile-craft" || input.craftPreset === "editorial"
    ? false
    : bestProfile.defaultDark;

  const craftSpec = resolveCraftSpec(input.craftPreset, bestProfile, tones, prefersDark);
  const palette = prefersDark ? bestProfile.darkPalette : bestProfile.lightPalette;
  const isCyberOrNeon = /\b(cyberpunk|neon|synthwave)\b/i.test(combinedText);
  const effectivePalette = isCyberOrNeon && prefersDark
    ? { canvas: "#090B11", surface: "#111622", ink: "#F1F5FB", muted: "#8895AE", accent: "#22D3EE", accentAlt: "#F59E0B" }
    : palette;
  const mergedSwatches: Array<{ role: string; hex: string; note: string }> = [];

  if (primaryReport && primaryReport.swatches.length > 0) {
    for (const sw of primaryReport.swatches) {
      mergedSwatches.push({
        role: sw.role,
        hex: sw.hex,
        note: `Measured directly in ${primaryReport.imageName} (${sw.coveragePct}% area, lum ${sw.luminance}).`,
      });
    }
  } else {
    mergedSwatches.push(
      { role: "Canvas", hex: effectivePalette.canvas, note: `60% primary canvas (${bestProfile.label}).` },
      { role: "Surface", hex: effectivePalette.surface, note: "30% structural surface & cards." },
      { role: "Ink", hex: effectivePalette.ink, note: "Primary high-contrast typography." },
      { role: "Muted Ink", hex: effectivePalette.muted, note: "Secondary descriptions & metadata." },
      { role: "Primary Accent", hex: effectivePalette.accent, note: "10% focal CTAs & active states." },
      { role: "Secondary Accent", hex: effectivePalette.accentAlt, note: "Secondary highlights & data curves." }
    );
  }

  const wants3D =
    input.threeD &&
    (bestProfile.id === "spatial-launch" ||
      /\b(3d|three\.js|webgl|spline|r3f|orbit|spatial|mesh|glb)\b/i.test(lower) ||
      primaryReport?.depthCue === "Atmospheric / 3D Lighting");

  const wantsScrollChoreography =
    input.motion === "Cinematic" || /\b(scroll|parallax|storytelling|reveal|pin|sticky|gsap|lenis)\b/i.test(lower);

  const subject = toCleanTopicSubject(input.idea.trim(), bestProfile, primaryReport);

  return {
    goal,
    profile: bestProfile,
    craftSpec,
    subject,
    brandName,
    entities,
    features,
    tones,
    prefersDark,
    wants3D,
    wantsScrollChoreography,
    hasVisualEvidence,
    mergedSwatches,
    mergedLayout: primaryReport ? primaryReport.layoutPattern : bestProfile.heroPattern,
    mergedPolarity: primaryReport ? primaryReport.polarity : prefersDark ? "Dark UI" : "Light UI",
  };
}

function expandShortObjective(
  rawIdea: string,
  subject: string,
  goal: GoalCategory,
  profile: DomainProfile,
  format: string
): { objective: string; isShort: boolean; briefNotice?: string } {
  const trimmed = rawIdea.trim();
  const wordCount = trimmed ? trimmed.split(/\s+/).length : 0;
  const isShort = wordCount > 0 && wordCount <= 5;
  if (!isShort) {
    return { objective: trimmed, isShort: false };
  }

  const label = subject || trimmed;
  let objective = trimmed;
  if (goal === "study") {
    objective = `Coach me to mastery on "${label}" using ${format} — build causal first-principles intuition, ASCII mechanism diagrams, mark-scheme contrast tables, examiner trap drills, and an answer-gated active recall quiz.`;
  } else if (goal === "design") {
    objective = `Synthesize an art-directed visual system and 4 engine-ready prompts (Hero 16:9, Macro 4:3, Editorial 3:4, High-Contrast Alternate) for "${label}", locking camera optics, Kelvin lighting, tactile materiality, colour harmony, and negative exclusions.`;
  } else if (goal === "write") {
    objective = `Draft an assertion-first ${format} for "${label}" opening with high-stakes reader tension, pre-validated evidence gaps, structured claims per section, strict anti-cliché prose, and a self-critique pass.`;
  } else {
    objective = `Architect and build a complete, interactive ${profile.label} centered around "${label}" with realistic typed domain records, crisp 60-30-10 visual tokens, full responsive layouts, keyboard navigation, and explicit Loading / Empty / Error state resilience.`;
  }

  return {
    objective,
    isShort: true,
    briefNotice: `Short brief ("${trimmed}") expanded using KIMPTO's Semantic & Pattern Engine (${profile.label}). Add target users, modules, or constraints in the sidebar anytime to steer further.`,
  };
}

function buildDynamicDomainSections(
  profile: DomainProfile,
  combinedText: string,
  entities: ExtractedEntities
): DomainSection[] {
  const sections = [...profile.sections];
  const lower = combinedText.toLowerCase();

  const insertBeforeLast = (sec: DomainSection) => {
    const firstWord = sec.section.split(" ")[0].toLowerCase();
    const alreadySimilar = sections.some((existing) => existing.section.toLowerCase().includes(firstWord));
    if (!alreadySimilar) {
      sections.splice(Math.max(1, sections.length - 1), 0, sec);
    }
  };

  if (/\b(subscription|subscribe|recurring|cadence|monthly box)\b/i.test(lower)) {
    insertBeforeLast({
      section: "Interactive Subscription & Cadence Builder",
      purpose: "Let buyers configure option, tier, and delivery frequency with live discount math",
      layout: "Split configurator: stepped choice controls left, live order preview & price breakdown right",
      keyDetails: "Switching cadence (`Weekly / Bi-Weekly / Monthly`) updates recurring savings in `tabular-nums`.",
    });
  }

  if (/\b(brew guide|brewing guide|recipe|tutorial|step-by-step|timer)\b/i.test(lower)) {
    insertBeforeLast({
      section: "Interactive Method & Ratio Guide",
      purpose: "Teach repeatable craft with ratio calculators and interactive step progression",
      layout: "Method tabs + serving scaler slider + numbered step checklist",
      keyDetails: "Adjusting dose/servings dynamically recalculates weights and timer durations.",
    });
  }

  if (/\b(booking|appointment|calendar|schedule|slot)\b/i.test(lower) && profile.id !== "healthcare-wellness") {
    insertBeforeLast({
      section: "Interactive Slot Booking & Confirmation",
      purpose: "Capture scheduled sessions cleanly without external redirects",
      layout: "Slide-over or embedded date/time picker with inline field validation",
      keyDetails: "Shows confirmed summary receipt on submit.",
    });
  }

  if (/\b(leaderboard|elo|ranking|rating|tournament|score)\b/i.test(lower)) {
    insertBeforeLast({
      section: "Live Rating & Ranking Ledger",
      purpose: "Display player standings, rating deltas, and head-to-head stats transparently",
      layout: "Tabular-nums leaderboard table with search, bracket tabs, and recent match deltas",
      keyDetails: "Clicking any row opens full match history breakdown.",
    });
  }

  for (const rawTopic of entities.subtopics) {
    const clean = rawTopic.replace(/^\w/, (c) => c.toUpperCase());
    const covered = sections.some(
      (s) => s.section.toLowerCase().includes(rawTopic.toLowerCase()) || s.purpose.toLowerCase().includes(rawTopic.toLowerCase())
    );
    if (!covered && sections.length < 7) {
      insertBeforeLast({
        section: clean,
        purpose: `Dedicated interactive module delivering ${rawTopic}`,
        layout: "Modular 2-column hairline layout integrated into the main vertical rhythm",
        keyDetails: `Backed by typed domain data and real client state handlers for ${rawTopic}.`,
      });
    }
  }

  return sections.slice(0, 7);
}

function buildCssTokenBlock(analysis: BriefAnalysis): string {
  const { mergedSwatches, craftSpec, profile, prefersDark } = analysis;
  const getHex = (role: string, fallback: string) =>
    mergedSwatches.find((s) => s.role === role)?.hex ?? fallback;

  const canvas = getHex("Canvas", prefersDark ? "#0C0D10" : "#F8F7F4");
  const surface = getHex("Surface", prefersDark ? "#15171C" : "#FFFFFF");
  const ink = getHex("Ink", prefersDark ? "#F3F4F6" : "#141413");
  const muted = getHex("Muted Ink", prefersDark ? "#9499A6" : "#64748B");
  const accent = getHex("Primary Accent", prefersDark ? "#6366F1" : "#2563EB");
  const accentAlt = getHex("Secondary Accent", "#0D9488");

  return [
    "```css",
    ":root {",
    `  --bg-canvas: ${canvas};      /* 60% ground */`,
    `  --bg-surface: ${surface};    /* 30% elevated surface */`,
    `  --bg-elevated: color-mix(in srgb, ${surface} 92%, ${ink} 8%);`,
    `  --border-hairline: color-mix(in srgb, ${ink} 12%, transparent);`,
    `  --text-primary: ${ink};`,
    `  --text-muted: ${muted};`,
    `  --accent: ${accent};         /* 10% focal actions */`,
    `  --accent-alt: ${accentAlt};`,
    `  --accent-glow: color-mix(in srgb, ${accent} 16%, transparent);`,
    `  --font-display: "${profile.displayFont.split("(")[0].split(" or ")[0].trim()}", system-ui, sans-serif;`,
    `  --font-body: "${profile.bodyFont.split("(")[0].trim()}", system-ui, sans-serif;`,
    `  --font-mono: "${profile.monoFont.split("(")[0].trim()}", monospace;`,
    `  --radius-card: ${craftSpec.radiusCard};`,
    `  --radius-control: ${craftSpec.radiusControl};`,
    `  --ease-expo: ${craftSpec.easingCurve};`,
    "}",
    "```",
  ].join("\n");
}

function buildFileTree(framework: string, analysis: BriefAnalysis): string[] {
  const lower = framework.toLowerCase();
  if (lower.includes("next")) {
    return [
      "app/layout.tsx — Google Fonts pairing (`next/font/google`), SEO metadata, and `<MotionConfig reducedMotion='user'>`",
      "app/globals.css — `:root` CSS variables block, `:focus-visible` ring, and reduced-motion rules",
      "app/page.tsx — Page composition uniting ordered interactive sections",
      "components/Header.tsx — 3-zone sticky header + accessible mobile drawer",
      "components/HeroSection.tsx — Focal above-the-fold anchor, headline reveal, and primary CTAs",
      ...(analysis.wants3D ? ["components/SceneCanvas.tsx — Dynamic R3F 3D stage (`ssr: false`) + instant 2D poster fallback"] : []),
      "components/CoreExperience.tsx — Interactive domain modules, filters/configurators, and drawers",
      "lib/data.ts — Typed domain interfaces & realistic 6-item seeded dataset",
    ];
  }
  if (lower.includes("vite") || lower.includes("react")) {
    return [
      "src/index.css — `:root` CSS variables, surface layers, and reduced-motion rules",
      "src/App.tsx — Primary layout shell and interactive state",
      "src/components/Navbar.tsx — 3-zone responsive header",
      "src/components/Hero.tsx — Primary focal anchor",
      ...(analysis.wants3D ? ["src/components/ThreeStage.tsx — Lazy Three.js viewport + poster fallback"] : []),
      "src/components/ExperienceSection.tsx — Interactive domain modules",
      "src/data/content.ts — Domain types & realistic seeded records",
    ];
  }
  if (lower.includes("svelte")) {
    return [
      "src/app.css — Design token variables & typography scale",
      "src/routes/+layout.svelte — Persistent shell & navigation",
      "src/routes/+page.svelte — Interactive page composition",
      "src/lib/data.ts — Typed domain dataset",
    ];
  }
  if (lower.includes("html") || lower.includes("vanilla")) {
    return [
      "index.html — Semantic landmarks (`<header>`, `<main>`, `<section>`) and accessible controls",
      "styles/main.css — `:root` tokens, responsive grid, and compositor keyframes",
      "scripts/app.js — Modular state, drawers, and reduced-motion guards",
      ...(analysis.wants3D ? ["scripts/scene.js — Three.js WebGL renderer with graceful fallback"] : []),
    ];
  }
  if (lower.includes("python") || lower.includes("fastapi") || lower.includes("cli")) {
    return [
      "src/main.py — Entry point, CLI/API router, and explicit input validation",
      "src/models.py — Strict Pydantic / typed dataclasses matching domain contract",
      "src/engine.py — Core deterministic processing pipeline and error boundaries",
      "tests/test_core.py — Unit + edge-case regression suite",
    ];
  }
  return [
    "src/styles/tokens.css — Design system CSS custom properties",
    "src/components/ — Modular single-responsibility sections",
    "src/lib/data.ts — Domain types & realistic seeded data",
  ];
}

type TargetStyleKind = "xml-agent" | "ui-builder" | "ollama-strict" | "pattern-llm";

function classifyTarget(target: BuildTarget): TargetStyleKind {
  if (["Claude Code", "Cursor", "Windsurf", "OpenAI Codex", "Claude", "Claude / Gemini"].includes(target)) {
    return "xml-agent";
  }
  if (["v0", "Lovable", "Bolt", "Replit Agent"].includes(target)) {
    return "ui-builder";
  }
  if (target === "Ollama (Local Free)" || target === "HuggingChat") {
    return "ollama-strict";
  }
  return "pattern-llm";
}

function agentWorkflowDirectives(target: BuildTarget): { roleLine: string; loopSteps: string[] } {
  switch (target) {
    case "Claude Code":
      return {
        roleLine: "Operate as a Senior Staff Design & Frontend Architect inside Claude Code.",
        loopSteps: [
          "Inspect the existing workspace tree, `package.json`, and CSS pipeline before editing; preserve existing configs.",
          "Define `:root` tokens and `lib/data.ts` contracts first, then write complete modular components with zero `// ...` omissions.",
          "Run `npx tsc --noEmit && npm run build`, fix every diagnostic, and verify desktop (`1440px`), tablet (`768px`), and mobile (`390px`) layouts.",
        ],
      };
    case "Cursor":
      return {
        roleLine: "Operate in Cursor Agent Mode as a Principal Product Design Engineer.",
        loopSteps: [
          "Read `package.json` and existing styles first so new modules integrate natively without breaking imports.",
          "Implement complete interactive state flows wired to typed domain data — zero stub comments or dead buttons.",
          "Verify build compilation and inspect responsive breakpoints with zero console errors or horizontal clipping.",
        ],
      };
    case "OpenAI Codex":
      return {
        roleLine: "Operate as an autonomous Principal Frontend & Systems Engineer in OpenAI Codex.",
        loopSteps: [
          "Inspect repository structure, lock CSS tokens and TypeScript contracts first, implement all modules end-to-end, and pass `tsc --noEmit` + `npm run build`.",
        ],
      };
    case "v0":
    case "Lovable":
    case "Bolt":
      return {
        roleLine: `Act as a Principal UI Systems Engineer in ${target} delivering a zero-placeholder interactive build.`,
        loopSteps: [
          "Render the complete focal UI immediately on frame 0 with 6 realistic seeded domain records.",
          "Wire every filter, tab, drawer, form validation, and empty-state recovery action cleanly with zero broken external image URLs.",
        ],
      };
    case "Ollama (Local Free)":
      return {
        roleLine: "Execute deterministically as a Senior Engineer. Follow numbered constraints literally without skipping files or abbreviating code.",
        loopSteps: [
          "Output complete files one by one in the exact file-tree order with zero placeholders (`// TODO`, `...`).",
        ],
      };
    case "Perplexity":
      return {
        roleLine: "Act as a Senior Technical Architect in Perplexity with strict factual accuracy and grounded implementation practices.",
        loopSteps: [
          "Verify framework API syntax for the exact current version before writing code; never invent deprecated package APIs.",
        ],
      };
    default:
      return {
        roleLine: `Operate as a Principal Product Designer and Senior Frontend Architect (${target}).`,
        loopSteps: [
          "Lock CSS tokens & typed domain models first, implement every interactive state completely, and verify accessibility + responsive breakpoints.",
        ],
      };
  }
}

function dedupeLines(lines: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const line of lines) {
    const key = line.trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(line);
  }
  return out;
}

function buildContextAlignedBans(craftSpec: ResolvedCraftSpec, combinedText: string): string[] {
  const lower = combinedText.toLowerCase();
  const userWantsPurple = /\b(purple|lavender|violet|plum)\b/i.test(lower);
  const userWantsNeon = /\b(neon|cyberpunk|synthwave|glow)\b/i.test(lower);
  const userWantsPills = /\b(pill|tag|badge|chip)\b/i.test(lower);

  return craftSpec.antiSlopBans.filter((ban) => {
    const bl = ban.toLowerCase();
    if (userWantsPurple && bl.includes("purple")) return false;
    if (userWantsNeon && bl.includes("neon")) return false;
    if (userWantsPills && (bl.includes("pill") || bl.includes("badge"))) return false;
    return true;
  });
}

function buildStudyPackage(input: EngineInput, analysis: BriefAnalysis): PromptPackage {
  const reports = input.visualReports ?? [];
  const format = input.framework || "Active Recall & Mock Exam";
  const expanded = expandShortObjective(input.idea, analysis.subject, "study", analysis.profile, format);
  const topic = expanded.objective || "the attached study notes / diagram";
  const depth = input.depth || "Exam-ready mastery";
  const subtopics = analysis.entities.subtopics;
  const timelines = analysis.entities.timelinesOrCounts;
  const kind = classifyTarget(input.target);

  const visualRead = reports.length
    ? [
        ...reports[0].observations,
        `Study visual (${reports[0].imageName}): "${input.referenceIntent}". Transcribe labels, units, and equations verbatim; flag anything illegible rather than guessing.`,
      ]
    : [
        `Cognitive strategy: ${format} (${depth}) structured for ${input.target} using Persona + Cognitive Verifier + Answer-Gated Recall patterns.`,
        ...(subtopics.length ? [`Extracted syllabus pillars: ${subtopics.join(" -> ")}.`] : []),
        ...(timelines.length ? [`Stated timeline constraint: ${timelines.join(", ")}.`] : []),
      ];

  const designTokens = [
    { token: "Pedagogy", value: format, rationale: "Forces effortful retrieval instead of passive re-reading." },
    { token: "Prompt Pattern", value: "Cognitive Verifier + Answer Gate", rationale: "Prevents premature spoiler solutions and tunes difficulty dynamically." },
    { token: "Target AI", value: input.target, rationale: "Calibrated turn-by-turn formatting and strict grading rubric." },
    { token: "Rigor", value: depth, rationale: "Sets synthesis question depth and examiner mark-scheme strictness." },
    ...(subtopics.length ? [{ token: "Pillars", value: subtopics.join(" · "), rationale: "Guarantees balanced coverage across every named sub-topic." }] : []),
  ];

  const pageArchitecture: DomainSection[] = [
    {
      section: "01. 60-Second Diagnostic Calibration (Flipped Interaction)",
      purpose: "Map baseline intuition & blind spots before teaching",
      layout: "Ask 2 fast calibration questions (or skip straight to Phase 02 if I reply 'skip' or 'start')",
      keyDetails: subtopics.length ? `Probe understanding across ${subtopics.join(", ")}.` : "Pinpoint conceptual vs calculation/application gaps.",
    },
    {
      section: "02. First-Principles Mental Model & Causal Chain",
      purpose: "Anchor WHY the mechanism operates before memorizing jargon",
      layout: "4-sentence plain-English thesis + 1 concrete everyday analogy + ASCII causal/state diagram (`Cause -> Mechanism -> Consequence`)",
      keyDetails: "Zero textbook prose walls — bold only exam-critical terms.",
    },
    {
      section: "03. Mark-Scheme Contrast & Examiner Trap Table",
      purpose: "Eliminate predictable mark-losing student phrasing",
      layout: "Markdown table: `| Common Vague Phrasing | Why Examiners Deduct Marks | Top-Band Precision Phrasing |` (4–6 rows)",
      keyDetails: "Highlight command-word distinctions (`State` vs `Explain` vs `Evaluate`).",
    },
    {
      section: "04. Worked Synthesis Problem (Chain-of-Thought)",
      purpose: "Demonstrate full-credit reasoning on an unfamiliar scenario",
      layout: "1 multi-part exam problem solved aloud step-by-step with `[+1 mark]` annotation cues",
      keyDetails: "Explicitly shows every logical bridge and unit/assumption check.",
    },
    {
      section: "05. Answer-Gated Active Recall Quiz (HARD STOP)",
      purpose: "Test genuine retrieval and transfer under exam conditions",
      layout: "5 tiered questions (2 Concept Check, 2 Unfamiliar Scenario Twists, 1 Synthesis/Compare) + instruction: `Reply with 1–5 for strict grading`",
      keyDetails: "STRICT INVARIANT: STOP immediately after Question 5. Never reveal answers, hints, or mark schemes until I submit my attempt.",
    },
  ];

  const interactionMap: DomainInteraction[] = [
    {
      trigger: "Turn 1 Quiz Gate -> Turn 2 Strict Diagnostic Grading",
      behaviour: "Holds all answers behind a hard stop, grades my reply item-by-item against mark-scheme keywords, and isolates root misconceptions",
      implementation: `Outputs a targeted ${timelines.length ? timelines[0] : "1-day / 3-day / 7-day"} spaced-repetition repair drill for missed concepts only.`,
    },
  ];

  const buildSequence = [
    "Run quick 2-question diagnostic calibration (allow 'start' bypass).",
    "Teach intuition -> everyday analogy -> ASCII causal diagram -> Mark-Scheme Contrast Table.",
    "Walk through 1 worked multi-step application problem aloud.",
    "Print 5 Active Recall questions and EXECUTE HARD STOP before printing any solutions.",
    "After I reply, grade strictly, diagnose blind spots, and generate targeted follow-up flashcards.",
  ];

  const acceptanceCriteria = [
    "Zero answer keys or hints printed in Turn 1 after Question 5.",
    "Every technical term is grounded in plain-language intuition and causal structure first.",
    "Contrast table explicitly exposes vague phrasing vs mark-earning vocabulary.",
  ];

  const assumptions = [
    ...(expanded.briefNotice ? [expanded.briefNotice] : []),
    reports.length > 0
      ? "Attached diagram/notes will be transcribed and audited carefully; illegible text will be flagged."
      : "No pasted syllabus/exam board detected; calibrated to rigorous university / senior-exam mark-scheme standards.",
  ];

  const title = `Study Coach: ${analysis.subject.slice(0, 56)}${analysis.subject.length > 56 ? "..." : ""}`;

  const useXml = kind === "xml-agent";
  const masterPrompt = [
    `# Adaptive Cognitive Study & Exam Mastery Prompt: ${analysis.subject}`,
    "",
    useXml ? `<role>` : "## 01. Tutor Persona & Goal",
    `Act as an elite Cognitive Scientist, First-Principles Educator, and Strict Chief Examiner inside **${input.target}**.`,
    `Coach me to deep mastery on **${analysis.subject}** using **${format}** at **${depth}** rigor.`,
    useXml ? `</role>\n` : "",
    useXml ? `<scope>` : "## 02. Topic Scope & Constraints",
    `- **Core Objective:** ${topic}`,
    ...(subtopics.length ? [`- **Mandatory Pillars:** ${subtopics.map((s) => `\`${s}\``).join(" · ")}`] : []),
    ...(timelines.length ? [`- **Exam Timeline:** ${timelines.join(" · ")}`] : []),
    ...(input.additionalNotes.trim() ? [`- **Extra Syllabus Rules:** ${input.additionalNotes.trim()}`] : []),
    ...(reports.length > 0 ? [`- **Attached Notes / Diagram:** ${input.imageNames.join(", ")} — inspect every label/equation verbatim and flag anything unclear.`] : []),
    ...(input.target === "Perplexity" ? [`- **Verification Rule:** Cite authoritative academic sources cleanly and never extrapolate unverified statistics.`] : []),
    useXml ? `</scope>\n` : "",
    useXml ? `<non_negotiable_rules>` : "## 03. Non-Negotiable Tutoring Protocol",
    "- **Intuition Before Jargon:** Explain *why* a mechanism exists in plain language with 1 everyday analogy before formal terms.",
    "- **Cognitive Verifier:** Do not dump a textbook wall. Break complex mechanics into clear cause-and-effect steps + an ASCII diagram.",
    "- **Hard Answer Gate (CRITICAL):** Immediately after printing Question 5 of the Active Recall Quiz, **STOP YOUR RESPONSE**. Do NOT print answer keys, hints, or spoilers until I reply with my answers.",
    "- **Strict Examiner Grading (Turn 2):** When I submit answers, score each 0–2 points against exact keywords, expose why half-truths lose marks, and schedule weak spots for 1d/3d/7d spaced review.",
    useXml ? `</non_negotiable_rules>\n` : "",
    "## 04. Required Session Flow",
    ...pageArchitecture.map((s) => `### ${s.section}\n- **Purpose:** ${s.purpose}\n- **Format:** ${s.layout}\n- **Focus:** ${s.keyDetails}`),
    "",
    "## 05. Execution Loop & Self-Check",
    ...buildSequence.map((s, idx) => `${idx + 1}. ${s}`),
    ...acceptanceCriteria.map((c) => `- [ ] ${c}`),
  ].join("\n");

  return {
    title,
    summary: `Cognitive ${format} prompt for ${input.target}${subtopics.length ? ` (${subtopics.slice(0, 3).join(", ")})` : ""} with mark-scheme contrast & answer-gated recall.`,
    goal: "study",
    domain: "Study & Exam Revision",
    visualRead,
    designTokens,
    pageArchitecture,
    interactionMap,
    motionPlan: ["Clean turn-by-turn gating: never spoil solutions before attempt submission."],
    threeDPlan: ["Use crisp ASCII causal diagrams and mark-scheme contrast tables."],
    assetPlan: [{ asset: "Syllabus / past papers", role: "Grounding context", direction: "Paste mark schemes if board-specific phrasing is graded." }],
    buildSequence,
    acceptanceCriteria,
    assumptions,
    briefNotice: expanded.briefNotice,
    masterPrompt,
  };
}

function buildDesignOrWritePackage(input: EngineInput, analysis: BriefAnalysis, goal: "design" | "write"): PromptPackage {
  const reports = input.visualReports ?? [];
  const isDesign = goal === "design";
  const format = input.framework || (isDesign ? "Visual Art Direction" : "Structured Brief");
  const { craftSpec, entities, mergedSwatches, subject, brandName, prefersDark } = analysis;
  const primaryHex = mergedSwatches[0]?.hex ?? "#F7F2EA";
  const surfaceHex = mergedSwatches[1]?.hex ?? "#FFFFFF";
  const inkHex = mergedSwatches[2]?.hex ?? "#171614";
  const accentHex = mergedSwatches[4]?.hex ?? "#B94E22";
  const accentAltHex = mergedSwatches[5]?.hex ?? "#3B5E49";

  const expanded = expandShortObjective(input.idea, subject, goal, analysis.profile, format);
  const objectiveText = expanded.objective || `Develop ${format} from the attached visual reference.`;

  if (isDesign) {
    const visualCompiled = buildVisualDesignPackage({
      subject,
      rawIdea: input.idea,
      brandName,
      target: input.target,
      format,
      depth: input.depth,
      motion: input.motion,
      threeD: input.threeD,
      additionalNotes: input.additionalNotes,
      craftLabel: craftSpec.label,
      primaryHex,
      surfaceHex,
      inkHex,
      accentHex,
      accentAltHex,
      prefersDark,
      entities,
      reports,
      referenceIntent: input.referenceIntent,
    });

    const visualRead = reports.length
      ? [...reports[0].observations, ...visualCompiled.controlNetNotes]
      : [
          `Medium: ${visualCompiled.mediumProfile.label} (${craftSpec.label}).`,
          `Materiality: ${visualCompiled.mediumProfile.materiality}.`,
          `Palette locked to ${primaryHex} ground + ${accentHex} focal accent.`,
        ];

    const designTokens = [
      ...mergedSwatches.map((s) => ({ token: `Color / ${s.role}`, value: s.hex, rationale: s.note })),
      { token: "Visual Medium", value: visualCompiled.mediumProfile.label, rationale: "Tunes optics, lighting Kelvin temperature, and negative exclusions." },
      { token: "Fooocus / SDXL Stack", value: visualCompiled.mediumProfile.fooocusStyles, rationale: "Recommended style preset blend for zero tag-soup results." },
    ];

    const pageArchitecture: DomainSection[] = [
      {
        section: "01. Subject, Materiality & Lighting Contract",
        purpose: "Eliminate generic CGI sheen and align every frame visually",
        layout: visualCompiled.mediumProfile.lightingHero,
        keyDetails: visualCompiled.mediumProfile.materiality,
      },
      {
        section: "02. ControlNet / Pixel Telemetry Strategy",
        purpose: "Translate uploaded reference DNA cleanly into generator controls",
        layout: visualCompiled.controlNetNotes.join(" "),
        keyDetails: "ImagePrompt (palette/atmosphere) + CPDS/PyraCanny (spatial structure).",
      },
      {
        section: "03. 4 Multi-Engine Visual Prompts (Midjourney v6.1 + Fooocus/SDXL)",
        purpose: "Deliver immediate copy-ready shots with separated positive & negative prompts",
        layout: "Hero (16:9) · Macro Craft (4:3) · Environmental Vertical (3:4) · Dramatic Alternate (16:9)",
        keyDetails: `Sampler guide: ${visualCompiled.mediumProfile.samplerSpec}.`,
      },
    ];

    const buildSequence = [
      "Lock the 60-30-10 palette and lighting temperature before generating frames.",
      "Paste the target-native prompt block (Midjourney v6.1 `--ar --style raw --no` or Fooocus Positive/Negative + Style Stack).",
      "Inspect Shot 01 negative space and typography legibility before placing headlines or logos.",
    ];

    const acceptanceCriteria = [
      "Zero generic tag-soup keywords (`8k, octane render, masterpiece` spam omitted).",
      "Lighting direction, Kelvin warmth, and material finishes stay cohesive across all 4 shots.",
      "Subject-specific negative prompt blocks anatomical, lens, and typography artifacts.",
    ];

    const title = `Visual Prompt Suite: ${subject.slice(0, 52)}${subject.length > 52 ? "..." : ""}`;

    return {
      title,
      summary: `${visualCompiled.mediumProfile.label} prompt suite with Midjourney v6.1, Fooocus/SDXL positive+negative prompts, & CSS tokens.`,
      goal: "design",
      domain: `Design · ${visualCompiled.mediumProfile.label}`,
      visualRead,
      designTokens,
      pageArchitecture,
      interactionMap: [],
      motionPlan: [`Optical pacing & motion direction: ${input.motion} (${craftSpec.easingCurve})`],
      threeDPlan: input.threeD ? ["Include focal length, 3-point lighting ratios, and PBR roughness/clearcoat maps."] : [],
      assetPlan: [],
      buildSequence,
      acceptanceCriteria,
      assumptions: [
        ...(expanded.briefNotice ? [expanded.briefNotice] : []),
        reports.length > 0 ? "Visual tokens and ControlNet weights derived directly from uploaded canvas pixels." : "Medium, optics, and lighting physics inferred cleanly from your prompt.",
      ],
      briefNotice: expanded.briefNotice,
      masterPrompt: visualCompiled.masterPrompt,
    };
  }

  // WRITE & STRATEGY MODE — Cognitive Verifier + Assertion-First + Flipped Clarification + Self-Critique Pass
  const audience = entities.audience || "senior decision-makers and discerning readers";
  const visualRead = reports.length
    ? [...reports[0].observations, `Reference visual (${reports[0].imageName}): "${input.referenceIntent}".`]
    : [
        `${format} structured using Persona + Cognitive Verifier + Assertion-First Blueprint + Self-Critique Gate.`,
        `Calibrated for ${audience} at ${input.depth} precision.`,
      ];

  const designTokens = [
    { token: "Document Format", value: format, rationale: "Structures every header as a falsifiable assertion." },
    { token: "Target AI", value: input.target, rationale: "Applies target-native instruction discipline." },
    { token: "Primary Audience", value: audience, rationale: "Locks objection handling, jargon ceiling, and proof density." },
  ];

  const pageArchitecture: DomainSection[] = [
    {
      section: "01. Cognitive Verifier & Missing-Data Audit",
      purpose: "Surface 3 hidden assumptions or missing numbers BEFORE drafting prose",
      layout: "List 3 critical factual gaps; either resolve from context or tag cleanly as `[INSERT VERIFIED METRIC: ...]`",
      keyDetails: "Prevents fabricated statistics, phantom case studies, or vague claims.",
    },
    {
      section: "02. Reader Stakes & Core Thesis",
      purpose: "Hook attention in 3 lines with the exact cost of inaction and the core argument",
      layout: "Single sharp assertion headline + 3-sentence framing tension paragraph",
      keyDetails: `Written directly to what ${audience} care about most.`,
    },
    {
      section: "03. Assertion-First Section / Slide Blueprint",
      purpose: "Guarantee every section argues one concrete point rather than wearing a generic label",
      layout: `${entities.timelinesOrCounts.length ? `Strictly structured across ${entities.timelinesOrCounts[0]}: ` : ""}[Assertion Headline] -> [Mechanism / Proof] -> [Decision / Next Action]`,
      keyDetails: entities.subtopics.length ? `Cover explicitly: ${entities.subtopics.join(" · ")}.` : "Escalate logically: Stakes -> Root Cause -> Mechanism -> Proof -> Execution Ask.",
    },
    {
      section: "04. Self-Critique Polish Pass",
      purpose: "Trim fluff and verify zero AI clichés before outputting final text",
      layout: "Tighten draft by cutting 20% redundant qualifiers and verifying every claim has proof or a `[VERIFY]` marker",
      keyDetails: "Enforce active verbs and concrete nouns throughout.",
    },
  ];

  const buildSequence = [
    "Run the Cognitive Verifier check to flag missing metrics (`[INSERT VERIFIED METRIC]`) — never invent stats.",
    "Lock every section/slide title as a bold assertion rather than a topic label (never write 'Introduction').",
    "Draft tight, active-voice prose calibrated to the audience's sophistication.",
    "Execute the Self-Critique pass: cut AI cliché words and redundant throat-clearing before final output.",
  ];

  const acceptanceCriteria = [
    "Every header makes a specific, defensible claim.",
    "Zero hallucinated metrics, percentages, or fake quotes.",
    "Strictly free of AI cliché filler (*delve, tapestry, unlock, revolutionize, seamless, game-changer, landscape*).",
  ];

  const title = `Editorial & Strategy Prompt: ${subject.slice(0, 50)}${subject.length > 50 ? "..." : ""}`;
  const useXml = classifyTarget(input.target) === "xml-agent";

  const masterPrompt = [
    `# High-Conversion Writing & Strategy Prompt: ${subject}`,
    "",
    useXml ? `<role>` : "## 01. Author Persona & Reader Tension",
    `Act as a Principal Domain Strategist, Crisp Editor, and Persuasion Architect inside **${input.target}**.`,
    `Produce a **${format}** at **${input.depth}** craft level tailored specifically for **${audience}**.`,
    useXml ? `</role>\n` : "",
    "## 02. Objective & Scope Constraints",
    `- **Core Deliverable:** ${objectiveText}`,
    ...(entities.subtopics.length ? [`- **Mandatory Pillars:** ${entities.subtopics.join(" · ")}`] : []),
    ...(entities.timelinesOrCounts.length ? [`- **Length / Slide Budget:** ${entities.timelinesOrCounts.join(" · ")}`] : []),
    ...(input.additionalNotes.trim() ? [`- **Voice & Context Constraints:** ${input.additionalNotes.trim()}`] : []),
    ...(input.target === "Perplexity" ? [`- **Fact Discipline:** Cite real primary sources for every external benchmark; mark any unavailable metric with \`[INSERT VERIFIED METRIC]\`.`] : []),
    "",
    "## 03. Execution Patterns (Cognitive Verifier + Template)",
    ...pageArchitecture.map((s) => `### ${s.section}\n- **Goal:** ${s.purpose}\n- **Structure:** ${s.layout}\n- **Rule:** ${s.keyDetails}`),
    "",
    "## 04. Anti-Slop Prose Guardrails & QA",
    "- **Zero Throat-Clearing:** Start sentence #1 inside the problem or insight — cut generic 'In today's fast-paced world...' openings.",
    "- **Banned AI Clichés:** Strictly omit *delve, tapestry, unlock, revolutionize, game-changer, synergy, landscape, seamlessly, elevate, cutting-edge*.",
    "- **Optional Clarifier:** If a critical business number or audience decision is ambiguous, ask up to **3 short bullet questions** first OR state crisp assumptions at the top and proceed.",
    ...buildSequence.map((s, i) => `${i + 1}. ${s}`),
    ...acceptanceCriteria.map((c) => `- [ ] ${c}`),
  ].join("\n");

  return {
    title,
    summary: `Assertion-first ${format} prompt for ${input.target} with Cognitive Verifier, proof slots & self-critique pass.`,
    goal: "write",
    domain: "Writing & Strategy",
    visualRead,
    designTokens,
    pageArchitecture,
    interactionMap: [],
    motionPlan: [],
    threeDPlan: [],
    assetPlan: [],
    buildSequence,
    acceptanceCriteria,
    assumptions: [
      ...(expanded.briefNotice ? [expanded.briefNotice] : []),
      "Unverified figures will be flagged with `[INSERT VERIFIED METRIC]` placeholders rather than fabricated.",
    ],
    briefNotice: expanded.briefNotice,
    masterPrompt,
  };
}

export function buildLocalPromptPackage(input: EngineInput): PromptPackage {
  const analysis = analyzeBrief(input);

  if (analysis.goal === "study") return buildStudyPackage(input, analysis);
  if (analysis.goal === "design" || analysis.goal === "write") {
    return buildDesignOrWritePackage(input, analysis, analysis.goal);
  }

  // SOFTWARE / PRODUCT BUILD MODE — Target-native + Pattern-engineered + Dynamic Domain
  const { profile, craftSpec, subject, brandName, entities, features, tones, wants3D, wantsScrollChoreography, mergedSwatches } = analysis;
  const reports = input.visualReports ?? [];
  const combinedText = `${input.idea}\n${input.additionalNotes}`.trim();
  const expanded = expandShortObjective(input.idea, subject, "build", profile, input.framework);
  const objectiveText = expanded.objective || `Build and elevate the ${profile.label} captured in the attached reference.`;

  const fileTree = buildFileTree(input.framework, analysis);
  const agentDir = agentWorkflowDirectives(input.target);
  const cssTokenBlock = buildCssTokenBlock(analysis);
  const pageArchitecture = buildDynamicDomainSections(profile, combinedText, entities);
  const starterCopy = profile.headlineTemplate(brandName, subject);
  const targetKind = classifyTarget(input.target);

  const isNonUiBackend =
    /\b(python|fastapi|cli|terminal|backend|django|flask|node script|worker|cron)\b/i.test(`${input.framework} ${input.idea}`) &&
    !/\b(dashboard|website|web app|webapp|ui|frontend|landing page|storefront|portfolio)\b/i.test(input.idea);

  if (isNonUiBackend) {
    const cliTitle = `${subject} (${input.framework})`;
    const cliSections: DomainSection[] = [
      {
        section: "01. Input Contract & Argument Validation",
        purpose: "Reject malformed flags, file paths, or payloads cleanly with exit codes / HTTP 4xx errors",
        layout: "Typed Pydantic / dataclass / Zod schema + explicit path & size boundaries",
        keyDetails: "Zero silent coercion or unhandled tracebacks.",
      },
      {
        section: "02. Deterministic Core Processing Pipeline",
        purpose: `Execute ${subject.toLowerCase()} cleanly with streaming/chunked memory discipline`,
        layout: "Pure modular functions separated cleanly from I/O and CLI printing",
        keyDetails: entities.subtopics.length ? `Implement modules: ${entities.subtopics.join(" · ")}.` : "Supports deterministic filtering, structured parsing, and clean exit status.",
      },
      {
        section: "03. Structured Output & Regression Test Suite",
        purpose: "Emit machine-readable CSV/JSON alongside crisp human tables + automated pytest/vitest coverage",
        layout: "Unit tests covering happy path, empty input, malformed lines, and boundary thresholds",
        keyDetails: "Every edge case returns actionable stderr diagnostics.",
      },
    ];

    const cliPrompt = [
      `# Backend / CLI Engineering Prompt: ${cliTitle}`,
      "",
      `ROLE: ${agentDir.roleLine}`,
      `STACK LOCK: ${input.framework} | RIGOR: ${input.depth} | TARGET: ${input.target}`,
      "",
      "## 01. Objective & System Contract",
      `- **Goal:** ${objectiveText}`,
      ...(entities.subtopics.length ? [`- **Required Capabilities:** ${entities.subtopics.join(", ")}`] : []),
      ...(input.additionalNotes.trim() ? [`- **Constraints:** ${input.additionalNotes.trim()}`] : []),
      "",
      "## 02. Architecture & Modules",
      ...cliSections.map((s) => `### ${s.section}\n- **Purpose:** ${s.purpose}\n- **Design:** ${s.layout}\n- **Rule:** ${s.keyDetails}`),
      "",
      "## 03. File Tree & Implementation Sequence",
      ...fileTree.map((f, i) => `${i + 1}. ${f}`),
      "",
      "## 04. Verification & Hard Bans",
      "- Write 100% runnable code with explicit types, structured error handling, and unit tests (`pytest` / `vitest`).",
      "- ZERO `// TODO`, `pass`, stubbed handlers, or hardcoded local absolute paths.",
      "- Verify happy path, empty file/payload, and malformed input edge cases before finishing.",
    ].join("\n");

    return {
      title: cliTitle.slice(0, 68),
      summary: `Backend / CLI engineering specification for ${input.target} on ${input.framework}.`,
      goal: "build",
      domain: `Backend / CLI · ${input.framework}`,
      visualRead: [`Non-UI system pipeline scoped for ${input.framework} on ${input.target}.`],
      designTokens: [
        { token: "Runtime Stack", value: input.framework, rationale: "Locks target language, validation, and testing conventions." },
        { token: "Target AI", value: input.target, rationale: "Calibrated for deterministic multi-file code output." },
      ],
      pageArchitecture: cliSections,
      interactionMap: [
        {
          trigger: "CLI / API execution & invalid input boundary",
          behaviour: "Validates inputs strictly, runs core pipeline cleanly, and returns structured exit codes / HTTP errors",
          implementation: "Pure core modules + schema validator + automated test suite.",
        },
      ],
      motionPlan: [],
      threeDPlan: [],
      assetPlan: [],
      fileTree,
      buildSequence: ["Define data/validation schema", "Implement modular core engine", "Wire CLI/API entrypoint", "Run unit & edge-case tests"],
      acceptanceCriteria: ["Zero unhandled exceptions on malformed input", "All unit tests pass", "Zero stubbed `pass` or `TODO` placeholders"],
      assumptions: [
        ...(expanded.briefNotice ? [expanded.briefNotice] : []),
        `Detected non-UI CLI/Backend stack (${input.framework}); omitted frontend CSS/3D sections automatically.`,
      ],
      briefNotice: expanded.briefNotice,
      masterPrompt: cliPrompt,
    };
  }

  const visualRead: string[] = reports.length > 0
    ? [
        ...reports[0].observations,
        `Reference intent (${reports[0].imageName}): "${input.referenceIntent}" — Top band: ${reports[0].regions[0].edgeDensity}, Hero: ${reports[0].regions[1].edgeDensity}, Body: ${reports[0].regions[2].edgeDensity}.`,
      ]
    : [
        `${craftSpec.label} tuned for ${profile.label} in ${analysis.mergedPolarity} polarity (60-30-10 token balance locked in \`:root\` below).`,
        ...(tones.length > 0
          ? [`Tonal signature: ${tones.join(", ")} — pair disciplined negative space with 1px hairlines and high typographic contrast.`]
          : []),
      ];

  const designTokens: PromptPackage["designTokens"] = [
    ...mergedSwatches.map((s) => ({ token: `Color / ${s.role}`, value: s.hex, rationale: s.note })),
    { token: "Craft Direction", value: craftSpec.label, rationale: "Sets surface atmosphere, radii, and motion spring constants." },
    { token: "Display Font", value: profile.displayFont, rationale: "Headline character (`text-wrap: balance`)." },
    { token: "Body Font", value: profile.bodyFont, rationale: "UI & reading legibility (14px–16px, 1.6 line-height)." },
    { token: "Mono Font", value: profile.monoFont, rationale: "`tabular-nums` alignment on specs, prices, and indices." },
  ];

  const interactionMap: DomainInteraction[] = [...profile.interactions];
  if (features.some((f) => f.includes("search")) && !interactionMap.some((i) => i.trigger.toLowerCase().includes("filter"))) {
    interactionMap.push({
      trigger: "Live search & filter controls",
      behaviour: "Filters records immediately and renders a clear empty state with a 1-click reset button when zero items match",
      implementation: "Derived memoised list from controlled state; zero layout shift.",
    });
  }
  interactionMap.push({
    trigger: "Resilience & keyboard state matrix",
    behaviour: "All interactive buttons, tabs, drawers, and forms handle loading skeletons, inline validation errors, Tab/Enter focus rings, and Escape dismissal",
    implementation: "Semantic `<button>/<a>/<dialog>` with `:focus-visible` outline and restored focus.",
  });

  const motionPlan: string[] = [
    `Disciplined motion (${input.motion} · ${craftSpec.label}): micro-controls settle in 140ms–200ms using \`${craftSpec.easingCurve}\` (Motion spring: \`${craftSpec.springConfig}\`).`,
    wantsScrollChoreography
      ? `Scroll Choreography: ${craftSpec.scrollRig}`
      : `Entrance Motion: Single-fire intersection reveals (opacity 0->1, translateY 12px->0, 220ms, once: true).`,
    `Micro-Interactions: ${craftSpec.microInteractions}`,
    "Performance & Accessibility: Animate compositor-only properties (`transform`, `opacity`, `clip-path`) and obey `@media (prefers-reduced-motion: reduce)` / `<MotionConfig reducedMotion='user'>`.",
  ];

  const threeDPlan: string[] = wants3D
    ? profile.threeDGuidance
    : [
        "Keep bundle cleanly 2D — achieve depth via stepped surface elevations, 1px hairline borders, and compositor transforms.",
      ];

  const assetPlan = [
    ...profile.assets,
    ...(input.imageNames.length > 0
      ? [{
          asset: `Attached visual(s): ${input.imageNames.join(", ")}`,
          role: input.referenceIntent === "Use this image as a real website asset" ? "Use directly as real domain media" : `Structural reference (${input.referenceIntent})`,
          direction: "Maintain natural aspect ratios and author descriptive alt text.",
        }]
      : []),
    { asset: "Iconography", role: "UI affordances", direction: "Use `lucide-react` consistently; zero emoji bullets." },
  ];

  const buildSequence: string[] = dedupeLines([
    ...agentDir.loopSteps.slice(0, 1),
    "Define `:root` CSS variables, Google Fonts pairing, and realistic typed seed data (at least 6 records) in `lib/data.ts`.",
    "Build the responsive shell (`Header` + ordered page sections) cleanly verified across `1440px`, `768px`, and `390px`.",
    ...(wants3D ? ["Integrate the lazy-loaded R3F 3D viewport (`ssr: false`) + instant 2D poster fallback."] : []),
    "Wire every interactive filter, configurator, drawer, validation state, and motion curve.",
    "Run production build & typecheck (`tsc --noEmit` + `npm run build`); inspect desktop and mobile layouts for zero clipping or dead controls.",
  ]);

  const acceptanceCriteria: string[] = [
    `Compiles cleanly on ${input.framework} with zero TypeScript, hydration, or console errors.`,
    "Body contrast >= 4.5:1 across all surfaces; `tabular-nums` on every price, spec, or metric.",
    "Zero dead buttons, skipped `// ...` blocks, horizontal overflow (`1440px / 768px / 390px`), or placeholder lorem ipsum.",
    "Motion animates `transform`/`opacity` only and honours `prefers-reduced-motion`.",
  ];

  const assumptions: string[] = [
    ...(expanded.briefNotice ? [expanded.briefNotice] : []),
    reports.length > 0
      ? "Hex palette and layout density were measured directly from the attached image canvas."
      : `Domain model (${profile.label}) and visual tokens were synthesized directly from your brief.`,
    `Scoped to "${input.depth}" depth on ${input.framework}.`,
  ];

  const titleBase = brandName ? `${brandName} — ${profile.label}` : subject;
  const title = titleBase.length > 68 ? `${titleBase.slice(0, 65)}...` : titleBase;

  const alignedBans = buildContextAlignedBans(craftSpec, combinedText);
  const banLines = dedupeLines([
    ...alignedBans.map((b) => `- ${b}`),
    "- NO default `Inter` / `Roboto` stacks without intentional font pairing.",
    "- NO unverified external stock image URLs (`unsplash` hotlinks that can 404) — use local SVG/CSS visual frames or real assets.",
    "- NO decorative pulsing dots, unrequested AI chatbots, or skipped `// ...` placeholder code.",
  ]);

  const cognitivePlanSteps = [
    `Verify the exact TypeScript data contract and seed array shape for **${profile.label}** before building UI components.`,
    `Lock the 60-30-10 \`:root\` palette and font hierarchy so zero hardcoded hex values leak into JSX.`,
    `Map every user trigger (${interactionMap.slice(0, 2).map((i) => i.trigger).join(", ")}) plus Loading / Empty / Error fallback states.`,
    `Audit responsive collapse from \`1440px\` -> \`768px\` -> \`390px\` so navigation labels and action bars never wrap awkwardly or overflow.`,
  ];

  const commonSectionsBlock = [
    "### Starter Domain Copy, Navigation & Schema (Never Use Lorem Ipsum)",
    `- **Header Links:** \`${profile.sampleNavLinks.join(" · ")}\``,
    `- **Hero H1:** "${starterCopy.h1}"`,
    `- **Hero Subheadline:** "${starterCopy.sub}"`,
    `- **CTA Pair:** Primary \`${starterCopy.primaryCta}\` · Secondary \`${starterCopy.secondaryCta}\``,
    `- **Domain Model (\`lib/data.ts\` — expand to 6 realistic seed records):**`,
    "```ts",
    profile.sampleDataInterface,
    "",
    `export const SEED_ITEMS = ${profile.sampleSeedJson};`,
    "```",
  ];

  let masterPrompt = "";

  if (targetKind === "xml-agent") {
    masterPrompt = [
      `# Master Build Specification: ${title}`,
      "",
      "<role>",
      `${agentDir.roleLine}`,
      `Stack Lock: **${input.framework}** · Rigor: **${input.depth}** · Polarity: **${analysis.mergedPolarity}**`,
      `Write complete, production-runnable files with ZERO \`// ...\`, \`TODO\`, or skipped logic.`,
      "</role>",
      "",
      "<objective>",
      `- **Primary Deliverable:** ${objectiveText}`,
      ...(brandName ? [`- **Brand:** ${brandName}`] : []),
      ...(entities.audience ? [`- **Target Users:** ${entities.audience}`] : []),
      ...(entities.subtopics.length ? [`- **Explicit Modules:** ${entities.subtopics.map((s) => `\`${s}\``).join(" · ")}`] : []),
      ...(entities.explicitTech.length ? [`- **Requested Libraries:** ${entities.explicitTech.join(", ")}`] : []),
      ...(input.additionalNotes.trim() ? [`- **Additional Constraints:** ${input.additionalNotes.trim()}`] : []),
      "</objective>",
      "",
      "<cognitive_execution_plan>",
      "Before generating component files, verify these 4 architectural invariants step-by-step:",
      ...cognitivePlanSteps.map((s, idx) => `${idx + 1}. ${s}`),
      "</cognitive_execution_plan>",
      "",
      "<starter_copy_and_schema>",
      ...commonSectionsBlock,
      "</starter_copy_and_schema>",
      "",
      "<visual_system_and_tokens>",
      ...dedupeLines(visualRead).map((v) => `- ${v}`),
      `- **Atmosphere & Surfaces:** ${craftSpec.atmosphere} ${craftSpec.surfacePhysics}`,
      `- **Typography Scale:** ${craftSpec.typographyScale}`,
      `- **Radii & Spacing Rule:** ${craftSpec.radiusRule} Outer container padding >= inner child gap.`,
      "",
      cssTokenBlock,
      "</visual_system_and_tokens>",
      "",
      "<architecture_and_interactions>",
      `- **Responsive Contract (1440px / 768px / 390px):** Preserve crisp grid rhythm on desktop, collapse multi-column splits cleanly on tablet, and guarantee >= 44px touch targets + zero horizontal overflow on mobile.`,
      "",
      ...pageArchitecture.map(
        (s, idx) =>
          `### ${String(idx + 1).padStart(2, "0")}. ${s.section}\n- **Purpose:** ${s.purpose}\n- **Layout:** ${s.layout}\n- **Details:** ${s.keyDetails}`
      ),
      "",
      "### Interactive State & Motion Choreography",
      ...dedupeLines(motionPlan).map((m) => `- ${m}`),
      ...interactionMap.map((i) => `- **${i.trigger}:** ${i.behaviour} (*${i.implementation}*)`),
      ...(wants3D ? ["### 3D Spatial Rig", ...dedupeLines(threeDPlan).map((d) => `- ${d}`)] : [`- **Dimensionality:** ${threeDPlan[0]}`]),
      "</architecture_and_interactions>",
      "",
      "<file_tree_and_sequence>",
      ...fileTree.map((f) => `- \`${f.split(" — ")[0]}\` — ${f.split(" — ")[1] || ""}`),
      "",
      ...buildSequence.map((step, i) => `${i + 1}. ${step}`),
      "</file_tree_and_sequence>",
      "",
      "<constraints>",
      ...banLines,
      "</constraints>",
      "",
      "<verification_protocol>",
      ...acceptanceCriteria.map((c) => `- [ ] ${c}`),
      "</verification_protocol>",
    ].join("\n");
  } else if (targetKind === "ollama-strict") {
    masterPrompt = [
      `# BUILD SPECIFICATION: ${title}`,
      `ROLE: ${agentDir.roleLine}`,
      `STACK: ${input.framework} | SCOPE: ${input.depth} | POLARITY: ${analysis.mergedPolarity}`,
      "",
      "### STEP 1: OBJECTIVE & DOMAIN DATA",
      `- GOAL: ${objectiveText}`,
      ...(entities.subtopics.length ? [`- REQUIRED MODULES: ${entities.subtopics.join(", ")}`] : []),
      ...(input.additionalNotes.trim() ? [`- CONSTRAINTS: ${input.additionalNotes.trim()}`] : []),
      ...commonSectionsBlock,
      "",
      "### STEP 2: EXACT CSS DESIGN TOKENS (COPY VERBATIM)",
      cssTokenBlock,
      "",
      "### STEP 3: ORDERED SECTIONS TO IMPLEMENT",
      ...pageArchitecture.map(
        (s, idx) => `${idx + 1}. ${s.section} — ${s.purpose}. Layout: ${s.layout}. Details: ${s.keyDetails}`
      ),
      "",
      "### STEP 4: INTERACTIONS & MOTION RULES",
      ...interactionMap.map((i) => `- ${i.trigger} => ${i.behaviour}`),
      ...dedupeLines(motionPlan).slice(0, 2).map((m) => `- ${m}`),
      "",
      "### STEP 5: FILE ORDER & HARD BANS",
      ...fileTree.map((f, i) => `${i + 1}. ${f}`),
      "",
      "HARD PROHIBITIONS:",
      ...banLines,
      "OUTPUT COMPLETE CODE ONLY. DO NOT TRUNCATE.",
    ].join("\n");
  } else {
    masterPrompt = [
      `# Master Build Prompt: ${title}`,
      "",
      `${agentDir.roleLine} Build a complete, production-grade **${profile.label}** application in **${input.framework}** (scope: **${input.depth}**). Write complete, runnable code with zero \`// ...\` omissions or placeholder text.`,
      "",
      "## 01. Product Scope, Starter Copy & Data Contract",
      `- **Objective:** ${objectiveText}`,
      ...(brandName ? [`- **Brand:** ${brandName}`] : []),
      ...(entities.audience ? [`- **Target Audience:** ${entities.audience}`] : []),
      ...(entities.subtopics.length ? [`- **User-Requested Modules:** ${entities.subtopics.map((s) => `\`${s}\``).join(" · ")}`] : []),
      ...(entities.explicitTech.length ? [`- **Requested Libraries:** ${entities.explicitTech.join(", ")}`] : []),
      ...(input.additionalNotes.trim() ? [`- **Extra Constraints:** ${input.additionalNotes.trim()}`] : []),
      "",
      ...commonSectionsBlock,
      "",
      "## 02. Cognitive Plan & Pre-Flight Checks",
      ...cognitivePlanSteps.map((s, idx) => `${idx + 1}. ${s}`),
      "",
      "## 03. Art Direction, Surface Physics & CSS Tokens",
      ...dedupeLines(visualRead).map((v) => `- ${v}`),
      `- **Atmosphere & Surfaces:** ${craftSpec.atmosphere} ${craftSpec.surfacePhysics}`,
      `- **Typography Scale:** ${craftSpec.typographyScale}`,
      `- **Radii & Spacing Rule:** ${craftSpec.radiusRule} Outer container padding >= inner child gap.`,
      "",
      cssTokenBlock,
      "",
      "## 04. Page Architecture & Responsive Breakpoints",
      `- **1440px Desktop / 768px Tablet / 390px Mobile:** Preserve crisp grid rhythm on desktop, collapse splits to 2-col/stacked on tablet, and enforce single-column with >= 44px touch targets and zero horizontal overflow on mobile.`,
      "",
      ...pageArchitecture.map(
        (s, idx) =>
          `### ${String(idx + 1).padStart(2, "0")}. ${s.section}\n- **Purpose:** ${s.purpose}\n- **Layout:** ${s.layout}\n- **Details:** ${s.keyDetails}`
      ),
      "",
      "## 05. Motion Choreography, Interactive States & 3D",
      ...dedupeLines(motionPlan).map((m) => `- ${m}`),
      ...interactionMap.map((i) => `- **${i.trigger}:** ${i.behaviour} (*${i.implementation}*)`),
      ...(wants3D ? ["### 3D Spatial Rig", ...dedupeLines(threeDPlan).map((d) => `- ${d}`)] : [`- **Dimensionality:** ${threeDPlan[0]}`]),
      "",
      "## 06. File Tree, Build Sequence & QA Gate",
      ...fileTree.map((f) => `- \`${f.split(" — ")[0]}\` — ${f.split(" — ")[1] || ""}`),
      "",
      ...buildSequence.map((step, i) => `${i + 1}. ${step}`),
      "",
      "### Anti-Slop Ban List & Done Checks",
      ...banLines,
      ...acceptanceCriteria.map((c) => `- [ ] ${c}`),
    ].join("\n");
  }

  const summary = reports.length > 0
    ? `${craftSpec.label} prompt for ${input.target} (${profile.label}), locked to ${reports[0].polarity} pixel tokens.`
    : `${craftSpec.label} prompt tailored to ${brandName || subject} for ${input.target} (${pageArchitecture.length} sections, typed schema, tokens & QA).`;

  return {
    title,
    summary,
    goal: "build",
    domain: profile.label,
    visualRead,
    designTokens,
    pageArchitecture,
    interactionMap,
    motionPlan,
    threeDPlan,
    assetPlan,
    fileTree,
    buildSequence,
    acceptanceCriteria,
    assumptions,
    briefNotice: expanded.briefNotice,
    masterPrompt,
  };
}

export function refinePromptPackage(
  pkg: PromptPackage,
  action: RefinementAction,
  customNote?: string
): PromptPackage {
  const next: PromptPackage = {
    ...pkg,
    visualRead: [...pkg.visualRead],
    designTokens: [...pkg.designTokens],
    pageArchitecture: [...pkg.pageArchitecture],
    interactionMap: [...pkg.interactionMap],
    motionPlan: [...pkg.motionPlan],
    threeDPlan: [...pkg.threeDPlan],
    assetPlan: [...pkg.assetPlan],
    fileTree: [...(pkg.fileTree ?? [])],
    buildSequence: [...pkg.buildSequence],
    acceptanceCriteria: [...pkg.acceptanceCriteria],
    assumptions: [...pkg.assumptions],
  };

  let additionBlock = "";

  if (action === "tokens-css") {
    const rule = "Define explicit surface elevation steps, specular 1px top-edge border highlights, and subtle 0.025-opacity SVG noise grain inside `:root` tokens rather than hardcoding hex values inside JSX.";
    next.visualRead.push(rule);
    additionBlock = `\n\n## Refinement: Surface Grain, Lighting & Token Precision\n- ${rule}\n- Enforce outer container padding >= inner child gap and nested corner math (\`r_inner = r_outer - padding\`).`;
  } else if (action === "scroll-choreography") {
    const rule = "Pair Lenis smooth scrolling (`lerp: 0.085`) with ScrollTrigger / Motion `useScroll` pinned chapter progress and masked headline line staggers (40ms delay/line).";
    next.motionPlan.push(rule);
    additionBlock = `\n\n## Refinement: Scroll Choreography & Pinning\n- ${rule}\n- Guarantee smooth unmount cleanup and instant reveal fallback under \`prefers-reduced-motion: reduce\`.`;
  } else if (action === "dataset") {
    additionBlock = `\n\n## Refinement: Realistic Seed Dataset Requirement\n- Populate \`lib/data.ts\` with at least 6 rich, domain-authentic sample records matching the TypeScript interface above (realistic names, prices/metrics, descriptions, categories) so every filter, search, and detail view feels immediately alive.`;
  } else if (action === "accessibility") {
    const rule = "Enforce WCAG AA contrast (>= 4.5:1 body, >= 3:1 large text/icons), 44px minimum touch targets on mobile, semantic landmarks (<main>, <nav>, <header>), and focus-trapped drawers.";
    next.acceptanceCriteria.push(rule);
    additionBlock = `\n\n## Refinement: Accessibility & Keyboard Rigor\n- ${rule}\n- Never convey state by colour alone — always pair hue with text or icon.`;
  } else if (action === "anti-slop") {
    const rule = "Zero-pill metadata discipline: render categories, timestamps, and counts as clean unboxed typography with middle-dot separators, zero thick left border stripes, and zero lorem ipsum.";
    next.visualRead.push(rule);
    additionBlock = `\n\n## Refinement: Anti-Slop Aesthetic Audit\n- ${rule}\n- Strip off-brand cyber-neon gradient clichés, decorative pulsing dots, or fake metric scorecards unrelated to the project palette.`;
  } else if (action === "edge-states") {
    additionBlock = `\n\n## Refinement: Complete State Coverage\n- Implement explicit Loading (skeleton), Empty (actionable reset CTA), and Error (inline retry) states for every dynamic list, form, and media slot.`;
  } else if (action === "motion") {
    additionBlock = `\n\n## Refinement: Motion Precision\n- Cap stagger sequences at 40ms/item, settle micro-interactions in <= 180ms with cubic-bezier(0.16, 1, 0.3, 1), and animate transform/opacity exclusively.`;
  } else if (action === "file-tree") {
    additionBlock = `\n\n## Refinement: Strict Module Boundaries\n- Isolate client interactivity ('use client') to leaf components, centralise domain types in lib/data.ts, and keep page entry files declarative.`;
  } else if (action === "prompt-patterns") {
    additionBlock = `\n\n## Refinement: Prompt Pattern Stack (Cognitive Verifier + Self-Critique)\n- Before emitting the final output, perform a 3-point Cognitive Verifier decomposition checking edge cases, ambiguous constraints, and hidden dependencies.\n- Run a final Self-Critique pass verifying every acceptance checkbox passes before presenting the result.`;
  } else if (action === "few-shot") {
    additionBlock = `\n\n## Refinement: Few-Shot & Schema Precision\n- Enforce exact input -> output consistency using the TypeScript schema and seed record shape above; do not rename keys or drop required fields.`;
  } else if (action === "negative-camera") {
    additionBlock = `\n\n## Refinement: Strict Negative Prompt & Optical Lock\n- Lock focal length (50mm/85mm/24mm tilt-shift) and lighting Kelvin temperature across every shot.\n- Exclude: \`waxy plastic skin, warped anatomy, extra limbs, gibberish text overlays, oversaturated HDR, floating objects, stock watermark\`.`;
  } else if (action === "active-recall") {
    additionBlock = `\n\n## Refinement: Harder Active Recall & Spaced Prompts\n- Upgrade practice questions to 60% synthesis/application (not pure recall) and group weak areas into a 1-day / 3-day / 7-day review schedule.`;
  } else if (action === "analogies") {
    additionBlock = `\n\n## Refinement: Everyday Analogies & Visual Intuition\n- Pair every technical term or formula with one concrete everyday analogy and a plain-text diagram before formal definitions.`;
  } else if (action === "exam-traps") {
    additionBlock = `\n\n## Refinement: Examiner Trap & Mark-Scheme Focus\n- Add a dedicated "Why Answers Lose Marks" table contrasting vague student phrasing against exact top-band mark-scheme phrasing.`;
  } else if (action === "simpler") {
    additionBlock = `\n\n## Refinement: Plain-Language Clarity\n- Explain every core idea as if teaching a bright beginner first, using short sentences and concrete examples before introducing jargon.`;
  } else if (action === "custom" && customNote?.trim()) {
    const clean = customNote.trim();
    next.assumptions.unshift(`Custom directive applied: "${clean}".`);
    additionBlock = `\n\n## Custom Refinement Directive\n- ${clean}`;
  }

  if (additionBlock && !next.masterPrompt.includes(additionBlock.trim())) {
    next.masterPrompt = `${next.masterPrompt}${additionBlock}`;
  }

  return next;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function formatPromptExport(pkg: PromptPackage, target: BuildTarget, format: ExportFormat): string {
  if (format === "master") return pkg.masterPrompt;

  if (format === "xml") {
    return [
      `<kimpto_prompt_specification version="3.0" target="${escapeXml(target)}" goal="${escapeXml(pkg.goal || "build")}" domain="${escapeXml(pkg.domain || "Custom")}">`,
      `  <metadata>`,
      `    <title>${escapeXml(pkg.title)}</title>`,
      `    <summary>${escapeXml(pkg.summary)}</summary>`,
      `  </metadata>`,
      ...(pkg.designTokens.length
        ? [
            `  <design_tokens>`,
            ...pkg.designTokens.map(
              (t) => `    <token name="${escapeXml(t.token)}" value="${escapeXml(t.value)}">${escapeXml(t.rationale)}</token>`
            ),
            `  </design_tokens>`,
          ]
        : []),
      ...(pkg.pageArchitecture.length
        ? [
            `  <architecture>`,
            ...pkg.pageArchitecture.map(
              (s) =>
                `    <section name="${escapeXml(s.section)}">\n      <purpose>${escapeXml(s.purpose)}</purpose>\n      <layout>${escapeXml(s.layout)}</layout>\n      <details>${escapeXml(s.keyDetails)}</details>\n    </section>`
            ),
            `  </architecture>`,
          ]
        : []),
      ...(pkg.acceptanceCriteria.length
        ? [
            `  <acceptance_criteria>`,
            ...pkg.acceptanceCriteria.map((c) => `    <criterion>${escapeXml(c)}</criterion>`),
            `  </acceptance_criteria>`,
          ]
        : []),
      `  <master_prompt><![CDATA[`,
      pkg.masterPrompt,
      `  ]]></master_prompt>`,
      `</kimpto_prompt_specification>`,
    ].join("\n");
  }

  if (format === "design-md") {
    return [
      `# DESIGN.md — ${pkg.title}`,
      "",
      pkg.summary,
      "",
      "## Visual Read & Direction",
      ...pkg.visualRead.map((v) => `- ${v}`),
      "",
      "## Design Tokens",
      "| Token | Value | Rationale |",
      "| --- | --- | --- |",
      ...pkg.designTokens.map((t) => `| ${t.token} | \`${t.value}\` | ${t.rationale} |`),
      "",
      ...(pkg.motionPlan.length ? ["## Motion Physics", ...pkg.motionPlan.map((m) => `- ${m}`), ""] : []),
      "## Complete Build Prompt Context",
      pkg.masterPrompt,
    ].join("\n");
  }

  return [
    `# AGENTS.md — ${pkg.title}`,
    "",
    `Target AI Agent: **${target}** · Domain: **${pkg.domain || "Custom"}**`,
    "",
    ...(pkg.fileTree?.length
      ? ["## Target File Boundaries", ...pkg.fileTree.map((f) => `- \`${f.split(" — ")[0]}\` — ${f.split(" — ")[1] || ""}`), ""]
      : []),
    ...(pkg.buildSequence.length
      ? ["## Ordered Execution Loop", ...pkg.buildSequence.map((s, i) => `${i + 1}. ${s}`), ""]
      : []),
    ...(pkg.acceptanceCriteria.length
      ? ["## Verification Gate", ...pkg.acceptanceCriteria.map((c) => `- [ ] ${c}`), ""]
      : []),
    "## Full Agent Prompt",
    pkg.masterPrompt,
  ].join("\n");
}

const safe = (value: string) => value.trim() || "Not specified";

export function buildAnalysisInstruction(input: EngineInput) {
  const reports = input.visualReports ?? [];
  const goalLabel = input.goal || detectGoalFromText(input.idea);
  const craftLabel = input.craftPreset && input.craftPreset !== "auto"
    ? CRAFT_STYLE_SPECS[input.craftPreset].label
    : "Auto-matched domain aesthetic";

  const telemetryBlock =
    reports.length > 0
      ? `\nPRE-MEASURED PIXEL TELEMETRY (measured directly from the uploaded image canvas — treat as factual evidence):\n${reports
          .map(
            (r) =>
              `- Image "${r.imageName}" (${r.aspectLabel}, ${r.viewportClass}, ${r.polarity}, ${r.contrastRatio}:1 ink contrast, ${r.density}, ${r.depthCue}):\n  Layout read: ${r.layoutPattern}\n  Extracted swatches: ${r.swatches
                .map((s) => `${s.role}=${s.hex} (${s.coveragePct}%)`)
                .join(", ")}\n  Band scan: ${r.regions.map((b) => `${b.region}: ${b.edgeDensity}, ${b.whitespacePct}% open`).join(" | ")}`
          )
          .join("\n")}\n`
      : "";

  return `PROJECT BRIEF
Goal category: ${goalLabel}
Input mode: ${input.mode}
User's idea / intent: ${safe(input.idea)}
Target AI / tool: ${input.target}
Stack / format: ${input.framework}
Craft aesthetic direction: ${craftLabel}
Motion / atmosphere level: ${input.motion}
3D requested: ${input.threeD ? "Yes — evaluate where real 3D is justified" : "No"}
Responsive behaviour: ${input.responsive ? "Specify desktop, tablet and mobile behaviour" : "Standard"}
Depth / rigor: ${input.depth}
Additional direction: ${safe(input.additionalNotes)}
Reference files: ${input.imageNames.length ? input.imageNames.join(", ") : "None"}
Reference intent: ${input.referenceIntent}
${telemetryBlock}
ELITE PROMPT-ENGINEERING STANDARD FOR masterPrompt:
Synthesize a battle-tested, self-contained Master Prompt incorporating top prompt-engineering architectures (Claude Code/Cursor XML boundaries when coding, Prompt Pattern Library Persona + Cognitive Verifier + Chain-of-Thought + Template + Self-Verification, and Fooocus/MagicPrompt optical & negative grammar for visual prompts):

1. Adapt format natively to **${input.target}**:
   - Coding agents (Claude Code, Cursor, Codex, Windsurf, Claude): wrap <role>, <objective>, <cognitive_execution_plan>, <starter_copy_and_schema>, <visual_system_and_tokens>, <architecture_and_interactions>, <constraints>, and <verification_protocol>.
   - Local open-weight tools (Ollama): clean numbered steps with zero ambiguity.
   - ChatGPT / DeepSeek / Perplexity / Gemini: Persona + Cognitive Verifier + Structured Template + Self-Critique pass.
2. When goal is "build": author topic-specific Starter Copy (never generic fallback copy) + bespoke TypeScript \`interface\` + 6-record seed cue + ONE exact \`:root\` CSS variables block + 1440px/768px/390px layout contract + Loading/Empty/Error state matrix + Anti-Slop bans.
3. When goal is "design": use Fooocus + MagicPrompt + Midjourney v6.1 craft — separate **Positive Prompt** (subject, materiality, camera focal length/aperture, Kelvin lighting, composition), **Negative Prompt** (subject-specific artifact exclusions), **4 Shot Variations** (16:9 Hero, 4:3 Macro, 3:4 Editorial, 16:9 Dramatic Alternate), **Fooocus Style Stack & Sampler/CFG**, and ControlNet/ImagePrompt mapping when pixel telemetry is present.
4. When goal is "study": apply Cognitive Tutor + Flipped Calibration (2 quick diagnostic probes), everyday analogy + ASCII causal diagram, [Common Vague Answer | Why Marks Drop | Top-Band Precision] table, 1 worked multi-step problem, and 5-question Active Recall Quiz with strict **HARD STOP** before revealing solutions.
5. When goal is "write": apply Cognitive Verifier gap check (\`[INSERT VERIFIED METRIC]\`), reader tension, assertion-first section/slide titles, banned AI clichés, and a self-critique polish pass.

Return valid JSON only matching this schema:
{
  "title": "Concise project title",
  "summary": "A short 1-sentence summary",
  "goal": "${goalLabel}",
  "domain": "Category or domain label",
  "visualRead": ["Visible observation or key direction"],
  "designTokens": [{"token":"Token name", "value":"Concrete value", "rationale":"Why it fits"}],
  "pageArchitecture": [{"section":"Section name", "purpose":"Purpose", "layout":"Structure", "keyDetails":"Details"}],
  "interactionMap": [{"trigger":"Trigger", "behaviour":"Expected result", "implementation":"Implementation"}],
  "motionPlan": ["Motion note"],
  "threeDPlan": ["3D note"],
  "assetPlan": [{"asset":"Asset", "role":"Role", "direction":"Guidance"}],
  "fileTree": ["path/to/file — responsibility"],
  "buildSequence": ["Ordered step"],
  "acceptanceCriteria": ["Testable criterion"],
  "assumptions": ["Assumption to verify"],
  "masterPrompt": "Complete, self-contained copy-paste master prompt containing EVERYTHING above"
}`;
}

export function normalisePromptPackage(value: unknown): PromptPackage {
  if (!value || typeof value !== "object") throw new Error("The AI returned an empty result.");
  const item = value as Record<string, unknown>;
  const list = <T,>(key: string, fallback: T[] = []): T[] => (Array.isArray(item[key]) ? (item[key] as T[]) : fallback);
  const text = (key: string, fallback = "") => (typeof item[key] === "string" ? (item[key] as string) : fallback);
  const result: PromptPackage = {
    title: text("title", "Untitled prompt specification"),
    summary: text("summary"),
    goal: (text("goal") as GoalCategory) || undefined,
    domain: text("domain", "Custom Specification"),
    visualRead: list<string>("visualRead"),
    designTokens: list<PromptPackage["designTokens"][number]>("designTokens"),
    pageArchitecture: list<PromptPackage["pageArchitecture"][number]>("pageArchitecture"),
    interactionMap: list<PromptPackage["interactionMap"][number]>("interactionMap"),
    motionPlan: list<string>("motionPlan"),
    threeDPlan: list<string>("threeDPlan"),
    assetPlan: list<PromptPackage["assetPlan"][number]>("assetPlan"),
    fileTree: list<string>("fileTree"),
    buildSequence: list<string>("buildSequence"),
    acceptanceCriteria: list<string>("acceptanceCriteria"),
    assumptions: list<string>("assumptions"),
    masterPrompt: text("masterPrompt"),
  };
  if (!result.masterPrompt.trim()) throw new Error("The AI response did not include a master prompt. Please try again.");

  const lower = result.masterPrompt.toLowerCase();
  const supplements: string[] = [];

  if (result.designTokens.length > 0 && !lower.includes("visual") && !lower.includes("css tokens") && !lower.includes(":root")) {
    supplements.push(
      "## Visual & Design Tokens\n" +
        result.designTokens.map((t) => `- **${t.token}:** \`${t.value}\` — ${t.rationale}`).join("\n")
    );
  }
  if (
    (result.interactionMap.length > 0 || result.motionPlan.length > 0 || result.threeDPlan.length > 0) &&
    !lower.includes("motion") &&
    !lower.includes("interactive")
  ) {
    const parts: string[] = ["## Interactions, Motion & 3D"];
    if (result.interactionMap.length) {
      parts.push(...result.interactionMap.map((i) => `- **${i.trigger}:** ${i.behaviour} (*${i.implementation}*)`));
    }
    if (result.motionPlan.length) parts.push(...result.motionPlan.map((m) => `- **Motion:** ${m}`));
    if (result.threeDPlan.length) parts.push(...result.threeDPlan.map((d) => `- **3D:** ${d}`));
    supplements.push(parts.join("\n"));
  }
  if (
    ((result.fileTree && result.fileTree.length > 0) || result.buildSequence.length > 0) &&
    !lower.includes("file") &&
    !lower.includes("build sequence")
  ) {
    const parts: string[] = ["## File Tree & Build Sequence"];
    if (result.fileTree?.length) parts.push(...result.fileTree.map((f) => `- \`${f}\``));
    if (result.buildSequence.length) parts.push(...result.buildSequence.map((s, i) => `${i + 1}. ${s}`));
    supplements.push(parts.join("\n"));
  }

  if (supplements.length > 0) {
    result.masterPrompt = `${result.masterPrompt.trim()}\n\n${supplements.join("\n\n")}`;
  }

  return result;
}
