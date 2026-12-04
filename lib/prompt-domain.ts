import type { CraftPreset, GoalCategory, VisualAnalysisReport } from "./types";

export type DomainId =
  | "spatial-launch"
  | "culinary-roastery"
  | "healthcare-wellness"
  | "architecture-realestate"
  | "fashion-lookbook"
  | "editorial-portfolio"
  | "saas-analytics"
  | "interactive-commerce"
  | "dev-console"
  | "fintech-ledger"
  | "media-audio"
  | "edtech-sim"
  | "collab-workspace"
  | "mobile-habit"
  | "ai-copilot"
  | "game-interactive"
  | "travel-hospitality"
  | "custom-dynamic";

export type DomainSection = {
  section: string;
  purpose: string;
  layout: string;
  keyDetails: string;
};

export type DomainInteraction = {
  trigger: string;
  behaviour: string;
  implementation: string;
};

export type DomainProfile = {
  id: DomainId;
  label: string;
  keywords: string[];
  defaultCraft: Exclude<CraftPreset, "auto">;
  displayFont: string;
  bodyFont: string;
  monoFont: string;
  lightPalette: { canvas: string; surface: string; ink: string; muted: string; accent: string; accentAlt: string };
  darkPalette: { canvas: string; surface: string; ink: string; muted: string; accent: string; accentAlt: string };
  defaultDark: boolean;
  heroPattern: string;
  sampleNavLinks: string[];
  headlineTemplate: (brand: string | null, subject?: string) => {
    h1: string;
    sub: string;
    primaryCta: string;
    secondaryCta: string;
  };
  sampleDataInterface: string;
  sampleSeedJson: string;
  sections: DomainSection[];
  interactions: DomainInteraction[];
  threeDGuidance: string[];
  assets: Array<{ asset: string; role: string; direction: string }>;
};

export type ResolvedCraftSpec = {
  id: Exclude<CraftPreset, "auto">;
  label: string;
  atmosphere: string;
  surfacePhysics: string;
  typographyScale: string;
  radiusRule: string;
  radiusCard: string;
  radiusControl: string;
  easingCurve: string;
  springConfig: string;
  scrollRig: string;
  microInteractions: string;
  antiSlopBans: string[];
};

export const CRAFT_STYLE_SPECS: Record<Exclude<CraftPreset, "auto">, ResolvedCraftSpec> = {
  editorial: {
    id: "editorial",
    label: "Awwwards Editorial & Motion",
    atmosphere:
      "Gallery-quiet editorial pacing (96px–136px section rhythm), 0.025-opacity SVG fractalNoise paper/canvas grain, and crisp oversized typographic hierarchy.",
    surfacePhysics:
      "Flat ink-on-canvas planes divided by 1px hairlines (`color-mix(in srgb, var(--ink) 12%, transparent)`) rather than heavy blur shadows; media crops animate cleanly inside `overflow: hidden` frames.",
    typographyScale:
      "Hero H1 `clamp(2.85rem, 6.2vw, 5.5rem)`, line-height `0.95`, tracking `-0.035em` (`text-wrap: balance`); section H2 `clamp(1.75rem, 3vw, 2.75rem)`; body `15px–16px` (`62ch` measure, `1.65` line-height).",
    radiusRule: "Crisp architectural corners: `4px–8px` controls and frames (`0px` on full-bleed bands) — zero inflated bubble cards.",
    radiusCard: "6px",
    radiusControl: "4px",
    easingCurve: "cubic-bezier(0.16, 1, 0.3, 1)",
    springConfig: "{ stiffness: 220, damping: 30, mass: 0.95 }",
    scrollRig:
      "Masked headline reveal (`translateY(105%) -> 0%`, stagger `40ms`/line), optional Lenis smooth wheel (`lerp: 0.085`), and subtle `0.94 -> 1.00` inner media scale on scroll.",
    microInteractions:
      "Nav links draw a `1px` underline (`scaleX(0 -> 1)` in `180ms`); frame hover scales inner image `1.03x` cleanly without layout shift.",
    antiSlopBans: [
      "NO off-brand neon cyber-gradients or generic stock SaaS hero templates.",
      "NO static pill capsules around categories, tags, or dates — render `01 · Studio · 2026` as clean inline text.",
      "NO stacked heavy drop-shadows on editorial frames.",
    ],
  },
  "spatial-dark": {
    id: "spatial-dark",
    label: "Spatial Dark Studio & 3D",
    atmosphere:
      "Controlled obsidian stage lit by a directional radial spotlight behind the focal centerpiece (`radial-gradient(60% 50% at 50% 42%, var(--accent-glow), transparent)`), precision telemetry indices, and restrained glass overlays.",
    surfacePhysics:
      "Stepped obsidian elevations (`+4%` luminance per tier), 1px specular top-edge border highlights (`rgba(255,255,255,0.09)`), and `backdrop-filter: blur(16px)` reserved strictly for sticky bars/configurators.",
    typographyScale:
      "Hero H1 `clamp(2.75rem, 5.8vw, 5.25rem)` condensed display (`-0.03em` tracking); technical readouts strictly in `tabular-nums` monospace (`12px–13px`, `0.06em` tracking).",
    radiusRule: "Machined hardware radii: `12px` outer frames, `8px` controls (`r_inner = r_outer - padding`).",
    radiusCard: "12px",
    radiusControl: "8px",
    easingCurve: "cubic-bezier(0.22, 1, 0.36, 1)",
    springConfig: "{ stiffness: 260, damping: 28, mass: 0.9 }",
    scrollRig:
      "Sticky stage chapters (`ScrollTrigger` or Motion `useScroll` + `useTransform`) interpolating camera viewpoints across `0% -> 35% -> 70% -> 100%` without locking pointer orbit.",
    microInteractions:
      "Tactile CTA press (`hover:-translate-y-0.5 active:scale-[0.97]`), smooth 250ms PBR colour/roughness updates, damped camera preset glides.",
    antiSlopBans: [
      "NO cyberpunk cyan/magenta neon bloom or distracting floating particle snow.",
      "NO splash-screen spinners blocking frame 0 — render a high-contrast static poster frame immediately before WebGL hydrates.",
      "NO decorative pulsing green status dots or fake telemetry feeds.",
    ],
  },
  "precision-saas": {
    id: "precision-saas",
    label: "Precision SaaS & Linear Craft",
    atmosphere:
      "High-craft product precision: uncluttered canvas anchored immediately by an interactive live-data workspace frame, 1px hairline partitions, and sub-180ms feedback.",
    surfacePhysics:
      "Single-level containers separated by `1px solid var(--border-hairline)` and a quiet top radial aura behind the interactive canvas; zero nested card-in-card borders.",
    typographyScale:
      "Hero H1 `clamp(2.4rem, 4.6vw, 4rem)` weight `600–700` (`-0.03em` tracking); `13px–14px` single-line controls (`whitespace-nowrap`); `12px tabular-nums` for deltas and tables.",
    radiusRule: "Clean geometric proportions: `12px` outer workspace frames, `8px` buttons/inputs, `6px` active table rows.",
    radiusCard: "12px",
    radiusControl: "8px",
    easingCurve: "cubic-bezier(0.16, 1, 0.3, 1)",
    springConfig: "{ stiffness: 340, damping: 30, mass: 0.8 }",
    scrollRig:
      "Non-blocking section fades (`opacity 0->1, y 14px->0`, `220ms`, `once: true`) + Motion shared `layoutId` tab transitions settling in `< 180ms`.",
    microInteractions:
      "Instant segment/filter switching animating SVG curves & table totals cleanly, keyboard `Cmd+K` or inline live search, and accessible drawer transitions.",
    antiSlopBans: [
      "NO unrequested bottom-right AI chatbot bubbles.",
      "NO sparkle icons beside titles or empty 'Powered by AI' claims.",
      "NO static image mockups posing as interactive UI — every tab, toggle, and filter inside the preview must respond.",
    ],
  },
  "swiss-grid": {
    id: "swiss-grid",
    label: "Swiss Structural Grid",
    atmosphere:
      "Modernist Swiss clarity: exposed 1px structural grid lines dividing content directly on canvas, stark polarity contrast, oversized grotesque scale, and zero ornament.",
    surfacePhysics:
      "Flat planar ink-on-canvas fills separated by exposed hairlines; zero blur glass or ambient glow crutches.",
    typographyScale:
      "Hero H1 `clamp(3rem, 7vw, 6.25rem)` tight grotesque (`-0.04em` tracking, `0.90` leading); crisp `4x` hero-to-body ratio with tabular index numerals.",
    radiusRule: "Sharp architectural geometry (`0px–2px` everywhere).",
    radiusCard: "2px",
    radiusControl: "2px",
    easingCurve: "cubic-bezier(0.19, 1, 0.22, 1)",
    springConfig: "{ stiffness: 380, damping: 36, mass: 0.75 }",
    scrollRig:
      "Clip-path geometric curtain reveals (`inset(0 0 100% 0) -> inset(0 0 0% 0)`) and sticky index navigation rail.",
    microInteractions:
      "Instant polarity inversion (`canvas <-> ink`) on primary buttons in `140ms`.",
    antiSlopBans: [
      "NO pastel gradients, rounded `24px` bubbles, or blurry glassmorphism.",
      "NO pseudo-code headers like `// 01` or `>_ FEATURE` — use clean numeric indices (`01.`, `02.`).",
    ],
  },
  "tactile-craft": {
    id: "tactile-craft",
    label: "Warm Tactile & Commerce Craft",
    atmosphere:
      "Sunlit physical tangibility: warm paper/mineral canvas, crisp editorial typography paired with rich organic accent tones, subtle grain texture, and natural physical rhythm.",
    surfacePhysics:
      "Warm matte surfaces with soft ambient elevation (`0 12px 32px -14px rgba(24,18,14,0.09)`), `1px` warm mineral hairlines, and crisp 4:3 / 1:1 product framing.",
    typographyScale:
      "Warm editorial display (`clamp(2.5rem, 5.2vw, 4.4rem)`, `-0.025em` tracking) balanced by friendly geometric sans (`15px`, `1.6` leading) and `tabular-nums` prices/ratios.",
    radiusRule: "Warmly honed corners: `12px` media frames, `8px` interactive controls.",
    radiusCard: "12px",
    radiusControl: "8px",
    easingCurve: "cubic-bezier(0.22, 1, 0.36, 1)",
    springConfig: "{ stiffness: 250, damping: 24, mass: 0.9 }",
    scrollRig:
      "Gentle upward scroll settles (`16px -> 0px`, `45ms` stagger cap) with tactile spring response when users configure items.",
    microInteractions:
      "Instant swatch/variant switching with live price recalculation and slide-over bag drawer with undo-friendly quantity controls.",
    antiSlopBans: [
      "NO badge sandwiches (never stack multiple coloured capsule tags above product titles).",
      "NO fake scarcity timers or fabricated review star counts.",
    ],
  },
};

