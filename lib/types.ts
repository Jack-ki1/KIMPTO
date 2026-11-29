export type InputMode = "idea" | "image" | "combined";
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
  | "Universal";

export type ReferenceImagePayload = {
  name: string;
  mimeType: string;
  base64: string;
};

export type PromptPackage = {
  title: string;
  summary: string;
  visualRead: string[];
  designTokens: { token: string; value: string; rationale: string }[];
  pageArchitecture: { section: string; purpose: string; layout: string; keyDetails: string }[];
  interactionMap: { trigger: string; behaviour: string; implementation: string }[];
  motionPlan: string[];
  threeDPlan: string[];
  assetPlan: { asset: string; role: string; direction: string }[];
  buildSequence: string[];
  acceptanceCriteria: string[];
  assumptions: string[];
  masterPrompt: string;
};

export type HistoryEntry = {
  id: string;
  title: string;
  mode: InputMode;
  target: BuildTarget;
  createdAt: number;
  result: PromptPackage;
};
