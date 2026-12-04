"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowRight,
  BookMarked,
  Check,
  Copy,
  Download,
  ExternalLink,
  Info,
  SlidersHorizontal,
  Terminal,
  Wand2,
} from "lucide-react";
import { formatPromptExport } from "@/lib/prompt-engine";
import { FREE_AI_TOOLS } from "@/lib/settings";
import type {
  BuildTarget,
  ExportFormat,
  FreeAiToolId,
  GoalCategory,
  PromptPackage,
  RefinementAction,
  VisualAnalysisReport,
} from "@/lib/types";

export type PipelineStage = {
  id: string;
  label: string;
  detail: string;
};

type Props = {
  busy: boolean;
  activeStageIndex: number;
  stages: PipelineStage[];
  result: PromptPackage | null;
  goal: GoalCategory;
  engineLabel: "Local compiler" | "Gemini multimodal";
  target: BuildTarget;
  framework: string;
  defaultExportFormat: ExportFormat;
  freeAiTool: FreeAiToolId;
  ideaPreview: string;
  liveDomainHint: string | null;
  liveFeatures: string[];
  visualReports: VisualAnalysisReport[];
  onLoadSample: (index: number) => void;
  onRefine: (action: RefinementAction, customNote?: string) => void;
  onCopy: (text: string, label?: string) => void;
  onSave: () => void;
  onDownloadMarkdown: () => void;
};

const QUICK_SAMPLES: Array<{ label: string; goal: GoalCategory }> = [
  { label: "3D electric motorcycle launch", goal: "build" },
  { label: "Revise cellular respiration for exam", goal: "study" },
  { label: "Botanical skincare brand system", goal: "design" },
  { label: "10-slide climate startup pitch", goal: "write" },
];

const BUILD_REFINEMENTS: Array<{ action: RefinementAction; label: string; heading: string }> = [
  { action: "tokens-css", label: "+ CSS tokens & grain", heading: "## Refinement: Surface Grain, Lighting & Token Precision" },
  { action: "scroll-choreography", label: "+ Scroll choreography", heading: "## Refinement: Scroll Choreography & Pinning" },
  { action: "dataset", label: "+ Full seed dataset", heading: "## Refinement: Realistic Seed Dataset Requirement" },
  { action: "prompt-patterns", label: "+ Verifier + Self-critique", heading: "## Refinement: Prompt Pattern Stack (Cognitive Verifier + Self-Critique)" },
  { action: "few-shot", label: "+ Few-shot schema lock", heading: "## Refinement: Few-Shot & Schema Precision" },
  { action: "anti-slop", label: "+ Anti-slop audit", heading: "## Refinement: Anti-Slop Aesthetic Audit" },
  { action: "accessibility", label: "+ Accessibility", heading: "## Refinement: Accessibility & Keyboard Rigor" },
  { action: "edge-states", label: "+ Edge states", heading: "## Refinement: Complete State Coverage" },
];

const DESIGN_REFINEMENTS: Array<{ action: RefinementAction; label: string; heading: string }> = [
  { action: "negative-camera", label: "+ Negative & camera lock", heading: "## Refinement: Strict Negative Prompt & Optical Lock" },
  { action: "tokens-css", label: "+ CSS tokens & grain", heading: "## Refinement: Surface Grain, Lighting & Token Precision" },
  { action: "anti-slop", label: "+ Anti-slop audit", heading: "## Refinement: Anti-Slop Aesthetic Audit" },
  { action: "prompt-patterns", label: "+ Self-critique gate", heading: "## Refinement: Prompt Pattern Stack (Cognitive Verifier + Self-Critique)" },
];

const WRITE_REFINEMENTS: Array<{ action: RefinementAction; label: string; heading: string }> = [
  { action: "prompt-patterns", label: "+ Verifier + Self-critique", heading: "## Refinement: Prompt Pattern Stack (Cognitive Verifier + Self-Critique)" },
  { action: "simpler", label: "+ Sharper plain-English", heading: "## Refinement: Plain-Language Clarity" },
  { action: "analogies", label: "+ Concrete analogies", heading: "## Refinement: Everyday Analogies & Visual Intuition" },
];