export const DOMAIN_PROFILES: DomainProfile[] = [
  {
    id: "culinary-roastery",
    label: "Specialty Coffee, Culinary & Craft Hospitality",
    keywords: [
      "coffee", "roastery", "roast", "espresso", "barista", "cafe", "bakery", "pastry", "bread",
      "brewery", "wine", "vineyard", "tea", "matcha", "kitchen", "bistro", "restaurant",
      "dining", "chef", "menu", "single-origin", "brewing", "pour-over", "culinary",
    ],
    defaultCraft: "tactile-craft",
    displayFont: "Fraunces (600, 700, tight tracking -0.025em)",
    bodyFont: "Plus Jakarta Sans (400, 500, 600)",
    monoFont: "JetBrains Mono (prices, weights, brew ratios, timers)",
    lightPalette: { canvas: "#F7F2EA", surface: "#FFFDF9", ink: "#1C1512", muted: "#6F6259", accent: "#B94E22", accentAlt: "#3B5E49" },
    darkPalette: { canvas: "#14100E", surface: "#1F1916", ink: "#F5EFE6", muted: "#A6988D", accent: "#DE6A3A", accentAlt: "#6A997D" },
    defaultDark: false,
    heroPattern: "Warm full-bleed editorial harvest stage with origin headline, live roast selector trigger, and clean 4:3 tactile product framing",
    sampleNavLinks: ["Origins", "Roasts", "Brew Guides", "Subscribe"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Small-Lot Fire. Origin Clarity.`,
      sub: "Traceable seasonal harvests roasted to order — dial in your grind, brew ratio, and recurring delivery ritual.",
      primaryCta: "Configure Your Box",
      secondaryCta: "Explore Brew Guides",
    }),
    sampleDataInterface: `interface CatalogLot {\n  id: string;\n  name: string;\n  origin: string;\n  process: "Washed" | "Natural" | "Honey";\n  roastLevel: "Light" | "Medium" | "Espresso";\n  tastingNotes: string[];\n  priceUsd: number;\n}`,
    sampleSeedJson: `[{ id: "lot-01", name: "Kirinyaga AA", origin: "Kenya · 1,850m", process: "Washed", roastLevel: "Light", tastingNotes: ["Blackcurrant", "Bergamot", "Raw Cane"], priceUsd: 22 }]`,
    sections: [
      { section: "Editorial Header & Bag Trigger", purpose: "Quiet single-row navigation plus live cart item counter", layout: "3-zone sticky bar: brand left, 4 anchor links center, 'Bag (n)' drawer trigger right", keyDetails: "Transparent over upper fold, settling to crisp surface + 1px hairline border on scroll." },
      { section: "Warm Harvest Hero Stage", purpose: "Establish origin craft and immediate action path", layout: "Asymmetric 7/5 split: Fraunces serif headline + dual CTAs left, high-craft product/pouring frame right", keyDetails: "Pairs a crisp tasting note line (`Kirinyaga AA · Washed · 1,850m`) with zero boxed pill clutter." },
      { section: "Signature Collection Grid", purpose: "Let visitors filter seasonal lots by roast/profile and add directly", layout: "3-column responsive grid with filter bar (`All / Light / Medium / Espresso`) and 4:3 frames", keyDetails: "Shows single-line price, origin, and roast details cleanly; includes empty-filter reset." },
      { section: "Craft Story & Provenance Band", purpose: "Connect quality directly to farm partners and process", layout: "Sticky 50/50 split: editorial story chapters paired with origin photography/SVG map", keyDetails: "Scroll chapters smoothly highlight altitude, harvest window, and grower cooperative." },
      { section: "Slide-Over Bag & Checkout Drawer", purpose: "Complete configuration or cart purchases with live subtotal math", layout: "Right slide-over panel (`400px`) with quantity steppers, frequency label, and validation", keyDetails: "Persists state cleanly in localStorage with empty-bag recovery CTA." },
    ],
    interactions: [
      { trigger: "Collection & roast filter tabs", behaviour: "Filters seasonal items smoothly and preserves layout stability", implementation: "Controlled filter state + empty-state recovery action." },
      { trigger: "Bag drawer & quantity controls", behaviour: "Opens accessible drawer, updates line totals in real time, and completes validation", implementation: "Slide-over dialog with Escape-to-close, focus trap, and order confirmation receipt." },
    ],
    threeDGuidance: [
      "Only enable R3F 3D packaging/product spin if explicitly interactive; warm studio 4:3 photography or tactile CSS/SVG cards load faster and feel more authentic.",
    ],
    assets: [
      { asset: "Warm 4:3 product & craft photography / tactile SVG artwork", role: "Hero stage and collection cards", direction: "Match 4200K warm studio lighting; supply styled fallback art rather than broken external URLs." },
    ],
  },
  {
    id: "spatial-launch",
    label: "3D Spatial & Hardware Launch",
    keywords: [
      "motorcycle", "vehicle", "automotive", "drone", "headphone", "speaker", "ebike",
      "electric bike", "aerospace", "robotics", "hardware", "configurator", "spatial", "webgl", "three.js", "spline",
    ],
    defaultCraft: "spatial-dark",
    displayFont: "Barlow Condensed (600, 700, tight tracking -0.025em)",
    bodyFont: "Plus Jakarta Sans (400, 500, 600)",
    monoFont: "JetBrains Mono (tabular-nums for telemetry & specs)",
    lightPalette: { canvas: "#F4F3F0", surface: "#FFFFFF", ink: "#141413", muted: "#5D5C58", accent: "#D95D24", accentAlt: "#2E3A40" },
    darkPalette: { canvas: "#0C0D10", surface: "#15171C", ink: "#F3F4F6", muted: "#9499A6", accent: "#E26D3B", accentAlt: "#6BA4B8" },
    defaultDark: true,
    heroPattern: "Full-bleed interactive 3D studio stage with pinned headline, live camera presets, and damped orbit control",
    sampleNavLinks: ["Silhouette", "Engineering", "Specs", "Configure"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Zero Noise. Pure Kinetic Torque.`,
      sub: "Precision-machined chassis meets modular power architecture — orbit the hardware and configure your trim live.",
      primaryCta: "Configure Finish",
      secondaryCta: "Inspect Specs",
    }),
    sampleDataInterface: `interface HardwareTrim {\n  id: string;\n  name: string;\n  finishHex: string;\n  roughness: number;\n  clearcoat: number;\n  rangeKm: number;\n  peakTorqueNm: number;\n  priceUsd: number;\n}`,
    sampleSeedJson: `[{ id: "trim-obsidian", name: "Founders Obsidian", finishHex: "#1E2229", roughness: 0.28, clearcoat: 0.9, rangeKm: 290, peakTorqueNm: 145, priceUsd: 18900 }]`,
    sections: [
      { section: "Minimal Frosted Header", purpose: "Anchor wordmark and direct jumps without crowding the 3D stage", layout: "Sticky 1-row bar: wordmark left, 4 links center, Reserve CTA right", keyDetails: "Transparent at scrollY=0; gains frosted backdrop + 1px hairline border past 80px." },
      { section: "Interactive 3D Hero Stage", purpose: "Deliver immediate tactile presence above the fold", layout: "100vh stage with centered hardware mesh, headline bottom-left, camera angle switcher bottom-right", keyDetails: "Exposes 3 authored viewpoint labels (`Silhouette / Cockpit / Drivetrain`) without occluding the silhouette." },
      { section: "Scroll-Linked Engineering Chapters", purpose: "Reveal 3–4 mechanical breakthroughs progressively on scroll", layout: "Sticky 60/40 split: locked 3D viewport + scrolling numbered engineering chapters", keyDetails: "Each chapter smoothly transitions the camera focus onto the corresponding assembly." },
      { section: "Telemetry Specification Matrix", purpose: "Present verifiable figures with live unit conversion", layout: "2-column editorial hairline grid with right-aligned `tabular-nums` values", keyDetails: "Metric / Imperial switch converts range, speed, torque, and mass simultaneously." },
      { section: "Finish & Reservation Configurator", purpose: "Swap hardware trim and calculate reservation total live", layout: "70/30 canvas + finish/accessory panel with live reserve drawer", keyDetails: "Updates 3D `MeshPhysicalMaterial` albedo & clearcoat cleanly." },
    ],
    interactions: [
      { trigger: "Camera preset selector", behaviour: "Smoothly glides OrbitControls target & camera without snapping", implementation: "Interpolate position/target inside `useFrame` damped lerp; release immediately on user `pointerdown`." },
      { trigger: "Finish swatch & Metric/Imperial toggle", behaviour: "Updates 3D PBR shader finish in ~250ms and converts engineering numbers without jitter", implementation: "React state -> material props + pure tabular-nums converter." },
    ],
    threeDGuidance: [
      "Lazy-load `@react-three/fiber` + `@react-three/drei` inside `dynamic(..., { ssr: false })` with ErrorBoundary and instant 2D poster fallback on frame 0 / `prefers-reduced-motion`.",
      "Studio 3-point rig: warm directional key light with soft shadows, cool rim edge light, and subtle HDRI/RoomEnvironment reflection capped at `dpr={[1, 2]}`.",
    ],
    assets: [
      { asset: "Hero 3D asset (.glb) or layered procedural PBR chassis", role: "Interactive centerpiece", direction: "Name configurable mesh groups cleanly and pair with a crisp SVG/canvas poster fallback." },
    ],
  },
  {
    id: "ai-copilot",
    label: "AI Copilot, RAG Workspace & Document Engine",
    keywords: [
      "ai", "llm", "chatbot", "copilot", "rag", "vector", "pdf", "contract", "prompt",
      "agent", "assistant", "summarize", "summarise", "extraction", "semantic search",
    ],
    defaultCraft: "precision-saas",
    displayFont: "Bricolage Grotesque (600, 700, tracking -0.025em)",
    bodyFont: "Plus Jakarta Sans (400, 500)",
    monoFont: "JetBrains Mono (citations, tokens, latency, diffs)",
    lightPalette: { canvas: "#F8F8FA", surface: "#FFFFFF", ink: "#12131A", muted: "#5E6275", accent: "#503A68", accentAlt: "#0F766E" },
    darkPalette: { canvas: "#0B0C11", surface: "#13151E", ink: "#F2F3F8", muted: "#8D93A8", accent: "#8B6EC4", accentAlt: "#2DD4BF" },
    defaultDark: true,
    heroPattern: "Two-pane workbench: source document / context queue left, verifiable cited synthesis & structured actions right",
    sampleNavLinks: ["Workspace", "Sources", "Evaluations", "Rules"],
    headlineTemplate: (brand, subject) => ({
      h1: `${brand ? `${brand}: ` : ""}${subject || "Grounded Intelligence With Inline Source Proof."}`,
      sub: "Upload context, verify every extracted clause against its exact source span, and export structured decisions cleanly.",
      primaryCta: "Run Analysis",
      secondaryCta: "Inspect Sources",
    }),
    sampleDataInterface: `interface AnalysisSession {\n  id: string;\n  documentTitle: string;\n  status: "Queued" | "Indexed" | "Verified" | "Error";\n  confidenceScore: number;\n  findings: Array<{ id: string; severity: "High" | "Medium" | "Info"; citation: string; summary: string }>;\n}`,
    sampleSeedJson: `[{ id: "doc-01", documentTitle: "MSA_Renewal_2026.pdf", status: "Verified", confidenceScore: 0.94, findings: [{ id: "f1", severity: "High", citation: "Section 8.2 · Liability Cap", summary: "Uncapped indemnity clause detected." }] }]`,
    sections: [
      { section: "Focused Workspace Top Bar", purpose: "Context selector, active model indicator, and export trigger", layout: "Single-row header with model readout & Run action", keyDetails: "Zero marketing clutter." },
      { section: "Source & Prompt Input Rail", purpose: "Attach files, select extraction mode, and review parsed chunks", layout: "Fixed left rail (`360px`) with drag-drop zone and parameter toggles", keyDetails: "Validates file types & size limits client-side before submission." },
      { section: "Cited Synthesis & Diff Workbench", purpose: "Render structured outputs alongside clickable source citations", layout: "Split reading canvas with inline citation anchors jumping to source line", keyDetails: "Includes Copy, Export JSON/MD, and loading/retry states." },
    ],
    interactions: [
      { trigger: "Citation chip / finding click", behaviour: "Scrolls source panel cleanly to the exact referenced span and highlights it", implementation: "Ref map keyed by citation ID + smooth scrollIntoView." },
      { trigger: "Streaming synthesis & error retry", behaviour: "Streams tokens into formatted sections and exposes explicit retry on network error", implementation: "AbortController + clean error boundary." },
    ],
    threeDGuidance: ["Do not add 3D; keep GPU free for responsive streaming text and document rendering."],
    assets: [{ asset: "Clean SVG workflow badges & hairline diagrams", role: "Pipeline clarity", direction: "Use semantic icons paired with explicit status text." }],
  },
  {
    id: "game-interactive",
    label: "Interactive Browser Game & Competitive Arena",
    keywords: [
      "game", "chess", "puzzle", "roguelike", "deckbuilder", "arcade", "multiplayer",
      "elo", "leaderboard", "quiz game", "trivia", "board game", "wordle", "sudoku", "platformer",
    ],
    defaultCraft: "spatial-dark",
    displayFont: "Space Grotesk or Outfit (700, tracking -0.03em)",
    bodyFont: "Plus Jakarta Sans (500, 600)",
    monoFont: "JetBrains Mono (scores, timers, ELO, move notation)",
    lightPalette: { canvas: "#F4F5F7", surface: "#FFFFFF", ink: "#12151F", muted: "#586074", accent: "#2563EB", accentAlt: "#D97706" },
    darkPalette: { canvas: "#0D1017", surface: "#151A24", ink: "#F3F6FC", muted: "#8C96AD", accent: "#38BDF8", accentAlt: "#F59E0B" },
    defaultDark: true,
    heroPattern: "Zero-scroll playable stage centered immediately with crisp HUD counters, keyboard controls, and move/run history",
    sampleNavLinks: ["Play", "Puzzles", "Leaderboard", "Rules"],
    headlineTemplate: (brand, subject) => ({
      h1: `${brand ? `${brand}: ` : ""}${subject || "Play First. Master Every Move."}`,
      sub: "Instant frame-0 playable board with crisp keyboard shortcuts, deterministic rules, and live tactical analysis.",
      primaryCta: "Start Match",
      secondaryCta: "Daily Challenge",
    }),
    sampleDataInterface: `interface MatchState {\n  id: string;\n  mode: "Classic" | "Timed" | "Daily";\n  score: number;\n  streak: number;\n  turnCount: number;\n  status: "Ready" | "Playing" | "Paused" | "Complete";\n  historyLog: string[];\n}`,
    sampleSeedJson: `[{ id: "match-01", mode: "Daily", score: 1420, streak: 6, turnCount: 14, status: "Playing", historyLog: ["1. e4 c5", "2. Nf3 d6"] }]`,
    sections: [
      { section: "Compact Game HUD Bar", purpose: "Show score, clock, streak, sound toggle, and New Match cleanly", layout: "Single compact top strip (`56px`) with `tabular-nums` counters", keyDetails: "Never crowds the playable board." },
      { section: "Center Playable Stage & Controls", purpose: "Render responsive interactive board/canvas immediately at frame 0", layout: "Centered square/16:9 interactive board + side move/event log", keyDetails: "Full keyboard (`WASD`/Arrows/`Space`/`R`) AND pointer/touch support." },
      { section: "Post-Match Summary & Progression Modal", purpose: "Celebrate outcome, show tactical breakdown, and launch next round in 1 click", layout: "Accessible overlay dialog with stats & local high-score persistence", keyDetails: "Saves best score/streak in `localStorage` safely." },
    ],
    interactions: [
      { trigger: "Board action / keyboard input", behaviour: "Validates legal moves instantaneously with crisp micro-motion and sound/visual cues", implementation: "Pure deterministic game reducer + `requestAnimationFrame` where continuous." },
      { trigger: "Undo / Restart / Mode switch", behaviour: "Resets or steps back cleanly without stale timers or memory leaks", implementation: "Cleanup timer `useEffect` + immutable move stack." },
    ],
    threeDGuidance: ["Use 2D Canvas/DOM/SVG for razor-sharp tactical clarity; use Three.js only if the game mechanics strictly depend on 3D depth."],
    assets: [{ asset: "Crisp geometric SVG game pieces / sprites", role: "Board clarity", direction: "Maintain >= 4.5:1 figure-ground contrast in both light and dark boards." }],
  },
  {
    id: "healthcare-wellness",
    label: "Healthcare, Clinic & Botanical Wellness",
    keywords: [
      "dental", "dentist", "clinic", "medical", "doctor", "patient", "therapy", "therapist",
      "wellness", "skincare", "botanical", "serum", "spa", "dermatology", "pharmacy", "hospital", "care", "veterinary", "vet",
    ],
    defaultCraft: "tactile-craft",
    displayFont: "Cormorant Garamond or Fraunces (500, 600)",
    bodyFont: "Plus Jakarta Sans (400, 500)",
    monoFont: "JetBrains Mono (appointment slots & specs)",
    lightPalette: { canvas: "#F6F7F4", surface: "#FFFFFF", ink: "#15221E", muted: "#586862", accent: "#1F6354", accentAlt: "#C26D52" },
    darkPalette: { canvas: "#0E1614", surface: "#16221F", ink: "#EDF3F0", muted: "#93A69F", accent: "#4DB39B", accentAlt: "#E08D72" },
    defaultDark: false,
    heroPattern: "Calm high-trust editorial hero paired with instant service clarity and frictionless appointment/consultation drawer",
    sampleNavLinks: ["Treatments", "Practitioners", "Approach", "Book Visit"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Thoughtful Care. Unhurried Precision.`,
      sub: "Evidence-led practice designed around comfort, transparent pricing, and calm modern diagnostics.",
      primaryCta: "Book Consultation",
      secondaryCta: "Explore Treatments",
    }),
    sampleDataInterface: `interface ServiceOffering {\n  id: string;\n  title: string;\n  category: string;\n  durationMin: number;\n  priceLabel: string;\n  summary: string;\n  nextAvailable: string;\n}`,
    sampleSeedJson: `[{ id: "svc-01", title: "Comprehensive Diagnostic Consult", category: "Preventive", durationMin: 45, priceLabel: "$120", summary: "Full digital scan, personalised roadmap, zero surprise billing.", nextAvailable: "Tue · 10:30 AM" }]`,
    sections: [
      { section: "Calm Header & Direct Booking", purpose: "Immediate trust with clear hours/location and single booking action", layout: "Single-row header: wordmark, Treatments / Team / Pricing / FAQ, 'Book Visit' CTA", keyDetails: "Clean whitespace-nowrap typography with >= 44px mobile menu trigger." },
      { section: "High-Trust Editorial Hero", purpose: "Reassure visitors in under 4 seconds with warmth and clarity", layout: "Split 6/6 composition: serif headline + transparent care promise left, serene daylight frame right", keyDetails: "Lead with human warmth and clear next-available info." },
      { section: "Interactive Treatment Explorer", purpose: "Help patients/clients understand procedures, duration, and transparent costs", layout: "Category filter tabs + clean hairline expandable rows", keyDetails: "Displays exact duration, what happens at each step, and upfront fee guidance." },
      { section: "Appointment Slot Drawer", purpose: "Convert visitors into confirmed bookings smoothly", layout: "Slide-over scheduler drawer with practitioner/day/slot selection and inline form validation", keyDetails: "Shows instant confirmation summary." },
    ],
    interactions: [
      { trigger: "Treatment category filter & accordion", behaviour: "Filters offerings cleanly and expands plain-language prep/recovery details", implementation: "Accessible `<button aria-expanded>` disclosure panels." },
      { trigger: "Booking drawer slot selection", behaviour: "Locks chosen date/time slot, validates contact fields, and outputs confirmation receipt", implementation: "Slide-over dialog with Escape handling." },
    ],
    threeDGuidance: ["Skip WebGL/3D; prioritise calm readability, fast load time, and crystal-clear WCAG AA contrast."],
    assets: [{ asset: "Warm natural daylight photography & calm botanical textures", role: "Hero and practitioner cards", direction: "Use serene high-legibility frames." }],
  },
  {
    id: "architecture-realestate",
    label: "Architecture, Interiors & Property Showcase",
    keywords: [
      "architecture", "architect", "interior", "real estate", "property", "villa", "apartment",
      "residence", "housing", "penthouse", "estate", "floorplan", "timber", "concrete",
    ],
    defaultCraft: "editorial",
    displayFont: "Fraunces or Cormorant Garamond (500, 600)",
    bodyFont: "DM Sans (400, 500)",
    monoFont: "IBM Plex Mono (sq ft, coordinates, years)",
    lightPalette: { canvas: "#F5F2EC", surface: "#FFFFFF", ink: "#1F1D1A", muted: "#6D6860", accent: "#8C6239", accentAlt: "#3E4A45" },
    darkPalette: { canvas: "#141311", surface: "#1E1C19", ink: "#F2EFE9", muted: "#9E978D", accent: "#C6976A", accentAlt: "#7A9188" },
    defaultDark: false,
    heroPattern: "Monumental typographic thesis paired with full-bleed architectural elevation and quiet index coordinates",
    sampleNavLinks: ["Residences", "Practice", "Materials", "Private Viewing"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Light Carved Into Stone & Timber.`,
      sub: "Site-specific residential spaces shaped around daylight angles, tactile mineral finishes, and enduring proportion.",
      primaryCta: "Explore Residences",
      secondaryCta: "Schedule Viewing",
    }),
    sampleDataInterface: `interface PropertyProject {\n  id: string;\n  index: string;\n  name: string;\n  location: string;\n  areaSqm: number;\n  year: string;\n  status: "Available" | "Completed" | "In Progress";\n}`,
    sampleSeedJson: `[{ id: "res-01", index: "01", name: "Haus Arden", location: "Zurich · Hillside", areaSqm: 410, year: "2026", status: "Completed" }]`,
    sections: [
      { section: "Hairline Architectural Top Bar", purpose: "Quiet brand anchoring and viewing inquiry", layout: "Single-row header separated by 1px mineral bottom border", keyDetails: "No rounded pill nav links." },
      { section: "Architectural Thesis Hero", purpose: "Set spatial restraint and scale immediately", layout: "12-column asymmetric split: oversized serif headline + unboxed coordinates", keyDetails: "Framed 16:9 architectural elevation with masked entrance reveal." },
      { section: "Staggered Project & Floorplan Gallery", purpose: "Compare residences with clear dimensions and spatial plans", layout: "Alternating 7/5 asymmetric frames + toggleable Blueprint / Interior View", keyDetails: "Quiet inline metadata (`01 · Zurich · 410 m² · 2026`)." },
      { section: "Materiality & Viewing Inquiry", purpose: "Showcase tactile material palette and capture viewing requests", layout: "Material swatch strip + inline private-viewing drawer", keyDetails: "Validates preferred dates cleanly." },
    ],
    interactions: [
      { trigger: "Floorplan / Photography view toggle", behaviour: "Cross-fades between architectural elevation photos and clean vector floorplan schematics", implementation: "Controlled per-project state with clean SVG vector plan support." },
    ],
    threeDGuidance: ["Use WebGL walkthroughs only if interactive spatial orbiting is central; crisp photographic parallax is stronger for architectural craft."],
    assets: [{ asset: "Daylight architectural photography + clean SVG floorplans", role: "Portfolio and spatial inspection", direction: "Maintain strict 16:9 and 4:3 crop consistency." }],
  },
  {
    id: "fashion-lookbook",
    label: "Fashion, Streetwear & Lookbook",
    keywords: [
      "fashion", "streetwear", "apparel", "clothing", "sneaker", "hoodie", "jacket", "atelier",
      "lookbook", "garment", "luxury", "collection", "drop", "jewellery", "jewelry", "eyewear",
    ],
    defaultCraft: "swiss-grid",
    displayFont: "Syne or Barlow Condensed (700, 800, tracking -0.03em)",
    bodyFont: "Plus Jakarta Sans (400, 500)",
    monoFont: "JetBrains Mono (sizes, SKUs, drop stock)",
    lightPalette: { canvas: "#F5F4F0", surface: "#FFFFFF", ink: "#111111", muted: "#666666", accent: "#D9381E", accentAlt: "#111111" },
    darkPalette: { canvas: "#0B0B0C", surface: "#141416", ink: "#F4F3EF", muted: "#8C8B88", accent: "#FF4D30", accentAlt: "#E5E2DC" },
    defaultDark: true,
    heroPattern: "High-impact lookbook editorial frame paired with drop index and zero-clutter size/cart flow",
    sampleNavLinks: ["Collection", "Lookbook", "Archive", "Bag"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Heavyweight Form. Zero Compromise.`,
      sub: "Seasonal capsule constructed in milled textiles — limited numbered runs with architectural drape.",
      primaryCta: "Shop Drop 04",
      secondaryCta: "View Lookbook",
    }),
    sampleDataInterface: `interface GarmentItem {\n  id: string;\n  sku: string;\n  name: string;\n  fabric: string;\n  sizes: Array<"S" | "M" | "L" | "XL">;\n  priceUsd: number;\n}`,
    sampleSeedJson: `[{ id: "garm-01", sku: "DRP04-01", name: "480gsm Boxed Heavy Hoodie", fabric: "100% Loopback Cotton", sizes: ["S", "M", "L", "XL"], priceUsd: 210 }]`,
    sections: [
      { section: "Stark Editorial Header", purpose: "Minimal brand mark + category anchors + Bag drawer", layout: "Fixed 1px bordered header with bold grotesque typography", keyDetails: "Crisp uppercase tracking without pill buttons." },
      { section: "Capsule Lookbook Hero", purpose: "Command attention with dramatic silhouette framing", layout: "Split full-bleed campaign frame + stark headline & single drop CTA", keyDetails: "Quick-jump index numbers (`01 / 06`) along edge." },
      { section: "Grid Lookbook & Quick-Size Matrix", purpose: "Browse silhouettes and pick exact size in one interaction", layout: "Exposed 1px grid separating 3/4 portrait garment cards with inline hover size picker", keyDetails: "Clicking a size adds directly to Bag drawer." },
      { section: "Bag Drawer & Sizing Guide", purpose: "Eliminate fit anxiety and complete checkout cleanly", layout: "Slide-over bag + tabular cm/inch measurement matrix toggle", keyDetails: "Handles stock state and subtotal validation." },
    ],
    interactions: [
      { trigger: "Inline card size selector", behaviour: "Adds chosen garment size immediately and opens subtle confirmation cue", implementation: "Stateful cart reducer + persisted localStorage bag." },
    ],
    threeDGuidance: ["No unnecessary 3D; crisp garment editorial photography and sharp grid contrast convert best."],
    assets: [{ asset: "3:4 vertical editorial garment shots", role: "Lookbook and shop grid", direction: "High-contrast studio backdrop with consistent framing." }],
  },
  {
    id: "editorial-portfolio",
    label: "Editorial Portfolio & Creative Studio",
    keywords: [
      "portfolio", "creative studio", "agency", "editorial", "monochrome", "asymmetric",
      "showreel", "case study", "exhibition", "designer", "photographer", "film director",
    ],
    defaultCraft: "editorial",
    displayFont: "Fraunces or Cormorant Garamond (500, 600, tight tracking -0.03em)",
    bodyFont: "Plus Jakarta Sans (400, 500)",
    monoFont: "IBM Plex Mono (index numbers & years)",
    lightPalette: { canvas: "#F8F7F4", surface: "#FFFFFF", ink: "#171614", muted: "#6B6760", accent: "#2A2421", accentAlt: "#8A6F56" },
    darkPalette: { canvas: "#121110", surface: "#1B1917", ink: "#F2EFE9", muted: "#9A938A", accent: "#E6DFD3", accentAlt: "#A88B6E" },
    defaultDark: false,
    heroPattern: "Oversized typographic thesis paired with asymmetric featured work frame and quiet index metadata",
    sampleNavLinks: ["Work", "Practice", "Archive", "Contact"],
    headlineTemplate: (brand) => ({
      h1: brand
        ? `${brand} crafts tactile digital systems with unmistakable point of view.`
        : "Tactile digital systems crafted with unmistakable point of view.",
      sub: "Independent design & motion practice partnering with ambitious product teams across identity, web, and spatial launches.",
      primaryCta: "Selected Work",
      secondaryCta: "Start an Inquiry",
    }),
    sampleDataInterface: `interface CaseStudy {\n  id: string;\n  index: string;\n  client: string;\n  title: string;\n  discipline: "Brand" | "Digital" | "Spatial";\n  year: string;\n  outcome: string;\n}`,
    sampleSeedJson: `[{ id: "cs-01", index: "01", client: "Kino Audio", title: "Spatial Synthesizer Flagship", discipline: "Digital", year: "2026", outcome: "+42% pre-order conversion" }]`,
    sections: [
      { section: "Editorial Top Bar", purpose: "Quiet navigation with studio wordmark and inquiry trigger", layout: "Full-width hairline header: wordmark left, 4 anchor links, Contact CTA right", keyDetails: "Active route marked by clean 1px underline." },
      { section: "Typographic Thesis Hero", purpose: "Communicate creative edge in 3 seconds", layout: "12-column grid: 7-col masked serif headline + 4-col studio thesis & availability", keyDetails: "Balanced wrapping with single curated showcase frame." },
      { section: "Asymmetric Selected Work Grid", purpose: "Present 4–6 case studies with gallery breathing room", layout: "Alternating 7/5 and 5/7 staggered columns + discipline filter row", keyDetails: "Quiet unboxed metadata (`01 · Client · Discipline · 2026`). Click opens full case-study drawer." },
      { section: "Pinned / Horizontal Process Strip", purpose: "Reveal design rigor concisely", layout: "Horizontal scroll reel (desktop) collapsing to clean vertical sequence (mobile)", keyDetails: "Keyboard arrow support + reduced-motion fallback." },
      { section: "Contact Finale & Email Copy", purpose: "Convert high-value project leads cleanly", layout: "Large typographic invitation + 1-click email copy + validated brief drawer", keyDetails: "Inline copied confirmation without blocking alerts." },
    ],
    interactions: [
      { trigger: "Project filter & case-study drawer", behaviour: "Filters projects cleanly and opens rich breakdown modal/drawer on click", implementation: "Controlled category state + accessible focus-trapped sheet." },
      { trigger: "One-click copy email", behaviour: "Copies contact email and flips inline label for 2s", implementation: "navigator.clipboard.writeText with fallback." },
    ],
    threeDGuidance: ["Do not force WebGL unless spatial art installations are requested; focus on typographic & motion craft."],
    assets: [{ asset: "Case study 4:3 and 16:9 visuals", role: "Work showcase", direction: "Maintain unified tonal grading and crisp styled fallback frames." }],
  },
  {
    id: "saas-analytics",
    label: "AI & SaaS Analytics Platform",
    keywords: [
      "saas", "analytics", "platform", "dashboard", "intelligence", "metrics", "chart",
      "pricing", "discovery", "insights", "workflow", "b2b", "crm", "telemetry", "monitoring", "automation",
    ],
    defaultCraft: "precision-saas",
    displayFont: "Plus Jakarta Sans (600, 700, tracking -0.03em)",
    bodyFont: "DM Sans (400, 500)",
    monoFont: "JetBrains Mono (tabular-nums for metrics, deltas & IDs)",
    lightPalette: { canvas: "#F8FAFC", surface: "#FFFFFF", ink: "#0F172A", muted: "#64748B", accent: "#2563EB", accentAlt: "#0D9488" },
    darkPalette: { canvas: "#090B10", surface: "#11151E", ink: "#F1F5F9", muted: "#8892A6", accent: "#6366F1", accentAlt: "#14B8A6" },
    defaultDark: true,
    heroPattern: "Outcome-first headline anchored directly by an interactive live-data product workbench",
    sampleNavLinks: ["Product", "Workflows", "Pricing", "Changelog"],
    headlineTemplate: (brand) => ({
      h1: "Turn raw operational signals into decisions in seconds.",
      sub: `${brand || "The platform"} unifies live cohort analytics, anomaly detection, and team workflows inside one sub-50ms interface.`,
      primaryCta: "Launch Live Sandbox",
      secondaryCta: "Compare Plans",
    }),
    sampleDataInterface: `interface TelemetrySeries {\n  id: string;\n  metric: string;\n  currentValue: number;\n  unit: string;\n  deltaPct: number;\n  points7d: number[];\n  points30d: number[];\n}`,
    sampleSeedJson: `[{ id: "sig-01", metric: "Net Retention Velocity", currentValue: 118.4, unit: "%", deltaPct: 6.2, points7d: [112, 114, 113, 116, 118.4], points30d: [104, 108, 111, 115, 118.4] }]`,
    sections: [
      { section: "Navigation Bar", purpose: "Low-friction framing and trial CTA", layout: "Single-row header: wordmark, 4 links, primary CTA", keyDetails: "All links `whitespace-nowrap`; clean mobile drawer." },
      { section: "Hero + Interactive Product Preview", purpose: "Prove utility immediately with real live filters instead of dead PNG mockups", layout: "Headline + CTA pair above wide interactive preview (`7d / 30d / 90d` toggle + SVG chart + tabular KPIs)", keyDetails: "Every filter/segment inside the preview updates numbers and curves dynamically." },
      { section: "3-Step Interactive Workflow", purpose: "Demonstrate Capture -> Diagnose -> Act visually", layout: "Left interactive step selector synced to live UI state frame right", keyDetails: "Shows search filtering, cohort comparison, and rule thresholds." },
      { section: "Hairline Insights Bento", purpose: "Display analytical depth cleanly", layout: "Asymmetric 2-row grid with 1px hairline borders and right-aligned `tabular-nums` tables", keyDetails: "Zero nested boxes." },
      { section: "Pricing Matrix", purpose: "Transparent self-serve & team conversion", layout: "3-column comparison grid + Monthly/Annual toggle + exact quota rows", keyDetails: "Name realistic tiers (Starter, Growth, Scale) with concrete limits." },
    ],
    interactions: [
      { trigger: "Timeframe & segment tabs", behaviour: "Recomputes SVG chart curves, KPI deltas, and table rows smoothly", implementation: "Deterministic dataset keyed by filter state with accessible aria-live readout." },
      { trigger: "Billing toggle & table search", behaviour: "Updates annual/monthly pricing math and filters rows with zero-result CTA", implementation: "Controlled React state + memoised comparator." },
    ],
    threeDGuidance: ["Do not add WebGL; keep GPU headroom for smooth interactive SVG/Canvas charting."],
    assets: [{ asset: "Inline interactive SVG charts & clean user avatars", role: "Data preview", direction: "Build charts natively in React/SVG so hover tooltips and filters stay razor-sharp." }],
  },
  {
    id: "interactive-commerce",
    label: "Interactive Commerce & Product Studio",
    keywords: [
      "commerce", "store", "shop", "marketplace", "product", "furniture", "ceramics", "lighting",
      "customise", "customize", "checkout", "cart", "bag", "merch", "retail", "storefront",
    ],
    defaultCraft: "tactile-craft",
    displayFont: "Fraunces or Outfit (600, 700)",
    bodyFont: "Plus Jakarta Sans (400, 500, 600)",
    monoFont: "JetBrains Mono (prices, SKUs, dimensions)",
    lightPalette: { canvas: "#FAF8F5", surface: "#FFFFFF", ink: "#1F1A17", muted: "#756B63", accent: "#B84A27", accentAlt: "#3F624D" },
    darkPalette: { canvas: "#151210", surface: "#1F1B18", ink: "#F7F3EE", muted: "#A69B92", accent: "#E06D44", accentAlt: "#6C9A7B" },
    defaultDark: false,
    heroPattern: "Interactive product workbench or flagship collection stage paired with real-time variant switching and slide-over bag",
    sampleNavLinks: ["Collection", "Configurator", "Materials", "Bag"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Objects Built to Be Customized & Kept.`,
      sub: "Explore tactile finishes, assemble your bespoke edition in real time, and order with transparent provenance.",
      primaryCta: "Open Configurator",
      secondaryCta: "Browse Editions",
    }),
    sampleDataInterface: `interface StoreProduct {\n  id: string;\n  name: string;\n  category: string;\n  variants: Array<{ label: string; hex: string; priceUsd: number }>;\n  specs: string;\n}`,
    sampleSeedJson: `[{ id: "prd-01", name: "Studio Table Lamp 02", category: "Lighting", variants: [{ label: "Oxide", hex: "#B84A27", priceUsd: 240 }], specs: "Spun Aluminum · 2700K Dim-to-Warm" }]`,
    sections: [
      { section: "Commerce Top Bar", purpose: "Clean browsing plus persistent Bag drawer access", layout: "3-zone sticky bar with live bag item counter right", keyDetails: "Slide-over bag works seamlessly from anywhere on page." },
      { section: "Interactive Builder / Flagship Stage", purpose: "Preview chosen variant, colour, or bundle visually before adding", layout: "60/40 workbench: visual product stage left, variant/finish selector right", keyDetails: "Updates finish swatches and subtotal math instantaneously." },
      { section: "Filterable Signature Grid", purpose: "Quick browsing across categories", layout: "3-column grid with 4:3 frames and inline variant dots", keyDetails: "Zero badge clutter above card titles." },
      { section: "Provenance & Slide-Over Cart Drawer", purpose: "Reinforce craft quality and convert seamlessly", layout: "50/50 story split + accessible slide-over cart with subtotal & validation", keyDetails: "Handles empty state and order receipt cleanly." },
    ],
    interactions: [
      { trigger: "Variant & finish selection", behaviour: "Updates visual preview, price, and active stock status instantaneously", implementation: "Shared React state mapped to stage visuals + slide-over bag drawer." },
    ],
    threeDGuidance: ["Optional React Three Fiber stage only when multi-angle 3D assembly adds genuine value; provide instant 2D SVG/image fallback."],
    assets: [{ asset: "4:3 studio product visuals", role: "Stage & cards", direction: "Maintain consistent daylight shadows and styled fallbacks." }],
  },
  {
    id: "dev-console",
    label: "Developer Tool, SDK & CLI Workspace",
    keywords: [
      "api", "sdk", "cli", "devtools", "terminal", "compiler", "documentation",
      "developer platform", "webhook", "graphql", "rust", "typescript sdk", "sandbox", "log analyzer",
    ],
    defaultCraft: "precision-saas",
    displayFont: "Manrope (600, 700, tracking -0.025em)",
    bodyFont: "Plus Jakarta Sans (400, 500)",
    monoFont: "JetBrains Mono (400, 500 for code & CLI)",
    lightPalette: { canvas: "#FAFAFB", surface: "#FFFFFF", ink: "#111318", muted: "#5E6472", accent: "#4F46E5", accentAlt: "#0EA5E9" },
    darkPalette: { canvas: "#0B0D12", surface: "#131722", ink: "#EDF0F7", muted: "#8891A5", accent: "#818CF8", accentAlt: "#38BDF8" },
    defaultDark: true,
    heroPattern: "Concise developer headline + 1-click CLI install + live interactive browser playground",
    sampleNavLinks: ["Docs", "Playground", "SDKs", "Benchmarks"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Ship deterministic pipelines in three lines of code.`,
      sub: "Zero-config TypeScript & CLI primitives with live browser inspection, typed responses, and sub-20ms cold starts.",
      primaryCta: "Run in Playground",
      secondaryCta: "Read Quickstart",
    }),
    sampleDataInterface: `interface CodeExample {\n  id: string;\n  runtime: "TypeScript" | "CLI" | "REST";\n  snippet: string;\n  outputJson: string;\n  latencyMs: number;\n}`,
    sampleSeedJson: `[{ id: "ex-ts", runtime: "TypeScript", snippet: "const res = await client.compile({ target: 'edge' });", outputJson: "{ ok: true, latencyMs: 14 }", latencyMs: 14 }]`,
    sections: [
      { section: "Minimal Developer Header", purpose: "Fast jumps to docs, playground, and quickstart", layout: "Compact 1-row bar with crisp whitespace-nowrap links", keyDetails: "No visual clutter." },
      { section: "Hero + Interactive Code Playground", purpose: "Let engineers run and inspect real output immediately", layout: "Split workbench: editable config/payload left, formatted response right + Copy CLI command", keyDetails: "Includes live tab switching (`TypeScript / CLI / REST`) and copy confirmation." },
      { section: "Architecture & Guarantee Benchmarks", purpose: "Prove latency, bundle weight, and reliability", layout: "3-column metric strip in `tabular-nums` + inline hairline SVG flow diagram", keyDetails: "Every number states units and conditions." },
    ],
    interactions: [
      { trigger: "Runtime tab switch & Run trigger", behaviour: "Swaps syntax-formatted snippet and executes live output", implementation: "Controlled tab state + instant clipboard copy state." },
    ],
    threeDGuidance: ["Do not add 3D to a developer tool; prioritise instantaneous response and crisp monospace legibility."],
    assets: [{ asset: "Clean hairline SVG architecture diagrams", role: "Data flow visualization", direction: "Render crisp inline SVG matching theme border tokens." }],
  },
  {
    id: "fintech-ledger",
    label: "Fintech & Financial Operations",
    keywords: [
      "fintech", "finance", "banking", "bank", "wallet", "trading", "crypto", "payment",
      "invoice", "invoicing", "ledger", "accounting", "treasury", "wealth", "budget", "expense",
    ],
    defaultCraft: "precision-saas",
    displayFont: "Plus Jakarta Sans (600, 700)",
    bodyFont: "DM Sans (400, 500)",
    monoFont: "IBM Plex Mono (tabular-nums for all currency & IDs)",
    lightPalette: { canvas: "#F7F8FA", surface: "#FFFFFF", ink: "#0E1726", muted: "#5B6577", accent: "#0F766E", accentAlt: "#1D4ED8" },
    darkPalette: { canvas: "#0A0F16", surface: "#111824", ink: "#F1F5F9", muted: "#8A96A8", accent: "#14B8A6", accentAlt: "#60A5FA" },
    defaultDark: false,
    heroPattern: "Clarity-first treasury overview with tabular balance metrics, cashflow visual, and auditable ledger",
    sampleNavLinks: ["Overview", "Ledger", "Transfers", "Reports"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Auditable Financial Clarity Without Spreadsheet Chaos.`,
      sub: "Track multi-currency cashflow, settle invoices with zero ambiguity, and inspect every ledger movement instantaneously.",
      primaryCta: "New Transfer",
      secondaryCta: "Export Ledger CSV",
    }),
    sampleDataInterface: `interface LedgerTransaction {\n  id: string;\n  counterparty: string;\n  amountCents: number;\n  currency: "USD" | "EUR" | "GBP";\n  status: "Settled" | "Pending" | "Flagged";\n  dateIso: string;\n}`,
    sampleSeedJson: `[{ id: "tx-8841", counterparty: "Northstar Logistics", amountCents: 482000, currency: "USD", status: "Settled", dateIso: "2026-11-28" }]`,
    sections: [
      { section: "Persistent Account Shell", purpose: "Navigate accounts, ledger, and cards clearly", layout: "240px sidebar + action bar with quick transfer CTA", keyDetails: "Consistent tabular balance alignment." },
      { section: "Liquidity & Cashflow Strip", purpose: "Display net position and 30-day inflow/outflow cleanly", layout: "4 KPI tiles + interactive SVG cashflow chart", keyDetails: "Every currency value strictly aligned via `tabular-nums`." },
      { section: "Filterable Transaction Ledger", purpose: "Search, inspect, and export transactions fast", layout: "40px hairline data rows with icon+text status labels + row click receipt drawer", keyDetails: "Supports live query, status filter, and CSV export." },
    ],
    interactions: [
      { trigger: "Ledger search & receipt drawer", behaviour: "Filters entries cleanly and opens immutable transaction details on row click", implementation: "Memoised filter + Escape-dismissible drawer." },
    ],
    threeDGuidance: ["No 3D; financial UI demands zero visual noise and crisp WCAG AA contrast."],
    assets: [{ asset: "Crisp monochrome counterparty monograms", role: "Ledger scannability", direction: "Clean typographic SVG avatars." }],
  },
  {
    id: "media-audio",
    label: "Audio, Music, Podcast & Streaming",
    keywords: [
      "music", "audio", "podcast", "synthesizer", "synth", "streaming", "vinyl",
      "cinema", "film", "soundtrack", "radio", "album", "playlist", "beat",
    ],
    defaultCraft: "spatial-dark",
    displayFont: "Bricolage Grotesque or Syne (600, 700)",
    bodyFont: "Plus Jakarta Sans (400, 500)",
    monoFont: "JetBrains Mono (timecodes, BPM, Hz)",
    lightPalette: { canvas: "#F6F5F2", surface: "#FFFFFF", ink: "#161514", muted: "#68645E", accent: "#E14D2A", accentAlt: "#2B59C3" },
    darkPalette: { canvas: "#0D0C10", surface: "#17151D", ink: "#F5F3F7", muted: "#9690A2", accent: "#F26440", accentAlt: "#7C6AF2" },
    defaultDark: true,
    heroPattern: "Listening centerpiece featuring live reactive waveform canvas + persistent transport bar",
    sampleNavLinks: ["Releases", "Mixes", "Index", "Queue"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Pure Signal. Reactive Listening Stage.`,
      sub: "Browse curated catalogue stems, audition lossless previews with interactive waveform scrubbing, and queue sessions smoothly.",
      primaryCta: "Play Featured Session",
      secondaryCta: "Browse Catalogue",
    }),
    sampleDataInterface: `interface AudioTrack {\n  id: string;\n  title: string;\n  artist: string;\n  bpm: number;\n  durationSec: number;\n  genre: string;\n  accentHex: string;\n}`,
    sampleSeedJson: `[{ id: "trk-01", title: "Glass Horizon (Dub)", artist: "Nora Vane", bpm: 118, durationSec: 264, genre: "Ambient", accentHex: "#F26440" }]`,
    sections: [
      { section: "Minimal Header & Live Search", purpose: "Filter releases cleanly", layout: "Compact top bar", keyDetails: "No decorative badges." },
      { section: "Reactive Listening Stage", purpose: "Showcase hero audio with real-time scrubber", layout: "1:1 cover artwork + interactive Canvas waveform + Spacebar play/pause", keyDetails: "Visualises progress cleanly without WebGL bloat." },
      { section: "Catalogue Grid & Persistent Transport Dock", purpose: "Explore tracks cleanly while keeping transport controls pinned", layout: "4-column square grid + compact 64px bottom player dock", keyDetails: "Respects mobile viewport height." },
    ],
    interactions: [
      { trigger: "Play / Scrubber / Keyboard Spacebar", behaviour: "Updates active playback state, timecode, and animated waveform progress", implementation: "Clean Web Audio / state timer synced to Canvas." },
    ],
    threeDGuidance: ["Prefer crisp 2D Canvas waveform rendering unless audio-reactive WebGL shaders are central."],
    assets: [{ asset: "1:1 square artwork", role: "Catalogue tiles & dock", direction: "Provide bold SVG geometric album art fallbacks." }],
  },
  {
    id: "edtech-sim",
    label: "Education & Interactive Simulation Lab",
    keywords: [
      "simulation", "simulator", "physics lab", "chemistry lab", "interactive lesson",
      "science", "orbital", "pendulum", "interactive diagram", "learning platform", "course",
    ],
    defaultCraft: "precision-saas",
    displayFont: "Outfit (600, 700)",
    bodyFont: "Plus Jakarta Sans (400, 500)",
    monoFont: "JetBrains Mono (equations, parameters, telemetry)",
    lightPalette: { canvas: "#F8FAFC", surface: "#FFFFFF", ink: "#0F172A", muted: "#475569", accent: "#0284C7", accentAlt: "#0D9488" },
    darkPalette: { canvas: "#0B111A", surface: "#131C2A", ink: "#F1F5F9", muted: "#8FA3BF", accent: "#38BDF8", accentAlt: "#2DD4BF" },
    defaultDark: false,
    heroPattern: "Interactive 65% simulation canvas paired with live parameter sliders and real-time readouts",
    sampleNavLinks: ["Simulation", "Variables", "Principles", "Check"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Manipulate Variables. See Principles Come Alive.`,
      sub: "Adjust real-time physical parameters, compare hypotheses visually, and verify intuition with instant checks.",
      primaryCta: "Run Simulation",
      secondaryCta: "Reset Variables",
    }),
    sampleDataInterface: `interface SimulationPreset {\n  id: string;\n  label: string;\n  variables: Record<string, number>;\n  predictionPrompt: string;\n}`,
    sampleSeedJson: `[{ id: "sim-01", label: "Baseline Equilibrium", variables: { rate: 1.0, damping: 0.25 }, predictionPrompt: "What happens when rate doubles?" }]`,
    sections: [
      { section: "Lesson Control Bar", purpose: "Scenario presets, Play/Pause, and Reset action", layout: "Compact 1-row bar", keyDetails: "Keyboard accessible transport." },
      { section: "Interactive Lab Viewport", purpose: "Visualise cause-and-effect smoothly at 60fps", layout: "70/30 split: interactive Canvas/SVG stage left, parameter sliders & `tabular-nums` readouts right", keyDetails: "Immediate visual response per slider tick." },
      { section: "Principle Cards & Quick Knowledge Check", purpose: "Tie behaviour to underlying theory", layout: "3-column principle strip + interactive multi-choice check with instant explanation", keyDetails: "Clear accessible feedback states." },
    ],
    interactions: [
      { trigger: "Parameter sliders & presets", behaviour: "Recomputes model state live in real time", implementation: "Pure physics/math step function + requestAnimationFrame." },
    ],
    threeDGuidance: ["Use R3F 3D only when spatial geometry is required; crisp 2D Canvas/SVG communicates formulas faster."],
    assets: [{ asset: "Labelled SVG schematics", role: "Vector diagrams", direction: "Author clean WCAG AA diagrams directly in SVG." }],
  },
  {
    id: "collab-workspace",
    label: "Collaborative Workspace & Productivity",
    keywords: [
      "collaborative", "workspace", "kanban", "team", "project management", "planner",
      "notes", "calendar", "community", "forum", "board", "task",
    ],
    defaultCraft: "precision-saas",
    displayFont: "Plus Jakarta Sans (600, 700)",
    bodyFont: "DM Sans (400, 500)",
    monoFont: "JetBrains Mono (shortcuts, timestamps)",
    lightPalette: { canvas: "#F9F9FB", surface: "#FFFFFF", ink: "#18181B", muted: "#63636E", accent: "#4F46E5", accentAlt: "#10B981" },
    darkPalette: { canvas: "#111115", surface: "#191920", ink: "#F4F4F6", muted: "#8E8E9E", accent: "#6366F1", accentAlt: "#34D399" },
    defaultDark: false,
    heroPattern: "Collapsible workspace rail + crisp filterable canvas + right detail inspector drawer",
    sampleNavLinks: ["Active", "Board", "Timeline", "Team"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Shared Context Without Meeting Bloat.`,
      sub: "Organise active workstreams across board or list views with instant search, keyboard shortcuts, and slide-over editing.",
      primaryCta: "Create Item",
      secondaryCta: "Switch View",
    }),
    sampleDataInterface: `interface WorkspaceItem {\n  id: string;\n  title: string;\n  status: "Backlog" | "Active" | "Done";\n  owner: string;\n  priority: "Low" | "Normal" | "Urgent";\n}`,
    sampleSeedJson: `[{ id: "tsk-01", title: "Finalize launch typography audit", status: "Active", owner: "Maya K.", priority: "Urgent" }]`,
    sections: [
      { section: "Workspace Sidebar & Toolbar", purpose: "Switch projects, views, and filters cleanly", layout: "240px sidebar + 1-line filter/create toolbar", keyDetails: "Zero clutter; supports Board/List toggle." },
      { section: "Interactive Work Canvas", purpose: "Create, filter, reorder, and complete items fast", layout: "Single-level bordered rows or columns with empty-state CTA", keyDetails: "Optimistic state updates + localStorage persistence." },
      { section: "Inspector Drawer", purpose: "Edit metadata without losing canvas position", layout: "380px right slide-over panel with Escape dismiss", keyDetails: "Full keyboard focus support." },
    ],
    interactions: [
      { trigger: "Inline creation, status toggle & inspector drawer", behaviour: "Mutates workspace state immediately and renders empty recovery states", implementation: "React reducer + localStorage sync." },
    ],
    threeDGuidance: ["Keep productivity workspaces cleanly 2D for speed and crisp text clarity."],
    assets: [{ asset: "Typographic monogram avatars", role: "Attribution", direction: "Render crisp inline initials." }],
  },
  {
    id: "mobile-habit",
    label: "Mobile App, Student Tool & Habit Tracker",
    keywords: [
      "mobile", "habit", "fitness", "workout", "journal", "tracker", "sleep",
      "meditation", "pwa", "daily", "streak", "routine", "student", "flashcard", "pomodoro",
    ],
    defaultCraft: "tactile-craft",
    displayFont: "Outfit (600, 700)",
    bodyFont: "Plus Jakarta Sans (400, 500)",
    monoFont: "JetBrains Mono (streaks, timers, percentages)",
    lightPalette: { canvas: "#F7F8F6", surface: "#FFFFFF", ink: "#1A1E1A", muted: "#616860", accent: "#2D6A4F", accentAlt: "#D97706" },
    darkPalette: { canvas: "#101411", surface: "#181E19", ink: "#EFF4F0", muted: "#8C988E", accent: "#52B788", accentAlt: "#F59E0B" },
    defaultDark: false,
    heroPattern: "Thumb-friendly daily summary + >= 44px single-tap check actions + weekly momentum grid",
    sampleNavLinks: ["Today", "Streaks", "History", "Settings"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Quiet Daily Momentum.`,
      sub: "Log key routines in one tap, inspect weekly consistency at a glance, and stay focused without notification fatigue.",
      primaryCta: "Log Today",
      secondaryCta: "Add Routine",
    }),
    sampleDataInterface: `interface DailyRoutine {\n  id: string;\n  title: string;\n  targetPerWeek: number;\n  completedToday: boolean;\n  streakDays: number;\n}`,
    sampleSeedJson: `[{ id: "hab-01", title: "25m Deep Focus Block", targetPerWeek: 5, completedToday: false, streakDays: 12 }]`,
    sections: [
      { section: "Daily Progress Header", purpose: "Show today's focus & completion count immediately", layout: "Clean greeting + horizontal progress bar", keyDetails: "Zero bloated dashboard chrome." },
      { section: "Quick-Log Touch List", purpose: "Complete daily entries with >= 44px touch targets", layout: "Single-column cards with tactile check spring and undo option", keyDetails: "Persists streaks cleanly in localStorage." },
      { section: "Weekly Heatmap & Bottom Nav", purpose: "Visualise 7-day consistency and keep navigation in thumb reach", layout: "7-column consistency strip + sticky `<= 64px` mobile bottom nav", keyDetails: "Accessible text + icon pairs." },
    ],
    interactions: [
      { trigger: "Single-tap check & quick-add", behaviour: "Toggles completion, recalculates streak count, and animates check spring", implementation: "150ms scale bounce + persistent state." },
    ],
    threeDGuidance: ["No WebGL; prioritise instant load time and responsive mobile touch physics."],
    assets: [{ asset: "Consistent Lucide stroke icons", role: "Category clarity", direction: "Pair icons with clear labels." }],
  },
  {
    id: "travel-hospitality",
    label: "Travel, Itinerary & Hospitality Platform",
    keywords: [
      "travel", "itinerary", "hotel", "flight", "trip", "booking", "resort", "destination",
      "map", "tour", "guide", "nomad", "hostel", "airbnb", "vacation",
    ],
    defaultCraft: "tactile-craft",
    displayFont: "Fraunces (600, 700, tracking -0.025em)",
    bodyFont: "Plus Jakarta Sans (400, 500)",
    monoFont: "JetBrains Mono (dates, coordinates, flight codes, pricing)",
    lightPalette: { canvas: "#F8F6F1", surface: "#FFFFFF", ink: "#1B2024", muted: "#5F676E", accent: "#0F6270", accentAlt: "#C45D38" },
    darkPalette: { canvas: "#101418", surface: "#181E24", ink: "#F2F5F7", muted: "#93A0AB", accent: "#38A3B5", accentAlt: "#E07A55" },
    defaultDark: false,
    heroPattern: "Editorial destination stage paired with interactive multi-day route builder and live budget tally",
    sampleNavLinks: ["Destinations", "Itinerary", "Stays", "Budget"],
    headlineTemplate: (brand, subject) => ({
      h1: `${brand ? `${brand}: ` : ""}${subject || "Unrushed Routes. Planned To The Hour."}`,
      sub: "Curated local stops, real-time transit buffer awareness, and transparent trip budgeting inside one calm planner.",
      primaryCta: "Build Itinerary",
      secondaryCta: "Browse Guides",
    }),
    sampleDataInterface: `interface TripStop {\n  id: string;\n  dayNumber: number;\n  title: string;\n  neighbourhood: string;\n  category: "Stay" | "Eat" | "Transit" | "Explore";\n  timeSlot: string;\n  estimatedCostUsd: number;\n}`,
    sampleSeedJson: `[{ id: "stp-01", dayNumber: 1, title: "Kyoto Morning Market Walk", neighbourhood: "Nishiki", category: "Explore", timeSlot: "08:30", estimatedCostUsd: 24 }]`,
    sections: [
      { section: "Editorial Search & Date Strip", purpose: "Select destination, dates, and pace effortlessly", layout: "Single clean command strip over warm hero visual", keyDetails: "Responsive collapse on mobile." },
      { section: "Day-by-Day Interactive Timeline", purpose: "Add, reorder, and filter stops per day", layout: "60/40 split: active day timeline left, route summary & budget breakdown right", keyDetails: "Persists edits in `localStorage`." },
      { section: "Local Recommendations Grid", purpose: "Filter vetted stays, cafés, and cultural highlights", layout: "3-column grid with `All / Stay / Eat / Explore` tabs", keyDetails: "Zero cliché travel stock fluff." },
    ],
    interactions: [
      { trigger: "Day switcher & Add Stop drawer", behaviour: "Moves or appends stops to selected day and updates total trip budget", implementation: "Stateful array reducer + live currency formatter." },
    ],
    threeDGuidance: ["Skip heavy 3D globes unless global route arcs are central; crisp 2D SVG maps and timeline cards feel far cleaner."],
    assets: [{ asset: "Warm 4:3 destination cards + vector route pins", role: "Visual orientation", direction: "Maintain consistent tonal grading." }],
  },
];

