import type { FreeAiToolId, StudioSettings } from "./types";

export const SETTINGS_STORAGE_KEY = "kimpto_studio_settings_v2";

export const DEFAULT_SETTINGS: StudioSettings = {
  theme: "light",
  enginePreference: "local",
  geminiModel: "gemini-4-hydrogen",
  freeAiTool: "local-compiler",
  localOllamaModel: "qwen2.5-coder:14b",
  localEndpoint: "http://localhost:11434",
  defaultGoal: "build",
  defaultExportFormat: "master",
  autoFallback: true,
  autoSaveHistory: true,
  defaultThreeD: true,
  displayFont: "bricolage",
  bodyFont: "jakarta",
  monoFont: "jetbrains",
  baseFontSize: 14,
  promptFontSize: 13,
  promptLineHeight: 1.72,
  radiusStyle: "balanced",
};

export const GEMINI_MODELS = [
  {
    id: "gemini-4-hydrogen",
    label: "Gemini 4 Hydrogen",
    note: "Recommended balanced multimodal prompt architect",
  },
  {
    id: "gemini-2.5-flash",
    label: "Gemini 2.5 Flash",
    note: "Fastest latency for rapid ideation and visual analysis",
  },
  {
    id: "gemini-2.5-pro",
    label: "Gemini 2.5 Pro",
    note: "Deepest architectural reasoning for complex specs",
  },
] as const;

export const FREE_AI_TOOLS: Array<{
  id: FreeAiToolId;
  name: string;
  targetName:
    | "Universal"
    | "Gemini"
    | "ChatGPT"
    | "Claude"
    | "DeepSeek"
    | "Perplexity"
    | "Ollama (Local Free)";
  badge: string;
  bestFor: string;
  description: string;
  launchUrl?: string;
}> = [
  {
    id: "local-compiler",
    name: "KIMPTO Built-in Engine",
    targetName: "Universal",
    badge: "100% Free · Offline · Instant",
    bestFor: "All prompt types & canvas pixel vision",
    description:
      "Runs zero-cost directly in your browser using pixel telemetry, domain heuristics, and complete spec generation with zero external key required.",
  },
  {
    id: "gemini-web",
    name: "Google Gemini / AI Studio",
    targetName: "Gemini",
    badge: "Free Tier · Multimodal",
    bestFor: "Coding, visual reasoning & long-context study",
    description:
      "Optimizes output structure for Google Gemini & AI Studio workflows with clear markdown hierarchy and multimodal image prompts.",
    launchUrl: "https://aistudio.google.com/",
  },
  {
    id: "deepseek",
    name: "DeepSeek Web",
    targetName: "DeepSeek",
    badge: "Free Tier · Strong Code & Math",
    bestFor: "Algorithms, STEM problem solving & step-by-step builds",
    description:
      "Formats logical constraints and verification sequences cleanly for DeepSeek's reasoning workflow.",
    launchUrl: "https://chat.deepseek.com/",
  },
  {
    id: "claude-free",
    name: "Claude Free",
    targetName: "Claude",
    badge: "Free Tier · Clean Writing & UI",
    bestFor: "Frontend architecture, essays & study coaching",
    description:
      "Tailors XML-clean sections and calm editorial guardrails suited to Claude's instruction following.",
    launchUrl: "https://claude.ai/",
  },
  {
    id: "chatgpt-free",
    name: "ChatGPT Free",
    targetName: "ChatGPT",
    badge: "Free Tier · General & Study",
    bestFor: "Interactive tutoring, brainstorming & pitch decks",
    description:
      "Shapes role directives and structured deliverables for fast, reliable execution in ChatGPT.",
    launchUrl: "https://chatgpt.com/",
  },
  {
    id: "perplexity",
    name: "Perplexity Free",
    targetName: "Perplexity",
    badge: "Free Tier · Live Web Citations",
    bestFor: "Fact-checked study guides & literature research",
    description:
      "Adds strict citation hygiene and source-verification rules to minimize hallucinations.",
    launchUrl: "https://www.perplexity.ai/",
  },
  {
    id: "ollama",
    name: "Ollama / Local Open Weights",
    targetName: "Ollama (Local Free)",
    badge: "100% Free · Private Local Machine",
    bestFor: "Qwen, Llama, Gemma running on your own hardware",
    description:
      "Optimizes Master Prompts for smaller/medium open-weight local models (tight rules, zero ambiguity, explicit checklists).",
    launchUrl: "https://ollama.com/",
  },
];

export const DISPLAY_FONT_STACKS: Record<StudioSettings["displayFont"], string> = {
  bricolage: "'Bricolage Grotesque', 'Plus Jakarta Sans', system-ui, sans-serif",
  baloo: "'Baloo 2', 'Plus Jakarta Sans', system-ui, sans-serif",
  outfit: "'Outfit', 'Plus Jakarta Sans', system-ui, sans-serif",
  fraunces: "'Fraunces', Georgia, serif",
};

export const BODY_FONT_STACKS: Record<StudioSettings["bodyFont"], string> = {
  jakarta: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
  "dm-sans": "'DM Sans', system-ui, -apple-system, sans-serif",
  manrope: "'Manrope', system-ui, -apple-system, sans-serif",
};

export const MONO_FONT_STACKS: Record<StudioSettings["monoFont"], string> = {
  jetbrains: "'JetBrains Mono', ui-monospace, SFMono-Regular, monospace",
  "ibm-plex": "'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace",
  "fira-code": "'Fira Code', ui-monospace, SFMono-Regular, monospace",
};

