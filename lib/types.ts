export type InputMode = "idea" | "image" | "combined";

export type GoalCategory = "build" | "study" | "design" | "write";

export type BuildTarget =
  | "Claude Code"
  | "Cursor"
  | "Lovable"
  | "Bolt"
  | "v0"
  | "Replit Agent"
  | "Windsurf"
  | "OpenAI Codex"
  | "Google AI Studio"
  | "ChatGPT"
  | "Claude"
  | "Gemini"
  | "DeepSeek"
  | "Perplexity"
  | "HuggingChat"
  | "Ollama (Local Free)"
  | "Midjourney / Image AI"
  | "Figma / Design AI"
  | "Claude / Gemini"
  | "Universal";

export type ExtractedSwatch = {
  hex: string;
  role: "Canvas" | "Surface" | "Ink" | "Muted Ink" | "Primary Accent" | "Secondary Accent";
  coveragePct: number;
  luminance: number;
  saturation: number;
};

export type VisualRegionSummary = {
  region: "Top Navigation" | "Hero / Upper Band" | "Primary Content" | "Lower / Footer";
  edgeDensity: "Sparse" | "Balanced" | "Dense";
  dominantHex: string;
  whitespacePct: number;
};

export type VisualAnalysisReport = {
  imageName: string;
  width: number;
  height: number;
  aspectLabel: string;
  viewportClass: "Desktop Widescreen" | "Desktop Standard" | "Tablet / Square" | "Mobile Portrait";
  polarity: "Dark UI" | "Light UI" | "High-Contrast Editorial" | "Warm Neutral";
  contrastRatio: number;
  density: "Minimal / Airy" | "Balanced Editorial" | "High-Density Workspace";
  layoutPattern: string;
  depthCue: "Flat / Crisp" | "Subtle Elevation" | "Atmospheric / 3D Lighting";
  swatches: ExtractedSwatch[];
  regions: VisualRegionSummary[];
  observations: string[];
};

export type ReferenceImagePayload = {
  name: string;
  mimeType: string;
  base64: string;
  analysis?: VisualAnalysisReport;
};

export type PromptPackage = {
  title: string;
  summary: string;
  goal?: GoalCategory;
  domain?: string;
  visualRead: string[];
  designTokens: { token: string; value: string; rationale: string }[];
  pageArchitecture: { section: string; purpose: string; layout: string; keyDetails: string }[];
  interactionMap: { trigger: string; behaviour: string; implementation: string }[];
  motionPlan: string[];
  threeDPlan: string[];
  assetPlan: { asset: string; role: string; direction: string }[];
  fileTree?: string[];
  buildSequence: string[];
  acceptanceCriteria: string[];
  assumptions: string[];
  briefNotice?: string;
  masterPrompt: string;
};

export type HistoryEntry = {
  id: string;
  title: string;
  goal?: GoalCategory;
  mode: InputMode;
  target: BuildTarget;
  createdAt: number;
  engine?: "Local compiler" | "Gemini multimodal";
  result: PromptPackage;
};

export type CraftPreset =
  | "auto"
  | "editorial"
  | "spatial-dark"
  | "precision-saas"
  | "swiss-grid"
  | "tactile-craft";

export type RefinementAction =
  | "accessibility"
  | "anti-slop"
  | "edge-states"
  | "motion"
  | "tokens-css"
  | "scroll-choreography"
  | "dataset"
  | "file-tree"
  | "prompt-patterns"
  | "few-shot"
  | "negative-camera"
  | "active-recall"
  | "analogies"
  | "exam-traps"
  | "simpler"
  | "custom";

export type ExportFormat = "master" | "xml" | "design-md" | "agents-md";

export type PromptTemplate = {
  id: string;
  goal: GoalCategory;
  categoryLabel: string;
  audience: string;
  title: string;
  description: string;
  target: BuildTarget;
  framework: string;
  depth: string;
  motion: string;
  threeD: boolean;
  deliverables: string[];
  rules: string[];
  idea: string;
};

export type FreeAiToolId =
  | "local-compiler"
  | "gemini-web"
  | "chatgpt-free"
  | "claude-free"
  | "deepseek"
  | "perplexity"
  | "ollama";

export type StudioSettings = {
  theme: "light" | "dark";
  enginePreference: "local" | "gemini";
  geminiModel: string;
  freeAiTool: FreeAiToolId;
  localOllamaModel: string;
  localEndpoint: string;
  defaultGoal: GoalCategory;
  defaultExportFormat: ExportFormat;
  autoFallback: boolean;
  autoSaveHistory: boolean;
  defaultThreeD: boolean;
  displayFont: "baloo" | "bricolage" | "outfit" | "fraunces";
  bodyFont: "jakarta" | "dm-sans" | "manrope";
  monoFont: "jetbrains" | "ibm-plex" | "fira-code";
  baseFontSize: number;
  promptFontSize: number;
  promptLineHeight: number;
  radiusStyle: "sharp" | "balanced" | "sculptural";
};