export function hasKeyword(text: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  const re = new RegExp(`\\b${escaped}(?:s|es|ed|ing|ry|ries)?\\b`, "i");
  return re.test(text);
}

export const FEATURE_DETECTORS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bconfigurator|customis|customiz|variant|trim|finish|subscription box|roast\b/i, label: "Interactive configurator / variant selector with live totals" },
  { pattern: /\bbrew(?:ing)?\s*guide|recipe|tutorial|step-by-step|timer|ratio\b/i, label: "Interactive step-by-step guide / ratio & timer module" },
  { pattern: /\bpricing|plan|tier|billing\b/i, label: "Transparent pricing / subscription matrix with cadence toggle" },
  { pattern: /\bcheckout|cart|bag|order|purchase\b/i, label: "Slide-over bag / checkout drawer with inline validation" },
  { pattern: /\bsearch|filter|discover|discovery|sort|catalog\b/i, label: "Live multi-facet filtering & search with zero-result recovery" },
  { pattern: /\bchart|analytics|graph|visualisation|visualization|telemetry|metrics\b/i, label: "Interactive SVG/Canvas telemetry charts with hover tooltips" },
  { pattern: /\bhorizontal scroll|scroll-led|scroll storytelling|scroll choreography|lenis|gsap|single-origin stor|origin stor\b/i, label: "Scroll-linked narrative chapters with reduced-motion fallback" },
  { pattern: /\bbooking|appointment|reserve|calendar|schedule|waitlist|demo\b/i, label: "Interactive booking / reservation drawer with slot selection" },
  { pattern: /\bmap|location|store locator|pin\b/i, label: "Interactive location / explorer with filterable detail card" },
  { pattern: /\bdark mode|theme toggle|light\/dark\b/i, label: "Synchronised Light/Dark theme switch with WCAG AA parity" },
  { pattern: /\bauth|login|sign\s*in|role|admin|permissions\b/i, label: "Role-gated access boundary & protected view states" },
  { pattern: /\bexport|csv|pdf|markdown|download\b/i, label: "Client-side clean export (JSON / CSV / Markdown)" },
];

