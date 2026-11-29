"use client";

import { ChangeEvent, DragEvent, useEffect, useMemo, useRef, useState } from "react";
import { buildLocalDraft } from "@/lib/prompt-engine";
import type { BuildTarget, HistoryEntry, InputMode, PromptPackage } from "@/lib/types";

type RefImage = { id: string; name: string; mimeType: string; base64: string; preview: string; size: number };
type NavKey = "studio" | "history" | "library";
type OutputTab = "master" | "visual" | "motion" | "build" | "qa";

const TARGETS: BuildTarget[] = ["Claude Code", "Cursor", "Lovable", "Bolt", "v0", "Replit Agent", "Windsurf", "OpenAI Codex", "Google AI Studio", "Universal"];
const FRAMEWORKS = ["Next.js + React + Tailwind CSS", "React + Vite + Tailwind CSS", "HTML + CSS + JavaScript", "Vue + Tailwind CSS", "SvelteKit", "Astro", "Three.js + vanilla JavaScript", "Existing project — inspect first"];
const EXAMPLES = [
  { tag: "3D / immersive", title: "A spatial product launch", text: "Build an immersive launch website for a premium electric motorcycle. The opening screen has a dramatic studio-lit 3D motorcycle in the centre, subtle camera orbit, scroll-led storytelling, technical specification sections and a configurator. It should feel premium, precise and cinematic, not like a generic automotive template." },
  { tag: "Editorial / motion", title: "A creative studio portfolio", text: "Create an award-level digital portfolio for an independent creative studio. Use oversized editorial typography, a restrained monochrome palette, asymmetric project cards, image reveals, horizontal scroll storytelling and a distinctive contact finale. Make the site feel tactile and art-directed." },
  { tag: "Product / SaaS", title: "An AI analytics platform", text: "Design a premium website for an AI-powered music intelligence platform. It needs a strong product hero, interactive analytics preview, artist discovery workflow, market insights, pricing, customer proof and clear conversion paths. Use a refined dark interface with vivid chart accents and polished data visualisations." },
  { tag: "Commerce / 3D", title: "An interactive food experience", text: "Build a restaurant website where customers assemble a meal on a 3D plate. Ingredients should appear as the user selects them, arrange themselves naturally on the plate, update the order summary and lead into a clear checkout experience. Make it accessible and fast on mobile, with a lightweight 3D fallback." }
];

const ICON_PATHS: Record<string, string> = {
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 15l1 2.5 2.5 1-2.5 1L19 22l-1-2.5-2.5-1 2.5-1L19 15Z",
  bulb: "M9 18h6m-5 4h4m-2-20a7 7 0 0 0-4 12.7c.6.5 1 1.1 1 2.3h6c0-1.2.4-1.8 1-2.3A7 7 0 0 0 12 2Z",
  image: "M4 5h16v14H4zM8 10h.01M20 15l-5-5-7 8",
  layers: "m12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5",
  clock: "M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22.5v-17ZM4 18.5A2.5 2.5 0 0 1 6.5 16H20",
  plus: "M12 5v14m-7-7h14",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  upload: "M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4",
  close: "m18 6-12 12M6 6l12 12",
  copy: "M8 8V4h12v12h-4M4 8h12v12H4z",
  download: "M12 3v12m-5-5 5 5 5-5M4 20h16",
  check: "m5 12 4 4L19 6",
  chevron: "m9 18 6-6-6-6",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-6v2m0 16v2m10-10h-2M4 12H2m17.1-7.1-1.4 1.4M6.3 17.7l-1.4 1.4m14.2 0-1.4-1.4M6.3 6.3 4.9 4.9",
  wand: "m15 4 5 5M3 21l3.5-.8L19 7.7 16.3 5 3.8 17.5 3 21Zm8-15 1-3 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z",
  external: "M14 4h6v6m0-6-9 9M18 13v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h6",
  code: "m8 8-4 4 4 4m8-8 4 4-4 4m-3-11-2 14",
  monitor: "M3 4h18v13H3zM8 21h8m-4-4v4",
  rotate: "M20 7v5h-5M4 17v-5h5m-3.1-3A7 7 0 0 1 18 7l2 5M4 12l2 5a7 7 0 0 0 12.1 2",
  menu: "M4 6h16M4 12h16M4 18h16",
  trash: "M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  file: "M6 3h8l4 4v14H6zM14 3v5h5M9 13h6m-6 4h6",
  checkCircle: "M21 11.1V12a9 9 0 1 1-5.3-8.2M21 4 11 14l-3-3"
};

