"use client";

import {
  Check,
  Cpu,
  Download,
  ExternalLink,
  Moon,
  RotateCcw,
  Shield,
  Sliders,
  Sun,
  Trash2,
  Type,
} from "lucide-react";
import {
  DEFAULT_SETTINGS,
  FREE_AI_TOOLS,
  GEMINI_MODELS,
} from "@/lib/settings";
import type { ExportFormat, GoalCategory, StudioSettings } from "@/lib/types";

type Props = {
  settings: StudioSettings;
  serverConfigured: boolean;
  historyCount: number;
  savedCount: number;
  onUpdate: (patch: Partial<StudioSettings>) => void;
  onResetDefaults: () => void;
  onExportWorkspace: () => void;
  onClearHistory: () => void;
  onApplyFreeToolTarget: (toolId: StudioSettings["freeAiTool"]) => void;
};

export default function SettingsView({
  settings,
  serverConfigured,
  historyCount,
  savedCount,
  onUpdate,
  onResetDefaults,
  onExportWorkspace,
  onClearHistory,
  onApplyFreeToolTarget,
}: Props) {
  return (
    <div className="section-page section-settings">
      <header className="section-banner banner-purple">
        <div className="section-banner-copy">
          <span className="section-kicker">Settings · Studio Configuration</span>
          <h1>AI Models, Free Tools &amp; Font Lab</h1>
          <p>
            Configure your active prompt synthesis engine, select zero-cost AI targets, tune live UI &amp; code typography, and switch themes.
          </p>
        </div>

        <div className="settings-banner-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() =>
              onUpdate({ theme: settings.theme === "dark" ? "light" : "dark" })
            }
          >
            {settings.theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
            <span>{settings.theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}</span>
          </button>

          <button type="button" className="btn-secondary" onClick={onResetDefaults}>
            <RotateCcw size={15} />
            <span>Reset Defaults</span>
          </button>
        </div>
      </header>

      <div className="settings-grid">
        {/* 1. AI ENGINE & SERVER PROXY ROUTING */}
        <section className="settings-panel">
          <div className="settings-panel-head">
            <Cpu size={18} />
            <div>
              <h2>AI Model &amp; Synthesis Engine</h2>
              <p>Choose between KIMPTO&apos;s zero-cost offline compiler or Gemini multimodal synthesis.</p>
            </div>
          </div>

          <div className="settings-field">
            <label>Primary Synthesis Mode</label>
            <div className="settings-choice-row">
              <button
                type="button"
                className={`choice-tile ${settings.enginePreference === "local" ? "active" : ""}`}
                onClick={() => onUpdate({ enginePreference: "local" })}
              >
                <strong>Local Prompt Compiler</strong>
                <span>100% Free · Instant · Runs locally with Canvas Pixel Vision</span>
              </button>
              <button
                type="button"
                className={`choice-tile ${settings.enginePreference === "gemini" ? "active" : ""}`}
                onClick={() => onUpdate({ enginePreference: "gemini" })}
              >
                <strong>Gemini Multimodal Proxy</strong>
                <span>Deep multimodal vision + reasoning via server `/api/generate`</span>
              </button>
            </div>
          </div>

          <div className="settings-field">
            <label htmlFor="gemini-model-select">Gemini Model (Server Proxy)</label>
            <select
              id="gemini-model-select"
              value={settings.geminiModel}
              onChange={(e) => onUpdate({ geminiModel: e.target.value })}
            >
              {GEMINI_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} — {m.note}
                </option>
              ))}
            </select>
          </div>

          <div className="settings-security-card">
            <div className="security-card-top">
              <Shield size={16} />
              <strong>Server-Side API Key Security (`/api/generate`)</strong>
              <span className={`conn-label ${serverConfigured ? "ready" : "local-only"}`}>
                {serverConfigured ? "Server key detected" : "Local fallback ready"}
              </span>
            </div>
            <p>
              To protect credentials, API keys are never typed or stored in browser UI fields. Configure <code>GEMINI_API_KEY</code> and optional <code>GEMINI_MODEL</code> inside your server <code>.env</code> environment file and restart the runtime.
            </p>
            <pre className="mono env-snippet">{`GEMINI_API_KEY=your_server_key_here\nGEMINI_MODEL=${settings.geminiModel}`}</pre>
          </div>

          <div className="settings-switch-list">
            <div className="switch-row">
              <div>
                <strong>Auto-fallback to Local Compiler</strong>
                <span className="switch-sub">Automatically compile locally if server AI is unreachable or key is unset</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoFallback}
                className={`switch-btn ${settings.autoFallback ? "on" : ""}`}
                onClick={() => onUpdate({ autoFallback: !settings.autoFallback })}
              >
                <span />
              </button>
            </div>
          </div>
        </section>

        {/* 2. FREE & OPEN AI TOOLS PICKER */}
        <section className="settings-panel">
          <div className="settings-panel-head">
            <Sliders size={18} />
            <div>
              <h2>Free &amp; Open AI Tools</h2>
              <p>Pick your preferred free AI destination to auto-tune Studio prompt formatting and target directives.</p>
            </div>
          </div>

          <div className="free-tools-list">
            {FREE_AI_TOOLS.map((tool) => {
              const selected = settings.freeAiTool === tool.id;
              return (
                <div
                  key={tool.id}
                  className={`free-tool-row ${selected ? "selected" : ""}`}
                >
                  <button
                    type="button"
                    className="free-tool-select"
                    onClick={() => onApplyFreeToolTarget(tool.id)}
                  >
                    <div className="free-tool-head">
                      <strong>{tool.name}</strong>
                      <span className="free-tool-badge">{tool.badge}</span>
                    </div>
                    <p>{tool.description}</p>
                    <span className="free-tool-for">Best for: {tool.bestFor}</span>
                  </button>

                  {tool.launchUrl && (
                    <a
                      href={tool.launchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="free-tool-ext"
                      title={`Open ${tool.name} in a new tab`}
                    >
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              );
            })}
          </div>

          {settings.freeAiTool === "ollama" && (
            <div className="ollama-box">
              <div className="controls-grid">
                <div className="settings-field">
                  <label htmlFor="ollama-endpoint">Local Ollama URL</label>
                  <input
                    id="ollama-endpoint"
                    type="url"
                    value={settings.localEndpoint}
                    onChange={(e) => onUpdate({ localEndpoint: e.target.value })}
                    placeholder="http://localhost:11434"
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="ollama-model">Preferred Open Model Tag</label>
                  <input
                    id="ollama-model"
                    type="text"
                    value={settings.localOllamaModel}
                    onChange={(e) => onUpdate({ localOllamaModel: e.target.value })}
                    placeholder="qwen2.5-coder:14b"
                  />
                </div>
              </div>
            </div>
          )}
        </section>

        {/* 3. LIVE FONT & TYPOGRAPHY TUNING */}
        <section className="settings-panel">
          <div className="settings-panel-head">
            <Type size={18} />
            <div>
              <h2>Font &amp; Visual Tuning</h2>
              <p>Changes update every page and Master Prompt canvas immediately.</p>
            </div>
          </div>

          <div className="controls-grid">
            <div className="settings-field">
              <label htmlFor="display-font-select">Display / Heading Font</label>
              <select
                id="display-font-select"
                value={settings.displayFont}
                onChange={(e) =>
                  onUpdate({
                    displayFont: e.target.value as StudioSettings["displayFont"],
                  })
                }
              >
                <option value="bricolage">Bricolage Grotesque (Crisp Studio)</option>
                <option value="baloo">Baloo 2 (Playful Rounded)</option>
                <option value="outfit">Outfit (Clean Geometric)</option>
                <option value="fraunces">Fraunces (Editorial Serif)</option>
              </select>
            </div>

            <div className="settings-field">
              <label htmlFor="body-font-select">UI / Body Font</label>
              <select
                id="body-font-select"
                value={settings.bodyFont}
                onChange={(e) =>
                  onUpdate({
                    bodyFont: e.target.value as StudioSettings["bodyFont"],
                  })
                }
              >
                <option value="jakarta">Plus Jakarta Sans</option>
                <option value="dm-sans">DM Sans</option>
                <option value="manrope">Manrope</option>
              </select>
            </div>
          </div>

          <div className="controls-grid">
            <div className="settings-field">
              <label htmlFor="mono-font-select">Prompt Code / Monospace Font</label>
              <select
                id="mono-font-select"
                value={settings.monoFont}
                onChange={(e) =>
                  onUpdate({
                    monoFont: e.target.value as StudioSettings["monoFont"],
                  })
                }
              >
                <option value="jetbrains">JetBrains Mono</option>
                <option value="ibm-plex">IBM Plex Mono</option>
                <option value="fira-code">Fira Code</option>
              </select>
            </div>

            <div className="settings-field">
              <label htmlFor="radius-select">Corner Geometry</label>
              <select
                id="radius-select"
                value={settings.radiusStyle}
                onChange={(e) =>
                  onUpdate({
                    radiusStyle: e.target.value as StudioSettings["radiusStyle"],
                  })
                }
              >
                <option value="sharp">Sharp Technical (8px)</option>
                <option value="balanced">Balanced Studio (16px)</option>
                <option value="sculptural">Sculptural Soft (24px)</option>
              </select>
            </div>
          </div>

          <div className="slider-stack">
            <div className="slider-row">
              <div className="slider-top">
                <label htmlFor="base-size-range">UI Base Font Size</label>
                <span className="mono tabular-nums">{settings.baseFontSize}px</span>
              </div>
              <input
                id="base-size-range"
                type="range"
                min={13}
                max={17}
                step={0.5}
                value={settings.baseFontSize}
                onChange={(e) =>
                  onUpdate({ baseFontSize: parseFloat(e.target.value) })
                }
              />
            </div>

            <div className="slider-row">
              <div className="slider-top">
                <label htmlFor="prompt-size-range">Prompt Code Font Size</label>
                <span className="mono tabular-nums">{settings.promptFontSize}px</span>
              </div>
              <input
                id="prompt-size-range"
                type="range"
                min={11.5}
                max={16}
                step={0.5}
                value={settings.promptFontSize}
                onChange={(e) =>
                  onUpdate({ promptFontSize: parseFloat(e.target.value) })
                }
              />
            </div>

            <div className="slider-row">
              <div className="slider-top">
                <label htmlFor="prompt-lh-range">Prompt Line Spacing</label>
                <span className="mono tabular-nums">{settings.promptLineHeight.toFixed(2)}</span>
              </div>
              <input
                id="prompt-lh-range"
                type="range"
                min={1.45}
                max={1.95}
                step={0.05}
                value={settings.promptLineHeight}
                onChange={(e) =>
                  onUpdate({ promptLineHeight: parseFloat(e.target.value) })
                }
              />
            </div>
          </div>

          <div className="font-preview-card">
            <span className="preview-label">Live Typography Sample</span>
            <h3>Master Build &amp; Study Architecture</h3>
            <p>
              Clean legibility across desktop and mobile canvases, paired with structured prompt output.
            </p>
            <pre className="mono preview-code">{`## 1. Visual & Design Tokens\n- Canvas: #FCFAFE | Accent: #503A68\n- Display: ${settings.displayFont} (${settings.promptFontSize}px)`}</pre>
          </div>
        </section>

        {/* 4. STUDIO WORKFLOW DEFAULTS & WORKSPACE STORAGE */}
        <section className="settings-panel">
          <div className="settings-panel-head">
            <Check size={18} />
            <div>
              <h2>Workflow Defaults &amp; Data</h2>
              <p>Control default modes, export structure, and browser-stored history.</p>
            </div>
          </div>

          <div className="controls-grid">
            <div className="settings-field">
              <label htmlFor="default-goal-select">Default Studio Category</label>
              <select
                id="default-goal-select"
                value={settings.defaultGoal}
                onChange={(e) =>
                  onUpdate({ defaultGoal: e.target.value as GoalCategory })
                }
              >
                <option value="build">Build &amp; Code</option>
                <option value="study">Study &amp; Revise</option>
                <option value="design">Design &amp; Visual</option>
                <option value="write">Write &amp; Plan</option>
              </select>
            </div>

            <div className="settings-field">
              <label htmlFor="default-format-select">Default Prompt Format</label>
              <select
                id="default-format-select"
                value={settings.defaultExportFormat}
                onChange={(e) =>
                  onUpdate({
                    defaultExportFormat: e.target.value as ExportFormat,
                  })
                }
              >
                <option value="master">Master Prompt (Markdown)</option>
                <option value="xml">Structured XML</option>
                <option value="design-md">DESIGN.md</option>
                <option value="agents-md">AGENTS.md</option>
              </select>
            </div>
          </div>

          <div className="settings-switch-list">
            <div className="switch-row">
              <div>
                <strong>Evaluate 3D / Spatial scenes by default</strong>
                <span className="switch-sub">Pre-enables Three.js / 3D evaluation for Build &amp; Design prompts</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.defaultThreeD}
                className={`switch-btn ${settings.defaultThreeD ? "on" : ""}`}
                onClick={() => onUpdate({ defaultThreeD: !settings.defaultThreeD })}
              >
                <span />
              </button>
            </div>

            <div className="switch-row">
              <div>
                <strong>Auto-record runs in History</strong>
                <span className="switch-sub">Keep recent compilations in browser storage ({historyCount} stored)</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.autoSaveHistory}
                className={`switch-btn ${settings.autoSaveHistory ? "on" : ""}`}
                onClick={() => onUpdate({ autoSaveHistory: !settings.autoSaveHistory })}
              >
                <span />
              </button>
            </div>
          </div>

          <div className="settings-data-bar">
            <div className="data-summary tabular-nums">
              <span>{historyCount} History entries</span>
              <span aria-hidden="true">·</span>
              <span>{savedCount} Saved prompts</span>
            </div>

            <div className="data-actions">
              <button type="button" className="btn-secondary" onClick={onExportWorkspace}>
                <Download size={14} />
                <span>Backup JSON</span>
              </button>
              <button
                type="button"
                className="btn-danger"
                onClick={onClearHistory}
                disabled={historyCount === 0}
              >
                <Trash2 size={14} />
                <span>Clear History</span>
              </button>
            </div>
          </div>

          <p className="settings-footnote">
            Default font sizes: {DEFAULT_SETTINGS.baseFontSize}px UI / {DEFAULT_SETTINGS.promptFontSize}px prompt. All settings stay private in your browser.
          </p>
        </section>
      </div>
    </div>
  );
}