export const TONE_KEYWORDS = [
  "minimal", "monochrome", "editorial", "cinematic", "tactile", "premium", "brutalist",
  "art-directed", "playful", "warm", "industrial", "swiss", "luxury", "atmospheric", "technical",
  "futuristic", "cyberpunk", "botanical", "retro", "noir",
];

export function detectGoalFromText(idea: string, explicitGoal?: GoalCategory): GoalCategory {
  if (explicitGoal) return explicitGoal;
  const lower = idea.toLowerCase();
  if (/\b(revise|revision|exam|study|flashcard|feynman|syllabus|homework|quiz|biology|chemistry|calculus|memorise|memorize|thesis|lecture|coursework)\b/.test(lower)) {
    return "study";
  }
  if (/\b(midjourney|stable diffusion|fooocus|sdxl|flux|brand identity|moodboard|packaging|art direction|lighting brief|storyboard|shot list|visual world|illustration prompt|portrait of|concept art)\b/.test(lower)) {
    return "design";
  }
  if (/\b(prd|product requirements|pitch deck|pitch narrative|workshop|lesson plan|article|newsletter|campaign brief|speech|essay|whitepaper)\b/.test(lower)) {
    return "write";
  }
  return "build";
}

export function extractBrandName(idea: string): string | null {
  const quoted = idea.match(/\b(?:called|named|for)\s+["“]([^"”]{2,36})["”]/i);
  if (quoted) return quoted[1].trim();

  const match = idea.match(/\b(?:called|named)\s+([A-Z][A-Za-z0-9&-]{1,22}(?:\s+[A-Z][A-Za-z0-9&-]{1,18})?)/);
  if (match && !["A", "An", "The", "My", "Our"].includes(match[1])) {
    return match[1].trim();
  }
  return null;
}

export function stripImperativeLead(raw: string): string {
  let clean = raw.trim();
  const leadPatterns = [
    /^(?:please\s+)?(?:help\s+me\s+(?:to\s+)?(?:build|create|make|design|develop|craft|generate|write|launch|revise|study|learn|understand)\s+)/i,
    /^(?:please\s+)?(?:i\s+want\s+(?:you\s+)?to\s+(?:build|create|make|design|develop|craft|write|launch|revise|study)\s+)/i,
    /^(?:please\s+)?(?:build|create|make|design|develop|craft|generate|write|launch|revise|study)\s+(?:me\s+)?/i,
    /^(?:an?\s+|the\s+|my\s+|our\s+)+/i,
    /^(?:immersive|modern|sleek|interactive|responsive|production-ready|full-stack|high-converting|minimalist|creative|cinematic)\s+/i,
    /^(?:launch\s+)?(?:website|web\s*app|webapp|application|platform|landing\s*page|site|storefront|product|system|tool|brand\s*identity(?:\s+and\s+ui\s+visual\s+direction)?)\s+(?:for|about|of)\s+(?:an?\s+|the\s+|my\s+|our\s+)?/i,
    /^(?:an?\s+|the\s+|my\s+|our\s+)+/i,
  ];
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    for (const re of leadPatterns) {
      const next = clean.replace(re, "").trim();
      if (next && next !== clean) {
        clean = next;
        changed = true;
      }
    }
    if (!changed) break;
  }
  return clean.replace(/^[,.:;\-–—\s]+|[,.:;\-–—\s]+$/g, "");
}

