"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Layers,
  Search,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { PROMPT_TEMPLATES } from "@/lib/templates";
import type { GoalCategory, PromptTemplate } from "@/lib/types";

type Props = {
  onUseTemplate: (template: PromptTemplate, autoGenerate?: boolean) => void;
};

const FILTERS: Array<{ id: "all" | GoalCategory; label: string }> = [
  { id: "all", label: "All Blueprints" },
  { id: "build", label: "Build & Code" },
  { id: "study", label: "Study & Revise" },
  { id: "design", label: "Design & Visual" },
  { id: "write", label: "Write & Plan" },
];

const WORLD_CLASS: Record<GoalCategory, string> = {
  build: "world-indigo",
  study: "world-emerald",
  design: "world-coral",
  write: "world-amber",
};

export default function TemplatesView({ onUseTemplate }: Props) {
  const [filter, setFilter] = useState<"all" | GoalCategory>("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROMPT_TEMPLATES.filter((t) => {
      if (filter !== "all" && t.goal !== filter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.categoryLabel.toLowerCase().includes(q) ||
        t.audience.toLowerCase().includes(q) ||
        t.deliverables.some((d) => d.toLowerCase().includes(q)) ||
        t.idea.toLowerCase().includes(q)
      );
    });
  }, [filter, query]);

  return (
    <div className="section-page section-templates">
      <header className="section-banner banner-purple">
        <div className="section-banner-copy">
          <span className="section-kicker">Templates · Prompt Blueprints</span>
          <h1>Detailed Prompt Blueprints</h1>
          <p>
            Inspect full structural deliverables, prompt guardrails, and starter briefs — load into Studio to customize or compile immediately.
          </p>
        </div>

        <div className="templates-toolbar">
          <div className="templates-filter-bar" role="tablist" aria-label="Template categories">
            {FILTERS.map((f) => (
              <button
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`filter-tab ${filter === f.id ? "active" : ""}`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="templates-search">
            <Search size={15} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search blueprints, audiences, skills..."
              aria-label="Search templates"
            />
          </div>
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className="library-empty">
          <p>No prompt blueprints match &ldquo;{query}&rdquo;.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="templates-grid-large">
          {filtered.map((tpl) => {
            const isExpanded = expandedId === tpl.id;
            return (
              <article key={tpl.id} className={`template-card-xl ${WORLD_CLASS[tpl.goal]}`}>
                <div className="tpl-xl-accent-bar" aria-hidden="true" />

                <div className="tpl-xl-head">
                  <div className="tpl-xl-meta">
                    <span className="tpl-xl-cat">{tpl.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tpl.audience}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tpl.target}</span>
                  </div>
                  <h2>{tpl.title}</h2>
                  <p className="tpl-xl-desc">{tpl.description}</p>
                </div>

                <div className="tpl-xl-specs">
                  <div>
                    <span>Stack / Method</span>
                    <strong>{tpl.framework}</strong>
                  </div>
                  <div>
                    <span>Rigor Depth</span>
                    <strong>{tpl.depth}</strong>
                  </div>
                  <div>
                    <span>Spatial / Motion</span>
                    <strong>
                      {tpl.motion}
                      {tpl.threeD ? " + 3D" : ""}
                    </strong>
                  </div>
                </div>

                <div className="tpl-xl-columns">
                  <div className="tpl-xl-col">
                    <div className="tpl-col-title">
                      <Layers size={14} />
                      <span>Included Deliverables</span>
                    </div>
                    <ul>
                      {tpl.deliverables.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="tpl-xl-col">
                    <div className="tpl-col-title">
                      <ShieldCheck size={14} />
                      <span>Enforced Guardrails</span>
                    </div>
                    <ul>
                      {tpl.rules.map((rule) => (
                        <li key={rule}>{rule}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="tpl-xl-brief-box">
                  <button
                    type="button"
                    className="tpl-brief-toggle"
                    aria-expanded={isExpanded}
                    onClick={() => setExpandedId(isExpanded ? null : tpl.id)}
                  >
                    <span>Starter Brief Preview</span>
                    {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  </button>
                  {isExpanded ? (
                    <p className="tpl-brief-full">{tpl.idea}</p>
                  ) : (
                    <p className="tpl-brief-snippet">{tpl.idea}</p>
                  )}
                </div>

                <div className="tpl-xl-actions">
                  <button
                    type="button"
                    className="btn-secondary tpl-btn-custom"
                    onClick={() => onUseTemplate(tpl, false)}
                  >
                    <span>Customize in Studio</span>
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    className="tpl-btn-instant"
                    onClick={() => onUseTemplate(tpl, true)}
                  >
                    <Zap size={14} />
                    <span>Instant Compile</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
