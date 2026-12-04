"use client";

import { ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Cpu,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  Moon,
  Plus,
  RotateCcw,
  Search,
  Sun,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import HomeView from "@/components/HomeView";
import OutputWorkbench, { type PipelineStage } from "@/components/OutputWorkbench";
import SettingsView from "@/components/SettingsView";
import TemplatesView from "@/components/TemplatesView";
import { analyzeImageCanvas } from "@/lib/image-analyzer";
import {
  analyzeBrief,
  buildLocalPromptPackage,
  refinePromptPackage,
} from "@/lib/prompt-engine";
import {
  DEFAULT_SETTINGS,
  FREE_AI_TOOLS,
  SETTINGS_STORAGE_KEY,
  applyStudioSettingsToDom,
  loadStudioSettings,
} from "@/lib/settings";
import type {
  BuildTarget,
  CraftPreset,
  GoalCategory,
  HistoryEntry,
  InputMode,
  PromptPackage,
  PromptTemplate,
  RefinementAction,
  StudioSettings,
  VisualAnalysisReport,
} from "@/lib/types";

type RefImage = {
  id: string;
  name: string;
  mimeType: string;
  base64: string;
  preview: string;
  size: number;
  analysis: VisualAnalysisReport;
};

type PageKey = "home" | "studio" | "templates" | "history" | "library" | "settings";

const GOAL_CONFIG: Record<
  GoalCategory,
  {
    label: string;
    shortLabel: string;
    worldClass: string;
    placeholder: string;
    targetLabel: string;
    stackLabel: string;
    targets: BuildTarget[];
    stacks: string[];
    depths: string[];
  }
> = {
  build: {
    label: "Build & Code",
    shortLabel: "Build",
    worldClass: "world-indigo",
    placeholder:
      "Describe the website, app, or 3D experience — users, layout, interactions, aesthetic tone, and constraints...",
    targetLabel: "Coding agent / AI",
    stackLabel: "Stack",
    targets: [
      "Claude Code",
      "Cursor",
      "Lovable",
      "Bolt",
      "v0",
      "Replit Agent",
      "Windsurf",
      "OpenAI Codex",
      "Google AI Studio",
      "DeepSeek",
      "Ollama (Local Free)",
      "Universal",
    ],
    stacks: [
      "Next.js + React + Tailwind CSS",
      "React + Vite + Tailwind CSS",
      "HTML + CSS + JavaScript",
      "Vue + Tailwind CSS",
      "SvelteKit",
      "Astro",
      "Three.js + vanilla JavaScript",
      "Existing project — inspect first",
    ],
    depths: [
      "Production-ready",
      "High-fidelity prototype",
      "Frontend only",
      "Concept exploration",
      "Existing codebase enhancement",
    ],
  },
  study: {
    label: "Study & Revise",
    shortLabel: "Study",
    worldClass: "world-emerald",
    placeholder:
      "What subject or topic are you revising? Mention your exam date, syllabus scope, or paste tricky concepts...",
    targetLabel: "Study AI",
    stackLabel: "Study method",
    targets: [
      "Claude",
      "ChatGPT",
      "Gemini",
      "DeepSeek",
      "Perplexity",
      "Ollama (Local Free)",
      "Universal",
    ],
    stacks: [
      "Active Recall & Mock Exam",
      "Feynman First-Principles Deep Dive",
      "Structured Study Guide & Summary",
      "Essay & Argument Blueprint",
      "Step-by-Step Problem Coach",
    ],
    depths: [
      "Exam-ready mastery",
      "Quick 20-min crash review",
      "Deep conceptual intuition",
      "Beginner friendly",
    ],
  },
  design: {
    label: "Design & Visual",
    shortLabel: "Design",
    worldClass: "world-coral",
    placeholder:
      "Describe the brand world, UI style, 3D scene, lighting mood, materials, or attach a reference screenshot...",
    targetLabel: "Design tool",
    stackLabel: "Deliverable",
    targets: ["Figma / Design AI", "Midjourney / Image AI", "Claude / Gemini", "Universal"],
    stacks: [
      "UI & Design System Direction",
      "Brand Identity & Colour Language",
      "3D Scene & Lighting Brief",
      "Visual Storyboard & Shot List",
    ],
    depths: ["Art-directed specification", "Moodboard & token direction", "Quick visual prompt"],
  },
  write: {
    label: "Write & Plan",
    shortLabel: "Write",
    worldClass: "world-amber",
    placeholder:
      "Describe the essay, product spec, pitch deck, lesson plan, or strategy document you want to craft...",
    targetLabel: "Writing AI",
    stackLabel: "Format",
    targets: [
      "Claude",
      "ChatGPT",
      "Gemini",
      "DeepSeek",
      "Perplexity",
      "Ollama (Local Free)",
      "Universal",
    ],
    stacks: [
      "Product Strategy & PRD",
      "Pitch & Storytelling Narrative",
      "Workshop / Lesson Plan",
      "Research & Analytical Essay",
    ],
    depths: ["Executive / publication ready", "Structured outline + draft", "Concise brief"],
  },
};

const QUICK_SAMPLES: Array<{ goal: GoalCategory; idea: string; threeD: boolean; motion: string }> = [
  {
    goal: "build",
    threeD: true,
    motion: "Cinematic",
    idea: "Build an immersive launch website for a premium electric motorcycle. The opening screen has a dramatic studio-lit 3D motorcycle in the centre, subtle camera orbit, scroll-led storytelling, technical specification sections and a finish configurator.",
  },
  {
    goal: "study",
    threeD: false,
    motion: "Subtle",
    idea: "Help me revise cellular respiration (glycolysis, Krebs cycle, oxidative phosphorylation) and enzyme inhibition for a biology exam in 5 days. Build a crystal-clear intuition summary, key mark-scheme traps, and quiz me actively.",
  },
  {
    goal: "design",
    threeD: false,
    motion: "Balanced",
    idea: "Create an editorial brand identity and UI visual direction for a botanical skincare studio with tactile cream paper textures, sage botanical greens, bold terracotta typography, and calm studio product lighting.",
  },
  {
    goal: "write",
    threeD: false,
    motion: "Subtle",
    idea: "Craft a crisp 10-slide pitch narrative for a climate hardware startup helping small commercial farms monitor soil carbon and irrigation with solar sensors.",
  },
];

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

async function processImageFile(file: File): Promise<RefImage> {
  if (!file.type.startsWith("image/")) {
    throw new Error(`"${file.name}" is not a supported image.`);
  }
  const url = URL.createObjectURL(file);
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Could not decode "${file.name}".`));
    el.src = url;
  });

  let blob: Blob | null = null;
  let analysis: VisualAnalysisReport;
  try {
    const scale = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas image processing is unavailable.");
    ctx.drawImage(img, 0, 0, width, height);

    analysis = await analyzeImageCanvas(canvas, file.name, img.naturalWidth, img.naturalHeight);
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.86));
    if (!blob) throw new Error(`Could not compress "${file.name}".`);
  } finally {
    URL.revokeObjectURL(url);
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Image read failed."));
    reader.onerror = () => reject(new Error("Image read failed."));
    reader.readAsDataURL(blob!);
  });

  return {
    id: uid(),
    name: file.name,
    mimeType: "image/webp",
    base64: dataUrl.split(",")[1],
    preview: dataUrl,
    size: blob.size,
    analysis,
  };
}

function toMarkdown(result: PromptPackage) {
  return `# ${result.title}\n\n${result.summary}\n\n${result.masterPrompt}\n`;
}

export default function Home() {
  const [settings, setSettings] = useState<StudioSettings>(DEFAULT_SETTINGS);
  const [page, setPage] = useState<PageKey>("home");
  const [goal, setGoal] = useState<GoalCategory>("build");
  const [mode, setMode] = useState<InputMode>("idea");
  const [idea, setIdea] = useState("");
  const [images, setImages] = useState<RefImage[]>([]);
  const [referenceIntent, setReferenceIntent] = useState("Recreate this interface faithfully");
  const [target, setTarget] = useState<BuildTarget>("Claude Code");
  const [framework, setFramework] = useState(GOAL_CONFIG.build.stacks[0]);
  const [craftPreset, setCraftPreset] = useState<CraftPreset>("auto");
  const [motionLevel, setMotionLevel] = useState("Cinematic");
  const [threeD, setThreeD] = useState(true);
  const [responsive, setResponsive] = useState(true);
  const [depth, setDepth] = useState(GOAL_CONFIG.build.depths[0]);
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [serverConfigured, setServerConfigured] = useState(false);

  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [engineLabel, setEngineLabel] = useState<"Local compiler" | "Gemini multimodal">("Local compiler");
  const [result, setResult] = useState<PromptPackage | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [library, setLibrary] = useState<HistoryEntry[]>([]);
  const [archiveQuery, setArchiveQuery] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);
  const ideaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const initialSettings = loadStudioSettings();
    setSettings(initialSettings);
    applyStudioSettingsToDom(initialSettings);
    setGoal(initialSettings.defaultGoal);
    setThreeD(initialSettings.defaultThreeD);

    try {
      const parsedHistory = JSON.parse(localStorage.getItem("kimpto_visual_history_v1") || "[]");
      const parsedLibrary = JSON.parse(localStorage.getItem("kimpto_visual_library_v1") || "[]");
      const isValidEntry = (item: unknown): item is HistoryEntry =>
        Boolean(
          item &&
            typeof item === "object" &&
            typeof (item as HistoryEntry).id === "string" &&
            typeof (item as HistoryEntry).title === "string" &&
            (item as HistoryEntry).result &&
            typeof (item as HistoryEntry).result.masterPrompt === "string"
        );
      setHistory(Array.isArray(parsedHistory) ? parsedHistory.filter(isValidEntry).slice(0, 30) : []);
      setLibrary(Array.isArray(parsedLibrary) ? parsedLibrary.filter(isValidEntry).slice(0, 50) : []);
    } catch {
      // ignore malformed local storage
    }

    fetch("/api/status")
      .then((r) => r.json())
      .then((data) => {
        const hasKey = Boolean(data.serverKeyConfigured);
        setServerConfigured(hasKey);
      })
      .catch(() => {});
  }, []);

  function updateSettings(patch: Partial<StudioSettings>) {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      applyStudioSettingsToDom(next);
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota
      }
      return next;
    });
  }

  useEffect(() => {
    try {
      localStorage.setItem("kimpto_visual_history_v1", JSON.stringify(history.slice(0, 30)));
    } catch {
      // ignore quota
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem("kimpto_visual_library_v1", JSON.stringify(library.slice(0, 50)));
    } catch {
      // ignore quota
    }
  }, [library]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(t);
  }, [notice]);

  function selectGoal(nextGoal: GoalCategory, openStudio = false) {
    const cfg = GOAL_CONFIG[nextGoal];
    setGoal(nextGoal);
    setTarget(cfg.targets[0]);
    setFramework(cfg.stacks[0]);
    setDepth(cfg.depths[0]);
    if (nextGoal === "study" || nextGoal === "write") {
      setThreeD(false);
    } else {
      setThreeD(settings.defaultThreeD);
    }
    if (openStudio) setPage("studio");
  }

  function applyFreeToolTarget(toolId: StudioSettings["freeAiTool"]) {
    const tool = FREE_AI_TOOLS.find((t) => t.id === toolId);
    updateSettings({
      freeAiTool: toolId,
      enginePreference: toolId === "local-compiler" ? "local" : settings.enginePreference,
    });
    if (tool) {
      setTarget(tool.targetName);
      setNotice(`Configured Studio for ${tool.name}.`);
    }
  }

  function applyTemplate(tpl: PromptTemplate, autoGenerate = false) {
    setGoal(tpl.goal);
    setTarget(tpl.target);
    setFramework(tpl.framework);
    setDepth(tpl.depth);
    setMotionLevel(tpl.motion);
    setThreeD(tpl.threeD);
    setMode("idea");
    setIdea(tpl.idea);
    setImages([]);
    setResult(null);
    setPage("studio");

    if (autoGenerate) {
      void runGeneration({
        overrideGoal: tpl.goal,
        overrideMode: "idea",
        overrideIdea: tpl.idea,
        overrideTarget: tpl.target,
        overrideFramework: tpl.framework,
        overrideDepth: tpl.depth,
        overrideMotion: tpl.motion,
        overrideThreeD: tpl.threeD,
      });
    } else {
      setNotice(`Loaded "${tpl.title}" blueprint into Studio.`);
      setTimeout(() => ideaRef.current?.focus(), 40);
    }
  }

  const visualReports = useMemo(
    () => (mode === "idea" ? [] : images.map((img) => img.analysis)),
    [mode, images]
  );

  const liveAnalysis = useMemo(() => {
    if (!idea.trim() && visualReports.length === 0) return null;
    return analyzeBrief({
      goal,
      mode,
      idea,
      target,
      framework,
      motion: motionLevel,
      threeD,
      responsive,
      depth,
      additionalNotes,
      imageNames: visualReports.map((v) => v.imageName),
      referenceIntent,
      craftPreset,
      visualReports,
    });
  }, [goal, mode, idea, target, framework, craftPreset, motionLevel, threeD, responsive, depth, additionalNotes, referenceIntent, visualReports]);

  const pipelineStages: PipelineStage[] = useMemo(
    () => [
      {
        id: "intent",
        label: "Intent & domain decomposition",
        detail: liveAnalysis
          ? `Identified ${liveAnalysis.goal.toUpperCase()} · ${liveAnalysis.profile.label}`
          : "Parsing core objective and requirements",
      },
      {
        id: "vision",
        label: visualReports.length ? "Pixel DNA & layout scan" : "Structure & token synthesis",
        detail: visualReports.length
          ? `${visualReports[0].polarity} · ${visualReports[0].contrastRatio}:1 contrast · ${visualReports[0].swatches.length} swatches`
          : `Structuring key sections, tone, and constraints`,
      },
      {
        id: "arch",
        label: goal === "study" ? "Active recall & trap mapping" : "Architecture, interactions & 3D check",
        detail:
          goal === "study"
            ? "Building intuitive analogies, exam traps & gated quiz questions"
            : liveAnalysis?.wants3D
            ? "Configuring R3F/Three.js camera, lighting & static fallback"
            : "Mapping components, state flows & file boundaries",
      },
      {
        id: "compile",
        label: `Consolidating Master Prompt for ${target}`,
        detail: `Packaging everything into one unified prompt`,
      },
    ],
    [liveAnalysis, visualReports, target, goal]
  );

  const ready =
    mode === "idea"
      ? idea.trim().length >= 2
      : mode === "image"
      ? images.length > 0
      : idea.trim().length >= 2 && images.length > 0;

  const ideaWordCount = idea.trim() ? idea.trim().split(/\s+/).length : 0;
  const isShortBrief = (mode === "idea" || mode === "combined") && idea.trim().length >= 2 && ideaWordCount <= 5;

  async function addFiles(fileList: FileList | File[]) {
    setError("");
    const accepted = Array.from(fileList).slice(0, 2 - images.length);
    if (!accepted.length) {
      setNotice("You can attach up to two reference images.");
      return;
    }
    const next: RefImage[] = [];
    for (const file of accepted) {
      try {
        next.push(await processImageFile(file));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Image processing failed.");
      }
    }
    setImages((prev) => [...prev, ...next].slice(0, 2));
    if (next.length) {
      const swCount = next[0].analysis.swatches.length;
      setNotice(
        `Analysed ${next.length} image${next.length > 1 ? "s" : ""} (${next[0].analysis.polarity}, ${swCount} colour swatches extracted).`
      );
    }
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) void addFiles(event.target.files);
    event.target.value = "";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files) void addFiles(event.dataTransfer.files);
  }

  async function runStageProgression(waitMsPerStep: number) {
    for (let i = 0; i < 4; i++) {
      setStageIndex(i);
      await new Promise((r) => setTimeout(r, waitMsPerStep));
    }
  }

  async function runGeneration(overrides?: {
    overrideGoal?: GoalCategory;
    overrideMode?: InputMode;
    overrideIdea?: string;
    overrideTarget?: BuildTarget;
    overrideFramework?: string;
    overrideDepth?: string;
    overrideMotion?: string;
    overrideThreeD?: boolean;
  }) {
    const activeGoal = overrides?.overrideGoal ?? goal;
    const activeMode = overrides?.overrideMode ?? mode;
    const activeIdea = overrides?.overrideIdea ?? idea;
    const activeTarget = overrides?.overrideTarget ?? target;
    const activeFramework = overrides?.overrideFramework ?? framework;
    const activeDepth = overrides?.overrideDepth ?? depth;
    const activeMotion = overrides?.overrideMotion ?? motionLevel;
    const activeThreeD = overrides?.overrideThreeD ?? threeD;

    setError("");
    setNotice("");

    const canRun =
      activeMode === "idea"
        ? activeIdea.trim().length >= 2
        : activeMode === "image"
        ? images.length > 0
        : activeIdea.trim().length >= 2 && images.length > 0;

    if (!canRun) {
      if (activeMode === "image") {
        setError("Attach a screenshot, sketch, or study diagram first — or switch to Idea mode.");
      } else if (activeMode === "combined") {
        setError(
          images.length === 0
            ? "Attach at least one reference image and add a short brief (e.g. 'SaaS analytics dashboard')."
            : "Add a short brief describing what to build or change alongside your reference."
        );
        if (activeIdea.trim().length < 2) ideaRef.current?.focus();
      } else {
        setError("Enter a brief first — even 2 words like 'fitness app' or 'cell division' works, or load a starter sample.");
        ideaRef.current?.focus();
      }
      return;
    }

    setBusy(true);
    setStageIndex(0);
    setPage("studio");

    const notesWithOllama =
      activeTarget === "Ollama (Local Free)" && settings.localOllamaModel
        ? `${additionalNotes ? additionalNotes + "\n" : ""}Target local model: ${settings.localOllamaModel} (${settings.localEndpoint})`
        : additionalNotes;

    const currentReports = activeMode === "idea" ? [] : images.map((x) => x.analysis);

    try {
      let nextResult: PromptPackage;
      let nextEngine: "Local compiler" | "Gemini multimodal" = "Local compiler";

      const useGemini = settings.enginePreference === "gemini" && serverConfigured;

      if (!useGemini) {
        await runStageProgression(100);
        nextResult = buildLocalPromptPackage({
          goal: activeGoal,
          mode: activeMode,
          idea: activeIdea,
          target: activeTarget,
          framework: activeFramework,
          motion: activeMotion,
          threeD: activeThreeD,
          responsive,
          depth: activeDepth,
          additionalNotes: notesWithOllama,
          imageNames: activeMode === "idea" ? [] : images.map((x) => x.name),
          referenceIntent,
          craftPreset,
          visualReports: currentReports,
        });
        nextEngine = "Local compiler";
        setNotice(
          settings.enginePreference === "gemini" && !serverConfigured
            ? "No server Gemini key detected in Settings > Secrets — compiled locally."
            : "Compiled complete Master Prompt locally."
        );
      } else {
        const timer = setInterval(() => {
          setStageIndex((prev) => (prev < 3 ? prev + 1 : prev));
        }, 650);

        try {
          const response = await fetch("/api/generate", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              goal: activeGoal,
              mode: activeMode,
              idea: activeIdea,
              target: activeTarget,
              framework: activeFramework,
              motion: activeMotion,
              threeD: activeThreeD,
              responsive,
              depth: activeDepth,
              additionalNotes: notesWithOllama,
              referenceIntent,
              craftPreset,
              model: settings.geminiModel,
              images: (activeMode === "idea" ? [] : images).map(({ name, mimeType, base64 }) => ({
                name,
                mimeType,
                base64,
              })),
              visualReports: currentReports,
            }),
          });
          const data = await response.json().catch(() => ({}));
          if (!response.ok) {
            throw new Error(data.error || `Generation failed (${response.status}).`);
          }
          nextResult = data.result as PromptPackage;
          nextEngine = "Gemini multimodal";
          if (!nextResult?.masterPrompt) {
            throw new Error("The response did not contain a complete master prompt.");
          }
          setNotice(`Compiled with ${data.model || settings.geminiModel}.`);
        } catch (apiError) {
          const apiMsg = apiError instanceof Error ? apiError.message : "Gemini AI request failed.";
          if (!settings.autoFallback) {
            throw new Error(apiMsg);
          }
          await runStageProgression(90);
          nextResult = buildLocalPromptPackage({
            goal: activeGoal,
            mode: activeMode,
            idea: activeIdea,
            target: activeTarget,
            framework: activeFramework,
            motion: activeMotion,
            threeD: activeThreeD,
            responsive,
            depth: activeDepth,
            additionalNotes: notesWithOllama,
            imageNames: activeMode === "idea" ? [] : images.map((x) => x.name),
            referenceIntent,
            craftPreset,
            visualReports: currentReports,
          });
          nextEngine = "Local compiler";
          setError(`${apiMsg} Fallback output was compiled locally below.`);
          setNotice("Gemini AI error — compiled fallback locally.");
        } finally {
          clearInterval(timer);
        }
      }

      setResult(nextResult);
      setEngineLabel(nextEngine);

      if (settings.autoSaveHistory) {
        const entry: HistoryEntry = {
          id: uid(),
          title: nextResult.title || "Untitled prompt",
          goal: nextResult.goal || activeGoal,
          mode: activeMode,
          target: activeTarget,
          createdAt: Date.now(),
          engine: nextEngine,
          result: nextResult,
        };
        setHistory((prev) => [entry, ...prev].slice(0, 30));
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong while generating the prompt.");
    } finally {
      setBusy(false);
    }
  }

  function handleRefine(action: RefinementAction, customNote?: string) {
    if (!result) return;
    const refined = refinePromptPackage(result, action, customNote);
    setResult(refined);
    setNotice(
      action === "custom"
        ? "Applied custom directive to master prompt."
        : `Refined master prompt (${action.replace("-", " ")}).`
    );
  }

  function copyText(value: string, label = "Copied to clipboard.") {
    navigator.clipboard
      ?.writeText(value)
      .then(() => setNotice(label))
      .catch(() => setError("Clipboard access was blocked by the browser."));
  }

  function downloadMarkdown() {
    if (!result) return;
    const blob = new Blob([toMarkdown(result)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(result.title || "kimpto-prompt")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}.md`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setNotice("Markdown brief downloaded.");
  }

  function exportWorkspaceBackup() {
    const payload = {
      exportedAt: new Date().toISOString(),
      settings,
      history,
      library,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kimpto-workspace-backup.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setNotice("Workspace backup JSON downloaded.");
  }

  function saveCurrent() {
    if (!result) return;
    const exists = library.some((x) => x.result.masterPrompt === result.masterPrompt);
    if (exists) {
      setNotice("This prompt is already saved in your library.");
      return;
    }
    const entry: HistoryEntry = {
      id: uid(),
      title: result.title,
      goal: result.goal || goal,
      mode,
      target,
      createdAt: Date.now(),
      engine: engineLabel,
      result,
    };
    setLibrary((prev) => [entry, ...prev].slice(0, 50));
    setNotice("Saved to your vault.");
  }

  function loadEntry(entry: HistoryEntry) {
    const entryGoal = entry.goal || entry.result.goal || "build";
    setGoal(entryGoal);
    setResult(entry.result);
    setTarget(entry.target);
    setMode(entry.mode);
    if (entry.engine) setEngineLabel(entry.engine);
    setPage("studio");
    setError("");
  }

  function startNew() {
    setIdea("");
    setImages([]);
    setResult(null);
    setError("");
    setNotice("");
    setMode("idea");
    setPage("studio");
    setTimeout(() => ideaRef.current?.focus(), 40);
  }

  function loadSample(index: number) {
    const sample = QUICK_SAMPLES[index] || QUICK_SAMPLES[0];
    const cfg = GOAL_CONFIG[sample.goal];
    setGoal(sample.goal);
    setTarget(cfg.targets[0]);
    setFramework(cfg.stacks[0]);
    setDepth(cfg.depths[0]);
    setMode("idea");
    setIdea(sample.idea);
    setThreeD(sample.threeD);
    setMotionLevel(sample.motion);
    setImages([]);
    setResult(null);
    setPage("studio");
    setTimeout(() => ideaRef.current?.focus(), 40);
  }

  const currentCfg = GOAL_CONFIG[goal];

  const pageAccentTheme =
    page === "home"
      ? "theme-home"
      : page === "studio"
      ? `theme-studio ${currentCfg.worldClass}`
      : page === "templates"
      ? "theme-templates"
      : page === "history"
      ? "theme-history"
      : page === "library"
      ? "theme-library"
      : "theme-settings";

  const filteredArchiveEntries = useMemo(() => {
    const source = page === "history" ? history : library;
    const q = archiveQuery.trim().toLowerCase();
    if (!q) return source;
    return source.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.target.toLowerCase().includes(q) ||
        item.result.summary.toLowerCase().includes(q)
    );
  }, [page, history, library, archiveQuery]);

  return (
    <MotionConfig reducedMotion="user">
      <div className={`app-frame ${pageAccentTheme}`}>
        {page === "home" ? (
          <button
            type="button"
            className="home-theme-fab"
            onClick={() =>
              updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })
            }
            aria-label={settings.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={settings.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {settings.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        ) : (
          <header className="top-nav-bar">
            <button
              type="button"
              className="brand-btn"
              onClick={() => setPage("home")}
              aria-label="KIMPTO Home"
            >
              <span className="brand-mark">K</span>
              <span className="brand-word">KIMPTO</span>
            </button>

            <nav className="top-nav-links" aria-label="Workspace sections">
              <button
                type="button"
                className="top-link"
                onClick={() => setPage("home")}
              >
                Home
              </button>
              <button
                type="button"
                className={page === "studio" ? "top-link active" : "top-link"}
                onClick={() => setPage("studio")}
              >
                Studio
              </button>
              <button
                type="button"
                className={page === "templates" ? "top-link active" : "top-link"}
                onClick={() => setPage("templates")}
              >
                Templates
              </button>
              <button
                type="button"
                className={page === "history" ? "top-link active" : "top-link"}
                onClick={() => setPage("history")}
              >
                <span>History</span>
                <span className="top-count tabular-nums">{history.length}</span>
              </button>
              <button
                type="button"
                className={page === "library" ? "top-link active" : "top-link"}
                onClick={() => setPage("library")}
              >
                <span>Saved</span>
                <span className="top-count tabular-nums">{library.length}</span>
              </button>
              <button
                type="button"
                className={page === "settings" ? "top-link active" : "top-link"}
                onClick={() => setPage("settings")}
              >
                Settings
              </button>
            </nav>

            <div className="top-nav-actions">
              <button
                type="button"
                className="theme-toggle-btn"
                onClick={() =>
                  updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })
                }
                aria-label={settings.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
                title={settings.theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                {settings.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
                <span className="theme-toggle-label">
                  {settings.theme === "dark" ? "Light" : "Dark"}
                </span>
              </button>

              {page === "studio" ? (
                <button
                  type="button"
                  className="btn-secondary top-action-btn"
                  onClick={startNew}
                  aria-label="New prompt"
                  title="New prompt"
                >
                  <RotateCcw size={14} />
                  <span className="top-action-label">New prompt</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-primary top-action-btn"
                  onClick={() => setPage("studio")}
                  aria-label="Open Studio"
                  title="Open Studio"
                >
                  <span className="top-action-label">Open Studio</span>
                  <ArrowRight size={14} />
                </button>
              )}
            </div>
          </header>
        )}

        {/* PAGE ROUTER */}
        <div className="page-surface">
          {page === "home" && <HomeView onEnterStudio={() => setPage("studio")} />}

          {page === "studio" && (
            <div className="studio-shell">
              {/* LEFT INPUT SIDEBAR */}
              <aside className={`studio-sidebar ${currentCfg.worldClass}`}>
                <div className="sidebar-color-ribbon" aria-hidden="true" />
                <div className="sidebar-scroll">
                  {/* Universal Goal Switcher */}
                  <div className="field-block">
                    <div className="field-top">
                      <label>Creative mode</label>
                    </div>
                    <div className="goal-grid" role="tablist" aria-label="Prompt category">
                      {(["build", "study", "design", "write"] as GoalCategory[]).map((g) => (
                        <button
                          type="button"
                          role="tab"
                          aria-selected={goal === g}
                          key={g}
                          className={`goal-chip ${goal === g ? `active ${GOAL_CONFIG[g].worldClass}` : ""}`}
                          onClick={() => selectGoal(g)}
                        >
                          {GOAL_CONFIG[g].shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Input Mode */}
                  <div className="input-mode-bar" role="tablist" aria-label="Input mode">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === "idea"}
                      className={mode === "idea" ? "mode-btn active" : "mode-btn"}
                      onClick={() => setMode("idea")}
                    >
                      <Lightbulb size={14} />
                      <span>Idea</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === "image"}
                      className={mode === "image" ? "mode-btn active" : "mode-btn"}
                      onClick={() => setMode("image")}
                    >
                      <ImageIcon size={14} />
                      <span>Image</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === "combined"}
                      className={mode === "combined" ? "mode-btn active" : "mode-btn"}
                      onClick={() => setMode("combined")}
                    >
                      <Layers size={14} />
                      <span>Idea + Image</span>
                    </button>
                  </div>

                  {(mode === "idea" || mode === "combined") && (
                    <div className="field-block">
                      <div className="field-top">
                        <label htmlFor="idea-input">Your brief</label>
                        {idea && (
                          <button type="button" className="text-clear-btn" onClick={() => setIdea("")}>
                            Clear
                          </button>
                        )}
                      </div>
                      <textarea
                        ref={ideaRef}
                        id="idea-input"
                        className="brief-textarea"
                        value={idea}
                        onChange={(e) => {
                          setIdea(e.target.value);
                          if (error) setError("");
                        }}
                        onKeyDown={(e) => {
                          if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !busy) {
                            e.preventDefault();
                            void runGeneration();
                          }
                        }}
                        placeholder={currentCfg.placeholder}
                        rows={6}
                        maxLength={6000}
                      />
                      <div className="field-foot tabular-nums">
                        <span>{idea.length.toLocaleString()} / 6,000 · Ctrl+Enter to run</span>
                        {liveAnalysis && <span>{liveAnalysis.profile.label}</span>}
                      </div>
                      {isShortBrief && (
                        <p className="inline-guidance-note">
                          Short brief — smart domain defaults will auto-expand on compile.
                        </p>
                      )}
                    </div>
                  )}

                  {(mode === "image" || mode === "combined") && (
                    <div className="field-block">
                      <div className="field-top">
                        <label>Visual reference</label>
                        <span className="field-hint">Up to 2 · PNG/JPG/WEBP</span>
                      </div>

                      <div className="intent-select-row">
                        <select
                          aria-label="Reference intent"
                          value={referenceIntent}
                          onChange={(e) => setReferenceIntent(e.target.value)}
                        >
                          <option>Recreate this interface faithfully</option>
                          <option>Use this as a visual style reference</option>
                          <option>Use this image as a real website asset</option>
                          <option>Use this as study notes / diagram</option>
                          <option>Use this as a sketch or wireframe</option>
                        </select>
                      </div>

                      <div
                        className={`dropzone ${dragging ? "dragging" : ""} ${images.length ? "has-images" : ""}`}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragging(true);
                        }}
                        onDragLeave={() => setDragging(false)}
                        onDrop={onDrop}
                        onClick={() => images.length < 2 && fileRef.current?.click()}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") fileRef.current?.click();
                        }}
                      >
                        {images.length === 0 ? (
                          <div className="dropzone-empty">
                            <Upload size={18} />
                            <strong>Drop screenshot, notes, or sketch</strong>
                            <span>Click to browse · Local pixel vision active</span>
                          </div>
                        ) : (
                          <div className="thumb-stack" onClick={(e) => e.stopPropagation()}>
                            {images.map((image) => (
                              <div className="thumb-item" key={image.id}>
                                <img src={image.preview} alt={`Preview of ${image.name}`} />
                                <div className="thumb-info">
                                  <strong>{image.name}</strong>
                                  <span>
                                    {image.analysis.polarity} · {image.analysis.contrastRatio}:1
                                  </span>
                                  <div className="mini-swatches">
                                    {image.analysis.swatches.slice(0, 5).map((sw) => (
                                      <span
                                        key={sw.hex}
                                        className="mini-swatch"
                                        style={{ backgroundColor: sw.hex }}
                                        title={`${sw.role}: ${sw.hex}`}
                                      />
                                    ))}
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  className="thumb-remove"
                                  onClick={() => setImages((prev) => prev.filter((x) => x.id !== image.id))}
                                  aria-label={`Remove ${image.name}`}
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ))}
                            {images.length < 2 && (
                              <button
                                type="button"
                                className="add-ref-btn"
                                onClick={() => fileRef.current?.click()}
                              >
                                <Plus size={14} />
                                <span>Add second reference</span>
                              </button>
                            )}
                          </div>
                        )}
                        <input
                          ref={fileRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          multiple
                          hidden
                          onChange={onFileChange}
                        />
                      </div>
                    </div>
                  )}

                  <div className="controls-grid">
                    <div className="control-field">
                      <label htmlFor="target-select">{currentCfg.targetLabel}</label>
                      <select
                        id="target-select"
                        value={target}
                        onChange={(e) => setTarget(e.target.value as BuildTarget)}
                      >
                        {currentCfg.targets.map((x) => (
                          <option key={x} value={x}>
                            {x}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="control-field">
                      <label htmlFor="framework-select">{currentCfg.stackLabel}</label>
                      <select
                        id="framework-select"
                        value={framework}
                        onChange={(e) => setFramework(e.target.value)}
                      >
                        {currentCfg.stacks.map((x) => (
                          <option key={x} value={x}>
                            {x}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {(goal === "build" || goal === "design") && (
                    <div className="control-field">
                      <label htmlFor="craft-preset-select">Aesthetic &amp; motion craft</label>
                      <select
                        id="craft-preset-select"
                        value={craftPreset}
                        onChange={(e) => setCraftPreset(e.target.value as CraftPreset)}
                      >
                        <option value="auto">Auto-match from brief &amp; image DNA</option>
                        <option value="editorial">Awwwards Editorial &amp; Masked Motion</option>
                        <option value="spatial-dark">Spatial Dark Studio &amp; 3D Stage</option>
                        <option value="precision-saas">Precision SaaS &amp; Linear Craft</option>
                        <option value="swiss-grid">Swiss Structural Grid &amp; Stark Ink</option>
                        <option value="tactile-craft">Warm Tactile &amp; Commerce Craft</option>
                      </select>
                    </div>
                  )}

                  {/* Collapsible Direction & Engine Controls */}
                  <button
                    type="button"
                    className="drawer-toggle"
                    onClick={() => setShowAdvanced((v) => !v)}
                    aria-expanded={showAdvanced}
                  >
                    <span>Direction &amp; engine options</span>
                    {showAdvanced ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>

                  {showAdvanced && (
                    <div className="advanced-drawer">
                      {(goal === "build" || goal === "design") && (
                        <>
                          <div className="control-field">
                            <label>Motion level</label>
                            <div className="segmented-3">
                              {["Subtle", "Balanced", "Cinematic"].map((x) => (
                                <button
                                  type="button"
                                  key={x}
                                  className={motionLevel === x ? "active" : ""}
                                  onClick={() => setMotionLevel(x)}
                                >
                                  {x}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="switch-row">
                            <span>Evaluate real 3D (Three.js / R3F)</span>
                            <button
                              type="button"
                              className={`switch-btn ${threeD ? "on" : ""}`}
                              onClick={() => setThreeD((v) => !v)}
                              role="switch"
                              aria-checked={threeD}
                            >
                              <span />
                            </button>
                          </div>

                          {goal === "build" && (
                            <div className="switch-row">
                              <span>Responsive breakpoint spec</span>
                              <button
                                type="button"
                                className={`switch-btn ${responsive ? "on" : ""}`}
                                onClick={() => setResponsive((v) => !v)}
                                role="switch"
                                aria-checked={responsive}
                              >
                                <span />
                              </button>
                            </div>
                          )}
                        </>
                      )}

                      <div className="control-field">
                        <label htmlFor="depth-select">Depth &amp; rigor</label>
                        <select id="depth-select" value={depth} onChange={(e) => setDepth(e.target.value)}>
                          {currentCfg.depths.map((d) => (
                            <option key={d}>{d}</option>
                          ))}
                        </select>
                      </div>

                      <div className="control-field">
                        <label htmlFor="notes-input">Extra constraints</label>
                        <textarea
                          id="notes-input"
                          className="notes-textarea"
                          value={additionalNotes}
                          onChange={(e) => setAdditionalNotes(e.target.value)}
                          placeholder="Tone, exam syllabus rules, brand guidelines, deadlines..."
                          rows={2}
                        />
                      </div>

                      <div className="control-field">
                        <label>Synthesis engine</label>
                        <div className="segmented-2">
                          <button
                            type="button"
                            className={settings.enginePreference === "local" ? "active" : ""}
                            onClick={() => updateSettings({ enginePreference: "local" })}
                          >
                            Local compiler
                          </button>
                          <button
                            type="button"
                            className={settings.enginePreference === "gemini" ? "active" : ""}
                            onClick={() => updateSettings({ enginePreference: "gemini" })}
                            title={`Use ${settings.geminiModel} via server route`}
                          >
                            Gemini AI
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="sidebar-error" role="alert">
                      <span>{error}</span>
                      {mode !== "image" && idea.trim().length < 2 && (
                        <button
                          type="button"
                          className="error-recover-btn"
                          onClick={() => {
                            const idx = goal === "study" ? 1 : goal === "design" ? 2 : goal === "write" ? 3 : 0;
                            loadSample(idx);
                            setError("");
                          }}
                        >
                          Fill starter brief
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Sticky Footer Action */}
                <div className="sidebar-footer">
                  <div className="engine-caption">
                    <Cpu size={13} />
                    <span>
                      {settings.enginePreference === "gemini" && serverConfigured
                        ? `Hybrid: Pixel Vision + ${settings.geminiModel}`
                        : "Local Vision + Prompt Compiler"}
                    </span>
                    <button
                      type="button"
                      className="engine-settings-link"
                      onClick={() => setPage("settings")}
                    >
                      Configure
                    </button>
                  </div>
                  <button
                    type="button"
                    className="synthesize-btn"
                    onClick={() => void runGeneration()}
                    disabled={busy}
                  >
                    <span>{busy ? "Synthesizing..." : "Generate Master Prompt"}</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </aside>

              {/* RIGHT MAIN WORKSPACE */}
              <main className="studio-canvas">
                <OutputWorkbench
                  busy={busy}
                  activeStageIndex={stageIndex}
                  stages={pipelineStages}
                  result={result}
                  goal={goal}
                  engineLabel={engineLabel}
                  target={target}
                  framework={framework}
                  defaultExportFormat={settings.defaultExportFormat}
                  freeAiTool={settings.freeAiTool}
                  ideaPreview={idea}
                  liveDomainHint={liveAnalysis ? liveAnalysis.profile.label : null}
                  liveFeatures={liveAnalysis ? liveAnalysis.features : []}
                  visualReports={visualReports}
                  onLoadSample={loadSample}
                  onRefine={handleRefine}
                  onCopy={copyText}
                  onSave={saveCurrent}
                  onDownloadMarkdown={downloadMarkdown}
                />
              </main>
            </div>
          )}

          {page === "templates" && <TemplatesView onUseTemplate={applyTemplate} />}

          {(page === "history" || page === "library") && (
            <div className={`section-page ${page === "history" ? "section-history" : "section-library"}`}>
              <header className="section-banner banner-purple">
                <div className="section-banner-copy">
                  <span className="section-kicker">
                    {page === "history" ? "History · Prompt Log" : "Saved Vault · Pinned Prompts"}
                  </span>
                  <h1>{page === "history" ? "Recent Compilations" : "Saved Prompt Vault"}</h1>
                  <p>
                    {page === "history"
                      ? "Previously generated master prompts stored locally in your browser."
                      : "Reusable master prompts pinned for instant copying or remixing."}
                  </p>
                </div>

                <div className="templates-toolbar">
                  <div className="templates-search">
                    <Search size={15} />
                    <input
                      type="search"
                      value={archiveQuery}
                      onChange={(e) => setArchiveQuery(e.target.value)}
                      placeholder={`Filter ${page === "history" ? "history" : "saved prompts"}...`}
                      aria-label="Filter entries"
                    />
                  </div>
                  <button type="button" className="btn-primary" onClick={() => setPage("studio")}>
                    <span>Open Studio</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </header>

              {filteredArchiveEntries.length === 0 ? (
                <div className="library-empty">
                  <p>
                    {archiveQuery.trim()
                      ? `No entries match "${archiveQuery}".`
                      : page === "history"
                      ? "No generated prompts in history yet."
                      : "Your saved prompt vault is empty."}
                  </p>
                  <button type="button" className="btn-secondary" onClick={() => setPage("studio")}>
                    Open studio workbench
                  </button>
                </div>
              ) : (
                <div className="library-grid">
                  {filteredArchiveEntries.map((entry) => {
                    const g = entry.goal || entry.result.goal || "build";
                    return (
                      <article
                        key={entry.id}
                        className={`library-item ${GOAL_CONFIG[g].worldClass}`}
                      >
                        <div className="library-item-top">
                          <span className="library-meta-text">
                            {GOAL_CONFIG[g].shortLabel} · {entry.target} ·{" "}
                            {new Date(entry.createdAt).toLocaleDateString()}
                          </span>
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() =>
                              page === "history"
                                ? setHistory((prev) => prev.filter((x) => x.id !== entry.id))
                                : setLibrary((prev) => prev.filter((x) => x.id !== entry.id))
                            }
                            aria-label="Delete entry"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <h3>{entry.title}</h3>
                        <p>{entry.result.summary}</p>
                        <div className="library-card-actions">
                          <button
                            type="button"
                            className="library-open-btn"
                            onClick={() => loadEntry(entry)}
                          >
                            <span>Load into Studio</span>
                            <ArrowRight size={14} />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {page === "settings" && (
            <SettingsView
              settings={settings}
              serverConfigured={serverConfigured}
              historyCount={history.length}
              savedCount={library.length}
              onUpdate={updateSettings}
              onResetDefaults={() => {
                updateSettings(DEFAULT_SETTINGS);
                setNotice("Reset settings to defaults.");
              }}
              onExportWorkspace={exportWorkspaceBackup}
              onClearHistory={() => {
                setHistory([]);
                setNotice("Cleared local compilation history.");
              }}
              onApplyFreeToolTarget={applyFreeToolTarget}
            />
          )}
        </div>

        {notice && (
          <div className="studio-toast" role="status" aria-live="polite">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice("")} aria-label="Dismiss notification">
              <X size={14} />
            </button>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