export function toCleanTopicSubject(rawIdea: string, profile: DomainProfile, primaryReport?: VisualAnalysisReport): string {
  const trimmed = rawIdea.trim();
  if (!trimmed) {
    return primaryReport
      ? `${profile.label} from ${primaryReport.imageName}`
      : `${profile.label} specification`;
  }
  const withoutParens = trimmed.replace(/\s*\([^()]{4,160}\)/g, " ").replace(/\s+/g, " ").trim();
  const firstClause = (withoutParens || trimmed).split(/[.!?]/)[0]?.trim() || trimmed;
  const stripped = stripImperativeLead(firstClause);
  const candidate = stripped.length >= 3 ? stripped : firstClause;
  const titled = candidate.charAt(0).toUpperCase() + candidate.slice(1);
  if (titled.length <= 72) return titled;
  const sliced = titled.slice(0, 72);
  const lastSpace = sliced.lastIndexOf(" ");
  return (lastSpace > 24 ? sliced.slice(0, lastSpace) : sliced).replace(/[,.:;\-–—\s]+$/, "");
}

export type ExtractedEntities = {
  subtopics: string[];
  timelinesOrCounts: string[];
  audience: string | null;
  explicitTech: string[];
  domainNouns: string[];
};

const STOP_NOUNS = new Set([
  "app", "web", "website", "webapp", "site", "page", "platform", "tool", "system",
  "project", "build", "create", "make", "design", "modern", "clean", "sleek", "interactive",
  "responsive", "users", "user", "data", "page", "pages", "feature", "features", "mode",
  "dark", "light", "minimal", "with", "that", "this", "from", "into", "using", "about",
]);