const RADIUS_VALUES: Record<StudioSettings["radiusStyle"], { card: string; control: string }> = {
  sharp: { card: "8px", control: "6px" },
  balanced: { card: "16px", control: "10px" },
  sculptural: { card: "24px", control: "14px" },
};

const VALID_THEMES = new Set(["light", "dark"]);
const VALID_ENGINES = new Set(["local", "gemini"]);
const VALID_GOALS = new Set(["build", "study", "design", "write"]);
const VALID_EXPORTS = new Set(["master", "xml", "design-md", "agents-md"]);
const VALID_FREE_TOOLS = new Set(FREE_AI_TOOLS.map((t) => t.id));

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
}

function sanitizeHttpUrl(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString().replace(/\/$/, "");
    }
  } catch {
    // fallback below
  }
  return fallback;
}

export function loadStudioSettings(): StudioSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<StudioSettings> | null;
    if (!parsed || typeof parsed !== "object") return DEFAULT_SETTINGS;

    return {
      theme: VALID_THEMES.has(parsed.theme as string) ? (parsed.theme as StudioSettings["theme"]) : DEFAULT_SETTINGS.theme,
      enginePreference: VALID_ENGINES.has(parsed.enginePreference as string)
        ? (parsed.enginePreference as StudioSettings["enginePreference"])
        : DEFAULT_SETTINGS.enginePreference,
      geminiModel:
        typeof parsed.geminiModel === "string" && parsed.geminiModel.trim().length > 0 && parsed.geminiModel.length <= 80
          ? parsed.geminiModel.trim()
          : DEFAULT_SETTINGS.geminiModel,
      freeAiTool: VALID_FREE_TOOLS.has(parsed.freeAiTool as StudioSettings["freeAiTool"])
        ? (parsed.freeAiTool as StudioSettings["freeAiTool"])
        : DEFAULT_SETTINGS.freeAiTool,
      localOllamaModel:
        typeof parsed.localOllamaModel === "string" && parsed.localOllamaModel.length <= 80
          ? parsed.localOllamaModel.trim() || DEFAULT_SETTINGS.localOllamaModel
          : DEFAULT_SETTINGS.localOllamaModel,
      localEndpoint: sanitizeHttpUrl(parsed.localEndpoint, DEFAULT_SETTINGS.localEndpoint),
      defaultGoal: VALID_GOALS.has(parsed.defaultGoal as string)
        ? (parsed.defaultGoal as StudioSettings["defaultGoal"])
        : DEFAULT_SETTINGS.defaultGoal,
      defaultExportFormat: VALID_EXPORTS.has(parsed.defaultExportFormat as string)
        ? (parsed.defaultExportFormat as StudioSettings["defaultExportFormat"])
        : DEFAULT_SETTINGS.defaultExportFormat,
      autoFallback: typeof parsed.autoFallback === "boolean" ? parsed.autoFallback : DEFAULT_SETTINGS.autoFallback,
      autoSaveHistory: typeof parsed.autoSaveHistory === "boolean" ? parsed.autoSaveHistory : DEFAULT_SETTINGS.autoSaveHistory,
      defaultThreeD: typeof parsed.defaultThreeD === "boolean" ? parsed.defaultThreeD : DEFAULT_SETTINGS.defaultThreeD,
      displayFont:
        parsed.displayFont && parsed.displayFont in DISPLAY_FONT_STACKS
          ? parsed.displayFont
          : DEFAULT_SETTINGS.displayFont,
      bodyFont:
        parsed.bodyFont && parsed.bodyFont in BODY_FONT_STACKS
          ? parsed.bodyFont
          : DEFAULT_SETTINGS.bodyFont,
      monoFont:
        parsed.monoFont && parsed.monoFont in MONO_FONT_STACKS
          ? parsed.monoFont
          : DEFAULT_SETTINGS.monoFont,
      baseFontSize: clampNumber(parsed.baseFontSize, 12, 18, DEFAULT_SETTINGS.baseFontSize),
      promptFontSize: clampNumber(parsed.promptFontSize, 11, 18, DEFAULT_SETTINGS.promptFontSize),
      promptLineHeight: clampNumber(parsed.promptLineHeight, 1.35, 2.2, DEFAULT_SETTINGS.promptLineHeight),
      radiusStyle:
        parsed.radiusStyle && parsed.radiusStyle in RADIUS_VALUES
          ? parsed.radiusStyle
          : DEFAULT_SETTINGS.radiusStyle,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function applyStudioSettingsToDom(settings: StudioSettings) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (settings.theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }

  root.style.setProperty("--font-display", DISPLAY_FONT_STACKS[settings.displayFont] ?? DISPLAY_FONT_STACKS.bricolage);
  root.style.setProperty("--font-body", BODY_FONT_STACKS[settings.bodyFont] ?? BODY_FONT_STACKS.jakarta);
  root.style.setProperty("--font-mono", MONO_FONT_STACKS[settings.monoFont] ?? MONO_FONT_STACKS.jetbrains);
  root.style.setProperty("--base-font-size", `${clampNumber(settings.baseFontSize, 12, 18, 14)}px`);
  root.style.setProperty("--prompt-font-size", `${clampNumber(settings.promptFontSize, 11, 18, 13)}px`);
  root.style.setProperty("--prompt-line-height", `${clampNumber(settings.promptLineHeight, 1.35, 2.2, 1.72)}`);

  const radii = RADIUS_VALUES[settings.radiusStyle] ?? RADIUS_VALUES.balanced;
  root.style.setProperty("--radius", radii.card);
  root.style.setProperty("--radius-control", radii.control);
}