function Icon({ name, size = 18, strokeWidth = 1.8 }: { name: string; size?: number; strokeWidth?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ICON_PATHS[name] || ICON_PATHS.spark}/></svg>;
}

function uid() { return Math.random().toString(36).slice(2, 10); }

async function compressImage(file: File): Promise<RefImage> {
  if (!file.type.startsWith("image/")) throw new Error(`${file.name} is not an image.`);
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Use a PNG, JPEG or WebP image.");
  const bitmap = await createImageBitmap(file);
  const maxEdge = 1600;
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not process this image.");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  let blob: Blob | null = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", 0.84));
  if (!blob) throw new Error("Could not compress this image.");
  let quality = 0.84;
  while (blob.size > 1_050_000 && quality > 0.42) {
    quality -= 0.08;
    blob = await new Promise(resolve => canvas.toBlob(resolve, "image/webp", quality));
    if (!blob) break;
  }
  if (!blob || blob.size > 1_050_000) throw new Error("This image is too large after compression. Try a smaller screenshot.");
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Image read failed."));
    reader.onerror = () => reject(new Error("Image read failed."));
    reader.readAsDataURL(blob!);
  });
  return {
    id: uid(), name: file.name, mimeType: "image/webp", base64: dataUrl.split(",")[1],
    preview: dataUrl, size: blob.size
  };
}

function toMarkdown(result: PromptPackage) {
  return `# ${result.title}\n\n${result.summary}\n\n## Master build prompt\n\n${result.masterPrompt}\n\n## Visual analysis\n\n${result.visualRead.map(x => `- ${x}`).join("\n")}\n\n## Design tokens\n\n${result.designTokens.map(x => `- **${x.token}:** ${x.value} — ${x.rationale}`).join("\n")}\n\n## Page architecture\n\n${result.pageArchitecture.map(x => `### ${x.section}\n${x.purpose}\n\nLayout: ${x.layout}\n\n${x.keyDetails}`).join("\n\n")}\n\n## Interactions\n\n${result.interactionMap.map(x => `- **${x.trigger}:** ${x.behaviour} Implementation: ${x.implementation}`).join("\n")}\n\n## Motion plan\n\n${result.motionPlan.map(x => `- ${x}`).join("\n")}\n\n## 3D plan\n\n${result.threeDPlan.map(x => `- ${x}`).join("\n")}\n\n## Asset plan\n\n${result.assetPlan.map(x => `- **${x.asset}:** ${x.role} ${x.direction}`).join("\n")}\n\n## Build sequence\n\n${result.buildSequence.map((x, i) => `${i + 1}. ${x}`).join("\n")}\n\n## Acceptance criteria\n\n${result.acceptanceCriteria.map(x => `- [ ] ${x}`).join("\n")}\n\n## Assumptions\n\n${result.assumptions.map(x => `- ${x}`).join("\n")}\n`;
}

function sectionOutput(result: PromptPackage, tab: OutputTab) {
  if (tab === "master") return result.masterPrompt;
  if (tab === "visual") return [
    "VISUAL READ", ...result.visualRead.map(x => `• ${x}`), "", "DESIGN TOKENS",
    ...result.designTokens.map(x => `• ${x.token}: ${x.value}\n  ${x.rationale}`), "", "PAGE ARCHITECTURE",
    ...result.pageArchitecture.map(x => `${x.section}\n${x.purpose}\nLayout: ${x.layout}\n${x.keyDetails}`)
  ].join("\n");
  if (tab === "motion") return ["INTERACTION MAP", ...result.interactionMap.map(x => `${x.trigger}\n${x.behaviour}\nImplementation: ${x.implementation}`), "", "MOTION PLAN", ...result.motionPlan.map(x => `• ${x}`), "", "3D PLAN", ...result.threeDPlan.map(x => `• ${x}`), "", "ASSET PLAN", ...result.assetPlan.map(x => `• ${x.asset}: ${x.role}\n  ${x.direction}`)].join("\n");
  if (tab === "build") return ["BUILD SEQUENCE", ...result.buildSequence.map((x, i) => `${i + 1}. ${x}`), "", "IMPLEMENTATION ASSUMPTIONS", ...result.assumptions.map(x => `• ${x}`)].join("\n");
  return ["ACCEPTANCE CRITERIA", ...result.acceptanceCriteria.map(x => `☐ ${x}`)].join("\n");
}