const STUDY_REFINEMENTS: Array<{ action: RefinementAction; label: string; heading: string }> = [
  { action: "active-recall", label: "+ Harder recall", heading: "## Refinement: Harder Active Recall & Spaced Prompts" },
  { action: "exam-traps", label: "+ Mark-scheme traps", heading: "## Refinement: Examiner Trap & Mark-Scheme Focus" },
  { action: "analogies", label: "+ Everyday analogies", heading: "## Refinement: Everyday Analogies & Visual Intuition" },
  { action: "simpler", label: "+ Simpler first pass", heading: "## Refinement: Plain-Language Clarity" },
];

export default function OutputWorkbench({
  busy,
  activeStageIndex,
  stages,
  result,
  goal,
  engineLabel,
  target,
  framework,
  defaultExportFormat,
  freeAiTool,
  ideaPreview,
  liveDomainHint,
  liveFeatures,
  visualReports,
  onLoadSample,
  onRefine,
  onCopy,
  onSave,
  onDownloadMarkdown,
}: Props) {
  const [exportFormat, setExportFormat] = useState<ExportFormat>(defaultExportFormat);
  const [customRefine, setCustomRefine] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [savedFlash, setSavedFlash] = useState(false);

  const codePreRef = useRef<HTMLPreElement>(null);
  const workbenchTopRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setExportFormat(defaultExportFormat);
  }, [defaultExportFormat]);

  useEffect(() => {
    if (codePreRef.current) {
      codePreRef.current.scrollTop = 0;
    }
    if (workbenchTopRef.current) {
      const rect = workbenchTopRef.current.getBoundingClientRect();
      if (rect.top < 64) {
        window.scrollTo({ top: Math.max(0, window.scrollY + rect.top - 72), behavior: "smooth" });
      }
    }
  }, [exportFormat]);

  function triggerCopy(value: string, key: string, label?: string) {
    onCopy(value, label);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 2000);
  }

  function triggerSave() {
    onSave();
    setSavedFlash(true);
    setTimeout(() => {
      setSavedFlash(false);
    }, 2000);
  }

  function submitCustomRefine(e: React.FormEvent) {
    e.preventDefault();
    if (!customRefine.trim()) return;
    onRefine("custom", customRefine.trim());
    setCustomRefine("");
  }

  // 1. WORKING STATE: Live Synthesis Pipeline
  if (busy) {
    return (
      <div className="workbench-state working-state">
        <div className="working-container">
          <div className="working-header">
            <span className="working-kicker">Synthesizing master prompt</span>
            <h2>Compiling for {target}</h2>
            <p>
              Consolidating context{visualReports.length ? `, ${visualReports.length} visual reference${visualReports.length > 1 ? "s" : ""}` : ""}, structure, and execution rules into one unified master prompt.
            </p>
          </div>

          <div className="pipeline-list" role="status" aria-live="polite">
            {stages.map((stage, idx) => {
              const done = idx < activeStageIndex;
              const current = idx === activeStageIndex;
              return (
                <motion.div
                  key={stage.id}
                  initial={{ opacity: 0.45, y: 6 }}
                  animate={{ opacity: done || current ? 1 : 0.45, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`pipeline-step ${done ? "done" : ""} ${current ? "current" : ""}`}
                >
                  <span className="pipeline-index tabular-nums">
                    {done ? <Check size={14} /> : `0${idx + 1}`}
                  </span>
                  <div className="pipeline-copy">
                    <strong>{stage.label}</strong>
                    <span>{stage.detail}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 2. READY / EMPTY WORKBENCH STATE
  if (!result) {
    const hasLiveInput = ideaPreview.trim().length > 0 || visualReports.length > 0;
    return (
      <div className="workbench-state empty-workbench">
        <div className="empty-workbench-inner">
          <div className="empty-workbench-head">
            <div className="empty-icon-box">
              <Terminal size={22} strokeWidth={1.7} />
            </div>
            <h1>Master Prompt Workbench</h1>
            <p>
              Describe your goal or drop a visual reference in the sidebar. Visual tokens, interactions, 3D plan, file structure, or study coaching all compile directly into one unified Master Prompt.
            </p>
          </div>

          {hasLiveInput && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="live-signal-panel"
            >
              <div className="live-signal-row">
                <span className="signal-key">Target</span>
                <span className="signal-val">{target} · {framework.split(" + ")[0]}</span>
              </div>
              {liveDomainHint && (
                <div className="live-signal-row">
                  <span className="signal-key">Detected Direction</span>
                  <span className="signal-val">{liveDomainHint}</span>
                </div>
              )}
              {liveFeatures.length > 0 && (
                <div className="live-signal-row">
                  <span className="signal-key">Extracted Modules</span>
                  <span className="signal-val">{liveFeatures.slice(0, 3).join(" · ")}</span>
                </div>
              )}
              {visualReports.length > 0 && (
                <div className="live-signal-row">
                  <span className="signal-key">Pixel Read</span>
                  <span className="signal-val">
                    {visualReports[0].polarity} · {visualReports[0].contrastRatio}:1 contrast · {visualReports[0].layoutPattern}
                  </span>
                </div>
              )}
            </motion.div>
          )}

          <div className="sample-strip">
            <span className="sample-strip-label">Quick try:</span>
            <div className="sample-links">
              {QUICK_SAMPLES.map((item, idx) => (
                <button
                  type="button"
                  key={item.label}
                  className="sample-link-btn"
                  onClick={() => onLoadSample(idx)}
                >
                  {item.label}
                  <ArrowRight size={13} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. UNIFIED MASTER PROMPT OUTPUT
  const effectiveGoal = result.goal || goal;
  const formattedPrompt = formatPromptExport(result, target, exportFormat);
  const estTokens = Math.max(1, Math.round(formattedPrompt.length / 4));
  const refinementButtons =
    effectiveGoal === "study"
      ? STUDY_REFINEMENTS
      : effectiveGoal === "design"
      ? DESIGN_REFINEMENTS
      : effectiveGoal === "write"
      ? WRITE_REFINEMENTS
      : BUILD_REFINEMENTS;
  const activeFreeTool = FREE_AI_TOOLS.find((t) => t.id === freeAiTool);

  const colorSwatches = result.designTokens.filter((t) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t.value.trim()));

  return (
    <motion.div
      id="output-panel"
      ref={workbenchTopRef}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="workbench-output"
    >
      <header className="output-header">
        <div className="output-title-block">
          <div className="output-meta-line">
            <span>{result.domain || "Master Specification"}</span>
            <span aria-hidden="true">·</span>
            <span>{target}</span>
            <span aria-hidden="true">·</span>
            <span>{engineLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{result.pageArchitecture.length} sections</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">~{estTokens.toLocaleString()} tokens</span>
          </div>
          <h1>{result.title}</h1>
          <p className="output-summary">{result.summary}</p>
          {colorSwatches.length > 0 && (
            <div className="output-swatch-line" aria-label="Synthesized colour tokens">
              {colorSwatches.slice(0, 6).map((sw) => (
                <span key={sw.token} className="output-swatch-item">
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <rect width="10" height="10" rx="2.5" fill={sw.value.trim()} stroke="currentColor" strokeOpacity="0.22" />
                  </svg>
                  <span className="mono">{sw.value.trim()}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="output-actions">
          <div className="format-switcher" role="tablist" aria-label="Prompt output format">
            {(
              [
                ["master", "Master"],
                ["xml", "XML"],
                ["design-md", "DESIGN.md"],
                ["agents-md", "AGENTS.md"],
              ] as Array<[ExportFormat, string]>
            ).map(([fmt, lbl]) => (
              <button
                type="button"
                role="tab"
                aria-selected={exportFormat === fmt}
                key={fmt}
                onClick={() => setExportFormat(fmt)}
                className={`format-btn ${exportFormat === fmt ? "active" : ""}`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="output-secondary-actions">
            <button
              type="button"
              className={`btn-secondary ${savedFlash ? "btn-confirmed" : ""}`}
              onClick={triggerSave}
            >
              {savedFlash ? <Check size={15} /> : <BookMarked size={15} />}
              <span>{savedFlash ? "Saved" : "Save"}</span>
            </button>
            <button type="button" className="btn-secondary" onClick={onDownloadMarkdown}>
              <Download size={15} />
              <span>Export .md</span>
            </button>
            <button
              type="button"
              className={`btn-primary ${copiedKey === "header-copy" ? "btn-copied" : ""}`}
              onClick={() =>
                triggerCopy(
                  formattedPrompt,
                  "header-copy",
                  `Copied ${exportFormat === "master" ? "master prompt" : exportFormat}`
                )
              }
            >
              {copiedKey === "header-copy" ? <Check size={15} /> : <Copy size={15} />}
              <span>{copiedKey === "header-copy" ? "Copied" : "Copy prompt"}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="output-body">
        <div className="tab-pane">
          {result.briefNotice && (
            <div className="brief-guidance-banner" role="status">
              <Info size={15} />
              <span>{result.briefNotice}</span>
            </div>
          )}

          <div className="refiner-bar">
            <div className="refiner-chips">
              <span className="refiner-label">
                <SlidersHorizontal size={13} />
                <span>Refine master prompt</span>
              </span>
              {refinementButtons.map((item) => {
                const isApplied = result.masterPrompt.includes(item.heading);
                const cleanText = item.label.replace(/^\+\s*/, "");
                return (
                  <button
                    type="button"
                    key={item.action}
                    aria-pressed={isApplied}
                    className={`refine-btn ${isApplied ? "applied" : ""}`}
                    onClick={() => onRefine(item.action)}
                  >
                    {isApplied && <Check size={12} />}
                    <span>{isApplied ? cleanText : item.label}</span>
                  </button>
                );
              })}
            </div>
            <form className="refiner-custom-form" onSubmit={submitCustomRefine}>
              <input
                type="text"
                value={customRefine}
                onChange={(e) => setCustomRefine(e.target.value)}
                placeholder={
                  effectiveGoal === "study"
                    ? "Add study constraint (e.g. 'Focus on multiple-choice timing' or 'Include formulas')..."
                    : "Add constraint or requirement (e.g. 'Use Postgres auth' or 'Keep mobile minimalist')..."
                }
                aria-label="Add custom refinement directive"
              />
              <button type="submit" disabled={!customRefine.trim()}>
                <Wand2 size={13} />
                <span>Apply</span>
              </button>
            </form>
          </div>

          <div className="prompt-surface">
            <div className="prompt-surface-bar">
              <span className="mono">
                {exportFormat === "master"
                  ? `COMPLETE MASTER PROMPT · ${target.toUpperCase()}`
                  : exportFormat === "xml"
                  ? "STRUCTURED XML PROMPT"
                  : exportFormat.toUpperCase()}
              </span>
              <div className="prompt-surface-actions">
                {activeFreeTool?.launchUrl && (
                  <a
                    href={activeFreeTool.launchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="copy-inline-btn"
                    onClick={() =>
                      triggerCopy(formattedPrompt, "surface-copy", `Copied for ${activeFreeTool.name}`)
                    }
                  >
                    <span>Copy &amp; Open {activeFreeTool.name.split(" ")[0]}</span>
                    <ExternalLink size={13} />
                  </a>
                )}
                <button
                  type="button"
                  className={`copy-inline-btn ${copiedKey === "surface-copy" ? "copied" : ""}`}
                  onClick={() => triggerCopy(formattedPrompt, "surface-copy", "Copied to clipboard")}
                >
                  {copiedKey === "surface-copy" ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedKey === "surface-copy" ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>
            <motion.pre
              key={exportFormat}
              ref={codePreRef}
              initial={{ opacity: 0.72, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, ease: "easeOut" }}
              className="prompt-code"
            >
              {formattedPrompt}
            </motion.pre>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