export function extractEntities(idea: string, notes: string): ExtractedEntities {
  const full = `${idea}\n${notes}`.trim();
  const subtopics: string[] = [];

  const parenMatches = full.matchAll(/\(([^()]{4,140})\)/g);
  for (const m of parenMatches) {
    if (m[1].includes(",")) {
      for (const item of m[1].split(",")) {
        const clean = item.trim().replace(/^and\s+/i, "");
        if (clean.length >= 2 && clean.length <= 45) subtopics.push(clean);
      }
    }
  }

  const listMatch = full.match(
    /\b(?:with|covering|including|featuring|across)\s+([a-z0-9\s-]{3,42}(?:,\s*[a-z0-9\s-]{3,42}){1,5}(?:,?\s+and\s+[a-z0-9\s-]{3,42})?)/i
  );
  if (listMatch) {
    const rawItems = listMatch[1]
      .replace(/\band\b/gi, ",")
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length >= 3 && s.length <= 44);
    for (const item of rawItems) {
      if (!subtopics.some((s) => s.toLowerCase() === item.toLowerCase())) {
        subtopics.push(item);
      }
    }
  }

  const timelinesOrCounts: string[] = [];
  const countMatches = full.matchAll(
    /\b(\d+\s*(?:days?|weeks?|hours?|mins?|minutes?|slides?|pages?|cards?|questions?|steps?|sections?|tiers?))\b/gi
  );
  for (const m of countMatches) {
    if (!timelinesOrCounts.includes(m[1])) timelinesOrCounts.push(m[1]);
  }

  let audience: string | null = null;
  const audMatch = full.match(/\b(?:helping|targeting|built for|designed for|tailored for|aimed at)\s+([^.,;\n]{4,55})/i);
  if (audMatch) audience = audMatch[1].trim();

  const techList = [
    "GSAP", "ScrollTrigger", "Lenis", "Framer Motion", "Three.js", "R3F", "Spline",
    "WebGL", "Shaders", "Tailwind", "Supabase", "Postgres", "Drizzle", "Prisma",
    "Stripe", "Midjourney", "Fooocus", "SDXL", "Flux", "Figma",
  ];
  const explicitTech = techList.filter((t) => hasKeyword(full, t));

  const words = full
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 4 && !STOP_NOUNS.has(w.toLowerCase()));
  const domainNouns: string[] = [];
  for (const w of words) {
    const norm = w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    if (!domainNouns.includes(norm)) domainNouns.push(norm);
    if (domainNouns.length >= 6) break;
  }

  return {
    subtopics: subtopics.slice(0, 6),
    timelinesOrCounts: timelinesOrCounts.slice(0, 4),
    audience,
    explicitTech,
    domainNouns,
  };
}