export default function Home() {
  const [nav, setNav] = useState<NavKey>("studio");
  const [mode, setMode] = useState<InputMode>("idea");
  const [idea, setIdea] = useState("");
  const [images, setImages] = useState<RefImage[]>([]);
  const [referenceIntent, setReferenceIntent] = useState("Recreate this interface faithfully");
  const [target, setTarget] = useState<BuildTarget>("Claude Code");
  const [framework, setFramework] = useState(FRAMEWORKS[0]);
  const [motion, setMotion] = useState("Cinematic");
  const [threeD, setThreeD] = useState(true);
  const [responsive, setResponsive] = useState(true);
  const [depth, setDepth] = useState("Production-ready");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState("gemini-3.8-flash");
  const [serverConfigured, setServerConfigured] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [engine, setEngine] = useState<"AI engine" | "Offline draft">("Offline draft");
  const [result, setResult] = useState<PromptPackage | null>(null);
  const [activeTab, setActiveTab] = useState<OutputTab>("master");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [library, setLibrary] = useState<HistoryEntry[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const ideaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      setHistory(JSON.parse(localStorage.getItem("kimpto_visual_history_v1") || "[]"));
      setLibrary(JSON.parse(localStorage.getItem("kimpto_visual_library_v1") || "[]"));
    } catch { /* ignore malformed local history */ }
    fetch("/api/status").then(r => r.json()).then(data => {
      setServerConfigured(Boolean(data.serverKeyConfigured));
      if (data.defaultModel) setModel(data.defaultModel);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem("kimpto_visual_history_v1", JSON.stringify(history.slice(0, 30)));
  }, [history]);
  useEffect(() => {
    try { localStorage.setItem("kimpto_visual_library_v1", JSON.stringify(library.slice(0, 50))); } catch { /* storage may be disabled */ }
  }, [library]);

  const promptText = useMemo(() => result ? sectionOutput(result, activeTab) : "", [result, activeTab]);
  const ready = mode === "idea" ? idea.trim().length >= 8 : mode === "image" ? images.length > 0 : idea.trim().length >= 8 && images.length > 0;
  const connected = serverConfigured || apiKey.trim().length > 0;

  async function addFiles(fileList: FileList | File[]) {
    setError("");
    const accepted = Array.from(fileList).slice(0, 2 - images.length);
    if (!accepted.length) { setNotice("You can attach up to two reference images."); return; }
    const next: RefImage[] = [];
    for (const file of accepted) {
      try { next.push(await compressImage(file)); }
      catch (e) { setError(e instanceof Error ? e.message : "Image processing failed."); }
    }
    setImages(prev => [...prev, ...next].slice(0, 2));
    if (next.length) setNotice(`${next.length} reference image${next.length > 1 ? "s" : ""} added.`);
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files) void addFiles(event.target.files);
    event.target.value = "";
  }
  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault(); setDragging(false);
    if (event.dataTransfer.files) void addFiles(event.dataTransfer.files);
  }

  async function generate() {
    setError(""); setNotice("");
    if (!ready) {
      setError(mode === "image" ? "Add a screenshot or design reference to continue." : mode === "combined" ? "Add both a written idea and at least one reference image." : "Describe your idea in a little more detail.");
      return;
    }
    setBusy(true);
    try {
      let nextResult: PromptPackage;
      let nextEngine: "AI engine" | "Offline draft" = "AI engine";
      if (!connected) {
        nextResult = buildLocalDraft({ mode, idea, target, framework, motion, threeD, responsive, depth, additionalNotes, imageNames: mode === "idea" ? [] : images.map(x => x.name), referenceIntent });
        nextEngine = "Offline draft";
        setNotice(images.length ? "Offline draft created. Connect Gemini to analyse the image pixels and extract the actual visual design." : "Offline draft created. Connect Gemini for deeper reasoning and agent-specific prompt engineering.");
      } else {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            mode, idea, target, framework, motion, threeD, responsive, depth, additionalNotes, referenceIntent,
            apiKey: apiKey.trim() || undefined, model,
            images: (mode === "idea" ? [] : images).map(({ name, mimeType, base64 }) => ({ name, mimeType, base64 }))
          })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || `Generation failed (${response.status}).`);
        nextResult = data.result as PromptPackage;
        nextEngine = "AI engine";
        if (!nextResult?.masterPrompt) throw new Error("The response did not contain a complete master prompt.");
        setNotice(`Analysed with ${data.model || model}. Your build specification is ready.`);
      }
      setResult(nextResult);
      setEngine(nextEngine);
      setActiveTab("master");
      const entry: HistoryEntry = { id: uid(), title: nextResult.title || "Untitled prompt", mode, target, createdAt: Date.now(), result: nextResult };
      setHistory(prev => [entry, ...prev].slice(0, 30));
      setNav("studio");
      setTimeout(() => document.getElementById("output-panel")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong while generating the prompt.");
    } finally { setBusy(false); }
  }

  function copyText(value: string) {
    navigator.clipboard?.writeText(value).then(() => setNotice("Copied to clipboard.")).catch(() => setError("Clipboard access was blocked by the browser."));
  }
  function downloadMarkdown() {
    if (!result) return;
    const blob = new Blob([toMarkdown(result)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${(result.title || "kimpto-prompt").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}.md`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    setNotice("Markdown brief downloaded.");
  }
  function saveCurrent() {
    if (!result) return;
    const exists = library.some(x => x.result.masterPrompt === result.masterPrompt);
    if (exists) { setNotice("This prompt is already in your library."); return; }
    const entry: HistoryEntry = { id: uid(), title: result.title, mode, target, createdAt: Date.now(), result };
    setLibrary(prev => [entry, ...prev].slice(0, 50)); setNotice("Saved to your library.");
  }
  function loadEntry(entry: HistoryEntry) {
    setResult(entry.result); setTarget(entry.target); setMode(entry.mode); setActiveTab("master"); setNav("studio"); setError("");
    setTimeout(() => document.getElementById("output-panel")?.scrollIntoView({ behavior: "smooth" }), 100);
  }
  function startNew() {
    setIdea(""); setImages([]); setResult(null); setError(""); setNotice(""); setMode("idea"); setNav("studio"); ideaRef.current?.focus();
  }
  function removeHistory(id: string) { setHistory(prev => prev.filter(x => x.id !== id)); }
  function removeLibrary(id: string) { setLibrary(prev => prev.filter(x => x.id !== id)); }
  function useExample(example: typeof EXAMPLES[number]) { setMode("idea"); setIdea(example.text); setImages([]); setNav("studio"); setResult(null); setNotice(`Loaded example: ${example.title}`); setTimeout(() => ideaRef.current?.focus(), 50); }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={startNew} aria-label="KIMPTO home">
          <span className="brand-mark">K</span>
          <span className="brand-word">KIMPTO</span>
          <span className="brand-version">STUDIO</span>
        </button>
        <div className="side-caption">WORKSPACE</div>
        <nav className="side-nav" aria-label="Workspace navigation">
          <button className={nav === "studio" ? "nav-item active" : "nav-item"} onClick={() => setNav("studio")}><Icon name="spark" size={17}/> <span>Prompt studio</span><span className="nav-dot"/></button>
          <button className={nav === "history" ? "nav-item active" : "nav-item"} onClick={() => setNav("history")}><Icon name="clock" size={17}/> <span>History</span><span className="nav-count">{history.length}</span></button>
          <button className={nav === "library" ? "nav-item active" : "nav-item"} onClick={() => setNav("library")}><Icon name="book" size={17}/> <span>Saved prompts</span><span className="nav-count">{library.length}</span></button>
        </nav>
        <button className="new-prompt" onClick={startNew}><Icon name="plus" size={16}/> New prompt</button>
        <div className="side-divider"/>
        <div className="side-caption example-caption">START WITH AN EXAMPLE</div>
        <div className="example-list">
          {EXAMPLES.map((ex, i) => <button className="side-example" key={ex.title} onClick={() => useExample(ex)}><span className={`example-dot dot-${i}`}/><span><strong>{ex.title}</strong><small>{ex.tag}</small></span><Icon name="chevron" size={14}/></button>)}
        </div>
        <div className="sidebar-spacer"/>
        <div className="side-engine-card">
          <div className="engine-row"><span className={connected ? "status-led online" : "status-led"}/><span>{connected ? "AI engine connected" : "Offline draft mode"}</span></div>
          <p>{connected ? "Gemini multimodal analysis is ready." : "Connect a Gemini key for visual analysis."}</p>
          <button onClick={() => setShowSettings(true)}>{connected ? "Engine settings" : "Connect engine"} <Icon name="arrow" size={13}/></button>
        </div>
        <div className="sidebar-foot"><span className="privacy-lock">⌑</span> Keys stay in this session · No account required</div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="crumb"><span>Workspace</span><Icon name="chevron" size={13}/><strong>{nav === "studio" ? "Prompt studio" : nav === "history" ? "History" : "Saved prompts"}</strong></div>
          <div className="top-actions">
            <span className="connection"><span className={connected ? "status-led online" : "status-led"}/>{connected ? "Connected" : "Offline"}</span>
            <button className="settings-button" onClick={() => setShowSettings(true)}><Icon name="settings" size={16}/><span>Settings</span></button>
            <div className="avatar">K</div>
          </div>
        </header>

        {nav === "studio" ? (
          <div className="page-content">
            <section className="intro-row">
              <div>
                <div className="eyebrow"><span className="eyebrow-line"/> VISUAL PROMPT ENGINE</div>
                <h1>Make the idea <em>buildable.</em></h1>
                <p className="intro-copy">Describe what you imagine. Add a reference. Get the instructions your coding agent needs to build it.</p>
              </div>
              <div className="hero-orbit" aria-hidden="true"><div className="orbit-ring ring-one"/><div className="orbit-ring ring-two"/><div className="orbit-core"><Icon name="spark" size={26}/></div><span className="orbit-node node-a"/><span className="orbit-node node-b"/><span className="orbit-node node-c"/></div>
            </section>

            <div className="workspace-grid">
              <section className="builder-panel">
                <div className="panel-heading">
                  <div><span className="step-number">01</span><div><h2>Give KIMPTO your starting point</h2><p>Start with an idea, a visual, or both together.</p></div></div>
                  <span className="optional-label">INPUT</span>
                </div>
                <div className="mode-tabs" role="tablist" aria-label="Input mode">
                  <button className={mode === "idea" ? "mode-tab selected" : "mode-tab"} onClick={() => setMode("idea")}><Icon name="bulb" size={16}/> Idea</button>
                  <button className={mode === "image" ? "mode-tab selected" : "mode-tab"} onClick={() => setMode("image")}><Icon name="image" size={16}/> Image</button>
                  <button className={mode === "combined" ? "mode-tab selected" : "mode-tab"} onClick={() => setMode("combined")}><Icon name="layers" size={16}/> Idea + image</button>
                </div>
                {(mode === "idea" || mode === "combined") && <div className="idea-field-wrap">
                  <label htmlFor="idea-input">WHAT ARE WE BUILDING?</label>
                  <textarea ref={ideaRef} id="idea-input" className="idea-input" value={idea} onChange={e => setIdea(e.target.value)} placeholder="Example: I want a cinematic website for a high-end architecture studio. The homepage should feel like walking through a building, with scroll-controlled camera movement, large editorial typography and quiet transitions…" rows={6}/>
                  <div className="input-footer"><span>{idea.length.toLocaleString()} / 6,000 characters</span><button onClick={() => setIdea("")} disabled={!idea}>Clear text</button></div>
                </div>}
                {(mode === "image" || mode === "combined") && <div className="reference-area">
                  <div className="reference-label-row"><label>VISUAL REFERENCES</label><span>Up to 2 images · PNG, JPG, WEBP</span></div><div className="reference-intent-row"><label htmlFor="reference-intent">REFERENCE INTENT</label><div className="select-wrap"><select id="reference-intent" value={referenceIntent} onChange={e => setReferenceIntent(e.target.value)}><option>Recreate this interface faithfully</option><option>Use this as a visual style reference</option><option>Use this image as a real website asset</option><option>Use this as a sketch or wireframe</option></select><Icon name="chevron" size={14}/></div></div>
                  <div className={`dropzone ${dragging ? "dragging" : ""} ${images.length ? "has-images" : ""}`} onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop} onClick={() => images.length < 2 && fileRef.current?.click()} role="button" tabIndex={0} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") fileRef.current?.click(); }}>
                    {images.length === 0 ? <><div className="upload-icon"><Icon name="upload" size={20}/></div><strong>Drop your design here</strong><span>or <u>browse files</u> from your computer</span><small>Upload a screenshot, mockup, sketch or reference page</small></> : <div className="image-previews" onClick={e => e.stopPropagation()}>
                      {images.map(image => <div className="image-thumb" key={image.id}><img src={image.preview} alt={`Preview of ${image.name}`}/><div className="thumb-meta"><strong>{image.name}</strong><small>{Math.round(image.size / 1024)} KB · compressed</small></div><button className="remove-image" onClick={() => setImages(prev => prev.filter(x => x.id !== image.id))} aria-label={`Remove ${image.name}`}><Icon name="close" size={14}/></button></div>)}
                      {images.length < 2 && <button className="add-another" onClick={() => fileRef.current?.click()}><Icon name="plus" size={17}/> Add another reference</button>}
                    </div>}
                    <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={onFileChange}/>
                  </div>
                  <p className="reference-hint"><Icon name="eye" size={13}/> KIMPTO reads layout, hierarchy, colour, type, spacing and visible depth. Hidden behaviour is marked as an assumption.</p>
                </div>}
                <div className="panel-divider"/>
                <div className="quick-options">
                  <div className="quick-option"><label htmlFor="target-select">BUILD WITH</label><div className="select-wrap"><select id="target-select" value={target} onChange={e => setTarget(e.target.value as BuildTarget)}>{TARGETS.map(x => <option key={x}>{x}</option>)}</select><Icon name="chevron" size={14}/></div></div>
                  <div className="quick-option"><label htmlFor="framework-select">PREFERRED STACK</label><div className="select-wrap"><select id="framework-select" value={framework} onChange={e => setFramework(e.target.value)}>{FRAMEWORKS.map(x => <option key={x}>{x}</option>)}</select><Icon name="chevron" size={14}/></div></div>
                </div>
                <button className="advanced-toggle" onClick={() => setShowAdvanced(v => !v)}><Icon name="settings" size={15}/>{showAdvanced ? "Hide advanced direction" : "Add advanced direction"}<span>{showAdvanced ? "−" : "+"}</span></button>
                {showAdvanced && <div className="advanced-fields">
                  <div className="quick-option"><label>MOTION AMBITION</label><div className="segmented">{["Subtle", "Balanced", "Cinematic"].map(x => <button key={x} className={motion === x ? "chosen" : ""} onClick={() => setMotion(x)}>{x}</button>)}</div></div>
                  <div className="toggle-row"><div><strong>Explore real 3D</strong><small>Allow Three.js, React Three Fiber or Spline where justified.</small></div><button className={`switch ${threeD ? "on" : ""}`} onClick={() => setThreeD(v => !v)} role="switch" aria-checked={threeD}><span/></button></div>
                  <div className="toggle-row"><div><strong>Responsive specification</strong><small>Include explicit mobile, tablet and desktop behaviour.</small></div><button className={`switch ${responsive ? "on" : ""}`} onClick={() => setResponsive(v => !v)} role="switch" aria-checked={responsive}><span/></button></div>
                  <div className="quick-option"><label htmlFor="depth-select">IMPLEMENTATION DEPTH</label><div className="select-wrap"><select id="depth-select" value={depth} onChange={e => setDepth(e.target.value)}><option>Production-ready</option><option>High-fidelity prototype</option><option>Frontend only</option><option>Concept exploration</option><option>Existing codebase enhancement</option></select><Icon name="chevron" size={14}/></div></div>
                  <div className="quick-option"><label htmlFor="notes-input">OTHER REQUIREMENTS <span>OPTIONAL</span></label><textarea id="notes-input" className="notes-input" value={additionalNotes} onChange={e => setAdditionalNotes(e.target.value)} placeholder="Brand rules, required pages, existing assets, must-have interactions, technical restrictions…" rows={3}/></div>
                </div>}
                {error && <div className="alert error-alert"><Icon name="close" size={15}/><span>{error}</span></div>}
                <div className="generate-row"><div className="privacy-note"><Icon name="settings" size={13}/><span>{connected ? "Your prompt is processed with your configured Gemini key." : "Offline draft · connect an AI key for visual analysis."}</span></div><button className="generate-button" onClick={generate} disabled={busy || !ready}><span>{busy ? "Analysing your brief…" : "Generate build prompt"}</span>{busy ? <span className="spinner"/> : <Icon name="arrow" size={17}/>}</button></div>
              </section>

              <aside className="settings-column">
                <section className="spec-card">
                  <div className="spec-head"><div><span className="step-number">02</span><div><h3>Build specification</h3><p>Shape the output before it is written.</p></div></div><span className="spec-icon"><Icon name="wand" size={18}/></span></div>
                  <div className="spec-line"><span>AI coding target</span><strong>{target}</strong></div>
                  <div className="spec-line"><span>Framework</span><strong>{framework.split(" + ")[0]}</strong></div>
                  <div className="spec-line"><span>Motion level</span><strong>{motion}</strong></div>
                  <div className="spec-line"><span>3D exploration</span><strong className={threeD ? "yes-value" : "no-value"}>{threeD ? "Enabled" : "Off"}</strong></div>
                  <div className="spec-line"><span>Responsive rules</span><strong>{responsive ? "Included" : "Basic"}</strong></div>
                  <div className="spec-line"><span>Depth</span><strong>{depth}</strong></div>
                  <button className="edit-spec" onClick={() => setShowAdvanced(true)}>Edit specification <Icon name="arrow" size={13}/></button>
                </section>
                <section className="deliver-card">
                  <div className="deliver-title"><Icon name="layers" size={17}/><strong>What you will receive</strong></div>
                  {[["Master prompt", "One complete, agent-specific build instruction"], ["Visual blueprint", "Design tokens, layout and page structure"], ["Motion & 3D plan", "Interactions, scenes and performance rules"], ["Build sequence", "An ordered implementation workflow"], ["Acceptance tests", "A measurable definition of done"]].map(([a, b], i) => <div className="deliver-item" key={a}><span className="deliver-index">0{i + 1}</span><span><strong>{a}</strong><small>{b}</small></span></div>)}
                </section>
                <section className="quality-note"><div className="quality-mark"><Icon name="checkCircle" size={16}/></div><div><strong>Evidence before assumptions</strong><p>Visible design details are described as observations. Hidden states and interactions are labelled as assumptions, so your coding agent knows what it can trust.</p></div></section>
              </aside>
            </div>

            {!result && <section className="examples-section"><div className="section-heading"><div><span className="step-number">03</span><div><h2>Not sure where to begin?</h2><p>Use a direction to get started. Make it your own.</p></div></div><span className="examples-label">STARTER DIRECTIONS</span></div><div className="example-cards">{EXAMPLES.map((ex, i) => <button key={ex.title} className="example-card" onClick={() => useExample(ex)}><span className={`example-visual visual-${i}`}><span className="visual-shape"/><span className="visual-mini-line"/><span className="visual-mini-line short"/></span><span className="example-card-tag">{ex.tag}</span><strong>{ex.title}</strong><span className="example-card-arrow"><Icon name="arrow" size={15}/></span></button>)}</div></section>}

            {result && <section id="output-panel" className="output-panel">
              <div className="output-header"><div><div className="eyebrow"><span className="eyebrow-line"/> GENERATED SPECIFICATION</div><h2>{result.title}</h2><p>{result.summary}</p></div><div className="output-actions"><span className={`engine-badge ${engine === "AI engine" ? "engine-live" : "engine-offline"}`}><span className="status-led"/>{engine}</span><button className="secondary-action" onClick={saveCurrent}><Icon name="book" size={15}/> Save</button><button className="secondary-action" onClick={downloadMarkdown}><Icon name="download" size={15}/> Export .md</button></div></div>
              <div className="output-body">
                <div className="output-tabs" role="tablist" aria-label="Prompt deliverables">{([ ["master", "Master prompt"], ["visual", "Visual blueprint"], ["motion", "Motion & 3D"], ["build", "Build sequence"], ["qa", "Acceptance tests"] ] as [OutputTab, string][]).map(([key, label]) => <button key={key} onClick={() => setActiveTab(key)} className={activeTab === key ? "output-tab current" : "output-tab"}>{label}</button>)}</div>
                <div className="output-toolbar"><span><Icon name="file" size={14}/>{activeTab === "master" ? "READY-TO-PASTE PROMPT" : labelForTab(activeTab)}</span><button onClick={() => copyText(promptText)}><Icon name="copy" size={14}/> Copy this section</button></div>
                <pre className="prompt-output">{promptText}</pre>
                <div className="output-footer"><span><Icon name="checkCircle" size={14}/> Structured for {target}</span><button className="primary-copy" onClick={() => copyText(result.masterPrompt)}><Icon name="copy" size={15}/> Copy master prompt</button></div>
              </div>
              {result.assumptions.length > 0 && <div className="assumptions-strip"><strong>Assumptions to verify</strong>{result.assumptions.map((x, i) => <span key={i}>· {x}</span>)}</div>}
              <div className="next-step-row"><div><strong>Ready to build?</strong><p>Paste the master prompt into {target}, attach the same reference images, and let the agent inspect the existing project before making changes.</p></div><button onClick={() => copyText(result.masterPrompt)}>Copy for {target} <Icon name="arrow" size={15}/></button></div>
            </section>}
          </div>
        ) : (
          <div className="page-content list-page">
            <section className="list-intro"><div className="eyebrow"><span className="eyebrow-line"/> YOUR WORKSPACE</div><h1>{nav === "history" ? "Recent generations." : "Your prompt library."}</h1><p>{nav === "history" ? "Pick up where you left off. Your recent prompt packages are stored in this browser." : "Keep the build specifications you want to reuse."}</p></section>
            {(nav === "history" ? history : library).length === 0 ? <div className="empty-list"><span><Icon name={nav === "history" ? "clock" : "book"} size={25}/></span><h2>{nav === "history" ? "Nothing here yet" : "Your library is empty"}</h2><p>{nav === "history" ? "Generate your first build prompt and it will appear here." : "Save a generated prompt to keep it close."}</p><button className="generate-button" onClick={startNew}>Create a prompt <Icon name="arrow" size={16}/></button></div> : <div className="saved-grid">{(nav === "history" ? history : library).map(entry => <article className="saved-card" key={entry.id}><div className="saved-card-top"><span className="saved-type">{entry.mode === "combined" ? "IDEA + IMAGE" : entry.mode.toUpperCase()}</span><button className="delete-entry" onClick={() => nav === "history" ? removeHistory(entry.id) : removeLibrary(entry.id)} aria-label="Delete entry"><Icon name="trash" size={15}/></button></div><h3>{entry.title}</h3><p>{entry.result.summary}</p><div className="saved-meta"><span>{entry.target}</span><span>{new Date(entry.createdAt).toLocaleDateString()}</span></div><button className="open-entry" onClick={() => loadEntry(entry)}>Open prompt <Icon name="arrow" size={14}/></button></article>)}</div>}
          </div>
        )}
        <footer className="page-foot"><span>© 2026 KIMPTO Studio</span><span>Built for ideas that deserve better than a generic template.</span><button onClick={() => setShowSettings(true)}>Engine settings</button></footer>
      </main>

      {showSettings && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setShowSettings(false); }}><section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title"><div className="modal-head"><div><span className="eyebrow"><span className="eyebrow-line"/> CONNECTION</span><h2 id="settings-title">AI engine settings</h2><p>Connect Gemini for real screenshot and design analysis.</p></div><button className="modal-close" onClick={() => setShowSettings(false)} aria-label="Close settings"><Icon name="close" size={17}/></button></div><div className="settings-status"><span className={connected ? "status-led online" : "status-led"}/><div><strong>{connected ? "Gemini connection available" : "No AI key connected"}</strong><small>{serverConfigured ? "A server-side key is configured for this deployment." : "Add a server key in Vercel or enter a temporary key below."}</small></div></div><label className="setting-label" htmlFor="gemini-key">GEMINI API KEY</label><input id="gemini-key" className="setting-input" type="password" autoComplete="off" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="Paste your Gemini API key"/><p className="setting-help">Get a key from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">Google AI Studio <Icon name="external" size={11}/></a>. A key entered here is kept in memory only, not localStorage. It is sent to this app's server route over HTTPS, then used for the Gemini request.</p><label className="setting-label" htmlFor="gemini-model">MODEL ID</label><input id="gemini-model" className="setting-input" value={model} onChange={e => setModel(e.target.value)} placeholder="gemini-3.8-flash"/><p className="setting-help">The default model can be changed here for this session, or through the <code>GEMINI_MODEL</code> deployment variable.</p><div className="modal-actions"><button className="secondary-action" onClick={() => { setApiKey(""); setNotice("Session API key cleared."); }}>Clear session key</button><button className="generate-button" onClick={() => setShowSettings(false)}>Done <Icon name="check" size={15}/></button></div><div className="key-security"><Icon name="checkCircle" size={14}/> Never commit API keys to GitHub or add them to a NEXT_PUBLIC_ variable.</div></section></div>}
      {notice && <div className="toast"><Icon name="checkCircle" size={15}/>{notice}<button onClick={() => setNotice("")}><Icon name="close" size={13}/></button></div>}
    </div>
  );
}

function labelForTab(tab: OutputTab) {
  return ({ master: "MASTER PROMPT", visual: "VISUAL BLUEPRINT", motion: "MOTION & 3D PLAN", build: "BUILD SEQUENCE", qa: "ACCEPTANCE TESTS" } as const)[tab];
}