function toPascalIdentifier(words: string[], fallback: string): string {
  const clean = words
    .map((w) => w.replace(/[^a-zA-Z0-9]/g, ""))
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join("");
  return clean ? `${clean}Record` : fallback;
}

export function synthesizeCustomProfile(
  rawIdea: string,
  entities: ExtractedEntities,
  tones: string[],
  prefersDarkHint: boolean
): DomainProfile {
  const cleanSubject = stripImperativeLead(rawIdea.split(/[.!?]/)[0] || rawIdea) || "Bespoke Digital Product";
  const shortTitle = cleanSubject.charAt(0).toUpperCase() + cleanSubject.slice(1, 56);
  const entityName = toPascalIdentifier(entities.domainNouns, "DomainItem");
  const primaryNoun = entities.domainNouns[0] || "Item";
  const secondaryNoun = entities.domainNouns[1] || "Category";

  const craft: Exclude<CraftPreset, "auto"> = tones.includes("swiss") || tones.includes("brutalist")
    ? "swiss-grid"
    : tones.includes("editorial")
    ? "editorial"
    : prefersDarkHint
    ? "spatial-dark"
    : "precision-saas";

  const navLinks = [
    "Overview",
    primaryNoun.slice(0, 14),
    entities.subtopics[0]?.split(" ")[0]?.slice(0, 14) || "Explorer",
    "Settings",
  ];

  const customSections: DomainSection[] = [
    {
      section: "Focused Application Shell & Navigation",
      purpose: `Orient users immediately around ${shortTitle} without visual clutter`,
      layout: `Sticky single-row bar: brand mark left, ${navLinks.join(" / ")} center, primary action CTA right`,
      keyDetails: "All controls `whitespace-nowrap` on desktop; accessible drawer on <= 768px.",
    },
    {
      section: `${shortTitle} Hero & Immediate Action Workspace`,
      purpose: "Deliver immediate clarity on value and let users act above the fold",
      layout: "Outcome headline + crisp action bar anchored directly above an interactive live workspace view",
      keyDetails: `Populated on frame 0 with realistic ${primaryNoun} records — never empty placeholder cards.`,
    },
    {
      section: `Filterable ${primaryNoun} & ${secondaryNoun} Explorer`,
      purpose: `Inspect, filter, and sort ${primaryNoun.toLowerCase()} records with instant feedback`,
      layout: "Search/filter toolbar + responsive hairline grid or sortable table with detail inspector drawer",
      keyDetails: "Includes empty-result recovery CTA and `tabular-nums` alignment on all numeric metrics.",
    },
    {
      section: "Creation / Configuration Drawer & Validation",
      purpose: `Create or update ${primaryNoun.toLowerCase()} entries without navigating away`,
      layout: "Right slide-over panel (`400px`) with explicit client validation and optimistic state update",
      keyDetails: "Escape key closes drawer cleanly; persists working state in `localStorage`.",
    },
  ];

  return {
    id: "custom-dynamic",
    label: shortTitle,
    keywords: [],
    defaultCraft: craft,
    displayFont: craft === "editorial" ? "Fraunces (600, 700, tracking -0.025em)" : "Bricolage Grotesque (600, 700, tracking -0.03em)",
    bodyFont: "Plus Jakarta Sans (400, 500, 600)",
    monoFont: "JetBrains Mono (tabular-nums for metrics, IDs, and specs)",
    lightPalette: { canvas: "#F8F8FA", surface: "#FFFFFF", ink: "#14161D", muted: "#5F6678", accent: "#3B4CE2", accentAlt: "#0D9488" },
    darkPalette: { canvas: "#0B0D12", surface: "#141822", ink: "#F1F4FA", muted: "#8E97AD", accent: "#6C7CFF", accentAlt: "#2DD4BF" },
    defaultDark: prefersDarkHint,
    heroPattern: `Bespoke interactive workspace tailored specifically to ${shortTitle}`,
    sampleNavLinks: navLinks,
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}${shortTitle}.`,
      sub: `Purpose-built interactive workspace for ${cleanSubject.toLowerCase()} — structured around live state, crisp visual hierarchy, and zero friction.`,
      primaryCta: `Launch ${primaryNoun}`,
      secondaryCta: "Inspect Workflow",
    }),
    sampleDataInterface: `interface ${entityName} {\n  id: string;\n  title: string;\n  category: string;\n  status: "Active" | "Draft" | "Completed";\n  metricValue: number;\n  updatedAt: string;\n}`,
    sampleSeedJson: `[{ id: "rec-01", title: "${shortTitle} — Sample Entry", category: "${primaryNoun}", status: "Active", metricValue: 92, updatedAt: "2026-12-01" }]`,
    sections: customSections,
    interactions: [
      {
        trigger: `Filter, search & inspect ${primaryNoun.toLowerCase()} records`,
        behaviour: "Updates visible records instantaneously and opens detail drawer on row/card selection",
        implementation: "Controlled React state + derived memoised comparator + Escape-dismissible drawer.",
      },
      {
        trigger: "Primary action creation / mutation",
        behaviour: "Validates inputs inline, updates state cleanly, and shows subtle non-blocking confirmation",
        implementation: "Optimistic reducer + `localStorage` persistence.",
      },
    ],
    threeDGuidance: [
      "Keep 2D unless spatial 3D visualization directly elevates comprehension; prioritise sub-50ms UI responsiveness.",
    ],
    assets: [
      {
        asset: `Inline SVG graphics & Lucide iconography tuned for ${shortTitle}`,
        role: "Visual clarity",
        direction: "Never invent external URLs; render crisp theme-matched vector elements.",
      },
    ],
  };
}
