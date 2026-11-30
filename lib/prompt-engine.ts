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

type DomainId =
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
  | "mobile-habit";

type DomainSection = {
  section: string;
  purpose: string;
  layout: string;
  keyDetails: string;
};

type DomainInteraction = {
  trigger: string;
  behaviour: string;
  implementation: string;
};

type DomainProfile = {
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
  headlineTemplate: (brand: string | null) => { h1: string; sub: string; primaryCta: string; secondaryCta: string };
  sampleDataInterface: string;
  sampleSeedJson: string;
  sections: DomainSection[];
  interactions: DomainInteraction[];
  threeDGuidance: string[];
  assets: Array<{ asset: string; role: string; direction: string }>;
};

type ResolvedCraftSpec = {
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

const CRAFT_STYLE_SPECS: Record<Exclude<CraftPreset, "auto">, ResolvedCraftSpec> = {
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

const DOMAIN_PROFILES: DomainProfile[] = [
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
      "electric bike", "aerospace", "robotics", "hardware", "configurator", "spatial", "webgl", "three.js", "spline", "3d",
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
    id: "healthcare-wellness",
    label: "Healthcare, Clinic & Botanical Wellness",
    keywords: [
      "dental", "dentist", "clinic", "medical", "doctor", "patient", "therapy", "therapist",
      "wellness", "skincare", "botanical", "serum", "spa", "dermatology", "pharmacy", "hospital", "care",
    ],
    defaultCraft: "tactile-craft",
    displayFont: "Cormorant Garamond or Fraunces (500, 600)",
    bodyFont: "Plus Jakarta Sans (400, 500)",
    monoFont: "JetBrains Mono (appointment slots & dosage/specs)",
    lightPalette: { canvas: "#F6F7F4", surface: "#FFFFFF", ink: "#15221E", muted: "#586862", accent: "#1F6354", accentAlt: "#C26D52" },
    darkPalette: { canvas: "#0E1614", surface: "#16221F", ink: "#EDF3F0", muted: "#93A69F", accent: "#4DB39B", accentAlt: "#E08D72" },
    defaultDark: false,
    heroPattern: "Calm high-trust editorial hero paired with instant service clarity and frictionless appointment/consultation drawer",
    sampleNavLinks: ["Treatments", "Practitioners", "Approach", "Book Visit"],
    headlineTemplate: (brand) => ({
      h1: `${brand ? `${brand}: ` : ""}Thoughtful Care. Unhurried Precision.`,
      sub: "Evidence-led practice designed around patient comfort, transparent pricing, and calm modern diagnostics.",
      primaryCta: "Book Consultation",
      secondaryCta: "Explore Treatments",
    }),
    sampleDataInterface: `interface ServiceOffering {\n  id: string;\n  title: string;\n  category: string;\n  durationMin: number;\n  priceLabel: string;\n  summary: string;\n  nextAvailable: string;\n}`,
    sampleSeedJson: `[{ id: "svc-01", title: "Comprehensive Diagnostic Consult", category: "Preventive", durationMin: 45, priceLabel: "$120", summary: "Full digital scan, personalised roadmap, zero surprise billing.", nextAvailable: "Tue · 10:30 AM" }]`,
    sections: [
      { section: "Calm Header & Direct Booking", purpose: "Immediate trust with clear hours/location and single booking action", layout: "Single-row header: wordmark, Treatments / Team / Pricing / FAQ, 'Book Visit' CTA", keyDetails: "Clean whitespace-nowrap typography with >= 44px mobile menu trigger." },
      { section: "High-Trust Editorial Hero", purpose: "Reassure visitors in under 4 seconds with warmth and clarity", layout: "Split 6/6 composition: serif headline + transparent care promise left, serene daylight studio portrait/frame right", keyDetails: "Avoid sterile blue-clinic clichés; lead with human warmth and clear next-available info." },
      { section: "Interactive Treatment Explorer", purpose: "Help patients/clients understand procedures, duration, and transparent costs", layout: "Category filter tabs + clean hairline expandable rows / cards", keyDetails: "Displays exact duration, what happens at each step, and upfront fee guidance." },
      { section: "Practitioner & Philosophy Split", purpose: "Build credibility through real credentials and approach", layout: "2-column specialist grid with quiet unboxed credential lines", keyDetails: "Zero inflated marketing fluff." },
      { section: "Appointment Slot Drawer", purpose: "Convert visitors into confirmed bookings smoothly", layout: "Slide-over scheduler drawer with practitioner/day/slot selection and inline form validation", keyDetails: "Shows instant confirmation summary with calendar export cue." },
    ],
    interactions: [
      { trigger: "Treatment category filter & accordion", behaviour: "Filters offerings cleanly and expands plain-language prep/recovery details", implementation: "Accessible `<button aria-expanded>` disclosure panels with smooth height/opacity transitions." },
      { trigger: "Booking drawer slot selection", behaviour: "Locks chosen date/time slot, validates contact fields, and outputs confirmation state", implementation: "Multi-step state inside slide-over dialog with Escape handling." },
    ],
    threeDGuidance: ["Skip WebGL/3D; prioritise calm readability, fast load time, and crystal-clear WCAG AA contrast."],
    assets: [{ asset: "Warm natural daylight portraits & calm botanical textures", role: "Hero and practitioner cards", direction: "Use serene, high-legibility photography or calm inline SVG/gradient frames." }],
  },
  {
    id: "architecture-realestate",
    label: "Architecture, Interiors & Property Showcase",
    keywords: [
      "architecture", "architect", "interior", "real estate", "property", "villa", "apartment",
      "residence", "housing", "penthouse", "estate", "floorplan", "spatial", "timber", "concrete",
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
      { section: "Architectural Thesis Hero", purpose: "Set spatial restraint and scale immediately", layout: "12-column asymmetric split: oversized serif headline + unboxed coordinates/availability", keyDetails: "Framed 16:9 architectural elevation with masked entrance reveal." },
      { section: "Staggered Project & Floorplan Gallery", purpose: "Compare residences with clear dimensions and spatial plans", layout: "Alternating 7/5 asymmetric frames + toggleable Blueprint / Interior View", keyDetails: "Quiet inline metadata (`01 · Zurich · 410 m² · 2026`)." },
      { section: "Materiality & Viewing Inquiry", purpose: "Showcase tactile material palette and capture viewing requests", layout: "Material swatch strip + inline private-viewing drawer", keyDetails: "Validates preferred dates cleanly." },
    ],
    interactions: [
      { trigger: "Floorplan / Photography view toggle", behaviour: "Cross-fades between architectural elevation photos and clean vector floorplan schematics", implementation: "Controlled per-project state with clean SVG vector plan support." },
    ],
    threeDGuidance: ["Use WebGL walkthroughs only if interactive spatial orbiting is explicitly central; crisp photographic parallax is stronger for architectural craft."],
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
      sub: "Seasonal capsule constructed in Japanese milled textiles — limited numbered runs with architectural drape.",
      primaryCta: "Shop Drop 04",
      secondaryCta: "View Lookbook",
    }),
    sampleDataInterface: `interface GarmentItem {\n  id: string;\n  sku: string;\n  name: string;\n  fabric: string;\n  sizes: Array<"S" | "M" | "L" | "XL">;\n  priceUsd: number;\n}`,
    sampleSeedJson: `[{ id: "garm-01", sku: "DRP04-01", name: "480gsm Boxed Heavy Hoodie", fabric: "100% Loopback Cotton", sizes: ["S", "M", "L", "XL"], priceUsd: 210 }]`,
    sections: [
      { section: "Stark Editorial Header", purpose: "Minimal brand mark + category anchors + Bag drawer", layout: "Fixed 1px bordered header with bold grotesque typography", keyDetails: "Crisp uppercase tracking without pill buttons." },
      { section: "Capsule Lookbook Hero", purpose: "Command attention with dramatic silhouette framing", layout: "Split full-bleed campaign frame + stark headline & single drop CTA", keyDetails: "Quick-jump index numbers (`01 / 06`) along edge." },
      { section: "Grid Lookbook & Quick-Size Matrix", purpose: "Browse silhouettes and pick exact size in one interaction", layout: "Exposed 1px grid separating 3/4 portrait garment cards with inline hover size picker", keyDetails: "Clicking a size adds directly to Bag drawer without page navigation." },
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
      "portfolio", "studio", "creative", "agency", "editorial", "monochrome", "asymmetric",
      "typography", "showreel", "case study", "gallery", "exhibition", "designer", "photographer", "film director",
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
      "api", "sdk", "cli", "devtools", "terminal", "ide", "compiler", "documentation",
      "developer platform", "webhook", "graphql", "rust", "typescript sdk", "sandbox",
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
      { section: "Minimal Developer Header", purpose: "Fast jumps to docs, playground, and GitHub/quickstart", layout: "Compact 1-row bar with crisp whitespace-nowrap links", keyDetails: "No visual clutter." },
      { section: "Hero + Interactive Code Playground", purpose: "Let engineers run and inspect real output immediately", layout: "Split workbench: editable config/payload left, formatted response right + Copy CLI command", keyDetails: "Includes live tab switching (`TypeScript / CLI / REST`) and copy confirmation." },
      { section: "Architecture & Guarantee Benchmarks", purpose: "Prove latency, bundle weight, and reliability", layout: "3-column metric strip in `tabular-nums` + inline hairline SVG flow diagram", keyDetails: "Every number states units and conditions." },
    ],
    interactions: [
      { trigger: "Runtime tab switch & Run trigger", behaviour: "Swaps syntax-formatted snippet and executes live simulated/real output", implementation: "Controlled tab state + instant clipboard copy state." },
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
      { section: "Liquidity & Cashflow Strip", purpose: "Display net position and 30-day inflow/outflow cleanly", layout: "4 KPI tiles + interactive SVG cashflow area/bar chart", keyDetails: "Every currency value strictly aligned via `tabular-nums`." },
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
      "notes", "calendar", "community", "forum", "board", "task", "crm",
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
];

// Word-boundary matcher so "guides" NEVER triggers "ide", "stories" never triggers "rest", etc.
function hasKeyword(text: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
  const re = new RegExp(`\\b${escaped}(?:s|es|ed|ing|ry|ries)?\\b`, "i");
  return re.test(text);
}

const FEATURE_DETECTORS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bconfigurator|customis|customiz|variant|trim|finish|subscription box|roast\b/i, label: "Interactive configurator / variant selector with live totals" },
  { pattern: /\bbrew(?:ing)?\s*guide|recipe|tutorial|step-by-step|timer|ratio\b/i, label: "Interactive step-by-step guide / ratio & timer module" },
  { pattern: /\bpricing|plan|tier|billing\b/i, label: "Transparent pricing / subscription matrix with cadence toggle" },
  { pattern: /\bcheckout|cart|bag|order|purchase\b/i, label: "Slide-over bag / checkout drawer with inline validation" },
  { pattern: /\bsearch|filter|discover|discovery|sort|catalog\b/i, label: "Live multi-facet filtering & search with zero-result recovery" },
  { pattern: /\bchart|analytics|graph|visualisation|visualization|telemetry|metrics\b/i, label: "Interactive SVG/Canvas telemetry charts with hover tooltips" },
  { pattern: /\bhorizontal scroll|scroll-led|scroll storytelling|scroll choreography|lenis|gsap|single-origin stor|origin stor\b/i, label: "Scroll-linked narrative chapters with reduced-motion fallback" },
  { pattern: /\bbooking|appointment|reserve|calendar|schedule|waitlist|demo\b/i, label: "Interactive booking / reservation drawer with slot selection" },
  { pattern: /\bmap|location|store locator|pin\b/i, label: "Interactive location / origin explorer with filterable detail card" },
  { pattern: /\bdark mode|theme toggle|light\/dark\b/i, label: "Synchronised Light/Dark theme switch with WCAG AA parity" },
];

const TONE_KEYWORDS = [
  "minimal", "monochrome", "editorial", "cinematic", "tactile", "premium", "brutalist",
  "art-directed", "playful", "warm", "industrial", "swiss", "luxury", "atmospheric", "technical",
];

function detectGoalFromText(idea: string, explicitGoal?: GoalCategory): GoalCategory {
  if (explicitGoal) return explicitGoal;
  const lower = idea.toLowerCase();
  if (/\b(revise|revision|exam|study|flashcard|feynman|syllabus|homework|quiz|biology|chemistry|calculus|memorise|memorize|thesis|lecture|coursework)\b/.test(lower)) {
    return "study";
  }
  if (/\b(midjourney|brand identity|moodboard|packaging|art direction|lighting brief|storyboard|shot list|visual world|illustration prompt)\b/.test(lower)) {
    return "design";
  }
  if (/\b(prd|product requirements|pitch deck|pitch narrative|workshop|lesson plan|article|newsletter|campaign brief|speech)\b/.test(lower)) {
    return "write";
  }
  return "build";
}

function extractBrandName(idea: string): string | null {
  const quoted = idea.match(/\b(?:called|named|for)\s+["“]([^"”]{2,36})["”]/i);
  if (quoted) return quoted[1].trim();

  const match = idea.match(/\b(?:called|named)\s+([A-Z][A-Za-z0-9&-]{1,22}(?:\s+[A-Z][A-Za-z0-9&-]{1,18})?)/);
  if (match && !["A", "An", "The", "My", "Our"].includes(match[1])) {
    return match[1].trim();
  }
  return null;
}

function stripImperativeLead(raw: string): string {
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

function toCleanTopicSubject(rawIdea: string, profile: DomainProfile, primaryReport?: VisualAnalysisReport): string {
  const trimmed = rawIdea.trim();
  if (!trimmed) {
    return primaryReport
      ? `${profile.label} from ${primaryReport.imageName}`
      : `${profile.label} specification`;
  }
  const firstClause = trimmed.split(/[.!?]/)[0]?.trim() || trimmed;
  const stripped = stripImperativeLead(firstClause);
  const candidate = stripped.length >= 3 ? stripped : firstClause;
  const titled = candidate.charAt(0).toUpperCase() + candidate.slice(1);
  if (titled.length <= 72) return titled;
  const sliced = titled.slice(0, 72);
  const lastSpace = sliced.lastIndexOf(" ");
  return (lastSpace > 24 ? sliced.slice(0, lastSpace) : sliced).replace(/[,.:;\-–—\s]+$/, "");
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
    objective = `Coach me through "${label}" using ${format} — build first-principles intuition, causal diagrams, mark-scheme traps, and an answer-gated active recall quiz.`;
  } else if (goal === "design") {
    objective = `Create a cohesive art-direction specification and 3 copy-ready visual prompts for "${label}" (${profile.label}), including colour harmony, surface materiality, and studio lighting ratios.`;
  } else if (goal === "write") {
    objective = `Craft an assertion-first ${format} for "${label}" opening with clear reader stakes, structured argument flow, verified metric placeholders, and tight domain prose.`;
  } else {
    objective = `Build a complete ${profile.label} centered around "${label}" with clear navigation, core interactive workflows, realistic typed domain data, responsive desktop/mobile layouts, and full loading/empty/error states.`;
  }

  return {
    objective,
    isShort: true,
    briefNotice: `Short brief ("${trimmed}") expanded automatically with inferred ${profile.label} structure. Add target users, sections, or constraints in the sidebar anytime to refine.`,
  };
}

type ExtractedEntities = {
  subtopics: string[];
  timelinesOrCounts: string[];
  audience: string | null;
  explicitTech: string[];
};

function extractEntities(idea: string, notes: string): ExtractedEntities {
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

  const listMatch = full.match(/\b(?:with|covering|including|featuring|across)\s+([a-z0-9\s-]{3,42}(?:,\s*[a-z0-9\s-]{3,42}){1,5}(?:,?\s+and\s+[a-z0-9\s-]{3,42})?)/i);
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
  const countMatches = full.matchAll(/\b(\d+\s*(?:days?|weeks?|hours?|mins?|minutes?|slides?|pages?|cards?|questions?|steps?|sections?|tiers?))\b/gi);
  for (const m of countMatches) {
    if (!timelinesOrCounts.includes(m[1])) timelinesOrCounts.push(m[1]);
  }

  let audience: string | null = null;
  const audMatch = full.match(/\b(?:helping|targeting|built for|designed for|tailored for)\s+([^.,;\n]{4,55})/i);
  if (audMatch) audience = audMatch[1].trim();

  const techList = ["GSAP", "ScrollTrigger", "Lenis", "Framer Motion", "Three.js", "R3F", "Spline", "WebGL", "Shaders", "Tailwind", "Supabase", "Stripe", "Midjourney", "Figma"];
  const explicitTech = techList.filter((t) => hasKeyword(full, t));

  return {
    subtopics: subtopics.slice(0, 6),
    timelinesOrCounts: timelinesOrCounts.slice(0, 4),
    audience,
    explicitTech,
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
    const alreadySimilar = sections.some((existing) =>
      existing.section.toLowerCase().includes(sec.section.split(" ")[0].toLowerCase())
    );
    if (!alreadySimilar) {
      sections.splice(Math.max(1, sections.length - 1), 0, sec);
    }
  };

  if (/\b(subscription|subscribe|recurring|cadence|monthly box)\b/i.test(lower)) {
    insertBeforeLast({
      section: "Interactive Subscription & Cadence Builder",
      purpose: "Let buyers configure grind/option, bag size or tier, and delivery frequency with live discount math",
      layout: "Split configurator: stepped choice controls left, live order preview & price breakdown right",
      keyDetails: "Switching cadence (`Weekly / Bi-Weekly / Monthly`) updates recurring savings in `tabular-nums` cleanly.",
    });
  }

  if (/\b(brew guide|brewing guide|recipe|tutorial|step-by-step|timer)\b/i.test(lower)) {
    insertBeforeLast({
      section: "Interactive Brewing & Method Guides",
      purpose: "Teach repeatable craft with ratio calculators and interactive step progression",
      layout: "Method tabs (`V60 / Espresso / AeroPress`) + serving scaler slider + numbered pouring step list",
      keyDetails: "Adjusting dose/cups dynamically scales water weight in grams and step durations.",
    });
  }

  if (/\b(single-origin|origin stor|provenance|farm stor|grower)\b/i.test(lower) && profile.id === "culinary-roastery") {
    insertBeforeLast({
      section: "Single-Origin Field Stories",
      purpose: "Showcase farm altitude, varietals, and harvest narrative without text clutter",
      layout: "Scroll-linked 60/40 narrative chapters paired with clean regional elevation indices",
      keyDetails: "Quiet unboxed metadata line per farm (`Ethiopia · Yirgacheffe · 2,050m · Natural`).",
    });
  }

  if (/\b(booking|appointment|calendar|schedule|slot)\b/i.test(lower) && profile.id !== "healthcare-wellness") {
    insertBeforeLast({
      section: "Interactive Slot Booking & Confirmation",
      purpose: "Capture scheduled sessions or visits cleanly without third-party redirects",
      layout: "Slide-over or embedded date/time picker with validated contact fields",
      keyDetails: "Shows confirmed summary receipt on submit.",
    });
  }

  // Ensure any explicit subtopics named by the user that aren't already represented get woven in
  for (const rawTopic of entities.subtopics) {
    const clean = rawTopic.replace(/^\w/, (c) => c.toUpperCase());
    const covered = sections.some(
      (s) => s.section.toLowerCase().includes(rawTopic.toLowerCase()) || s.purpose.toLowerCase().includes(rawTopic.toLowerCase())
    );
    if (!covered && sections.length < 7) {
      insertBeforeLast({
        section: clean,
        purpose: `Dedicated interactive module delivering ${rawTopic}`,
        layout: "Modular 2-column hairline layout integrated cleanly into main vertical rhythm",
        keyDetails: `Backed by realistic typed data and real client state handlers for ${rawTopic}.`,
      });
    }
  }

  return sections.slice(0, 7);
}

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

export function analyzeBrief(input: EngineInput): BriefAnalysis {
  const combinedText = `${input.idea}\n${input.additionalNotes}`.trim();
  const lower = combinedText.toLowerCase();
  const goal = detectGoalFromText(combinedText, input.goal);

  let bestProfile = DOMAIN_PROFILES[6]; // default fallback: editorial-portfolio if zero keywords match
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

  const reports = input.visualReports ?? [];
  if (bestScore <= 0) {
    if (reports.length > 0) {
      const r = reports[0];
      if (r.depthCue === "Atmospheric / 3D Lighting") bestProfile = DOMAIN_PROFILES.find((p) => p.id === "spatial-launch")!;
      else if (r.density === "High-Density Workspace") bestProfile = DOMAIN_PROFILES.find((p) => p.id === "saas-analytics")!;
      else if (r.viewportClass === "Mobile Portrait") bestProfile = DOMAIN_PROFILES.find((p) => p.id === "mobile-habit")!;
      else bestProfile = DOMAIN_PROFILES.find((p) => p.id === "editorial-portfolio")!;
    } else {
      bestProfile = DOMAIN_PROFILES.find((p) => p.id === "editorial-portfolio")!;
    }
  }

  const features = FEATURE_DETECTORS.filter((d) => d.pattern.test(combinedText)).map((d) => d.label);
  const tones = TONE_KEYWORDS.filter((t) => hasKeyword(combinedText, t));
  const brandName = extractBrandName(input.idea);
  const entities = extractEntities(input.idea, input.additionalNotes);
  const primaryReport = reports[0];
  const hasVisualEvidence = reports.length > 0;

  const explicitDark = /\bdark\s*(mode|theme|interface|ui|canvas|background)?\b/i.test(combinedText);
  const explicitLight = /\blight\s*(mode|theme|interface|ui|canvas|background)?\b/i.test(combinedText);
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
      { role: "Canvas", hex: palette.canvas, note: `60% primary canvas (${bestProfile.label}).` },
      { role: "Surface", hex: palette.surface, note: "30% structural surface & cards." },
      { role: "Ink", hex: palette.ink, note: "Primary high-contrast typography." },
      { role: "Muted Ink", hex: palette.muted, note: "Secondary descriptions & metadata." },
      { role: "Primary Accent", hex: palette.accent, note: "10% focal CTAs & active states." },
      { role: "Secondary Accent", hex: palette.accentAlt, note: "Secondary highlights & data curves." }
    );
  }

  const wants3D =
    input.threeD &&
    (bestProfile.id === "spatial-launch" ||
      /\b(3d|three\.js|webgl|spline|r3f|orbit|spatial|mesh|glb)\b/i.test(lower) ||
      primaryReport?.depthCue === "Atmospheric / 3D Lighting");

  const wantsScrollChoreography =
    input.motion === "Cinematic" || /\b(scroll|parallax|storytelling|reveal|pin|sticky|gsap|lenis)\b/i.test(lower);

  const rawSubject = input.idea.trim();
  const subject = toCleanTopicSubject(rawSubject, bestProfile, primaryReport);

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
      "app/layout.tsx — Google Fonts pairing (`next/font/google`), metadata, and `<MotionConfig reducedMotion='user'>`",
      "app/globals.css — `:root` CSS variables block, `:focus-visible` ring, and reduced-motion rules",
      "app/page.tsx — Page composition uniting ordered sections",
      "components/Header.tsx — 3-zone sticky header + accessible mobile drawer",
      "components/HeroSection.tsx — Asymmetric focal hero, masked display headline reveal, and primary CTAs",
      ...(analysis.wants3D ? ["components/SceneCanvas.tsx — Dynamic R3F 3D stage (`ssr: false`) + instant 2D poster fallback"] : []),
      "components/CoreExperience.tsx — Interactive domain features, filters/configurators, and drawers",
      "lib/data.ts — Typed domain interfaces & realistic seeded dataset",
    ];
  }
  if (lower.includes("vite") || lower.includes("react")) {
    return [
      "src/index.css — `:root` CSS variables, grain/atmosphere layers, and reduced-motion rules",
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
  return [
    "src/styles/tokens.css — Design system CSS custom properties",
    "src/components/ — Modular single-responsibility sections",
    "src/lib/data.ts — Domain types & realistic seeded data",
  ];
}

function agentWorkflowDirectives(target: BuildTarget): { roleLine: string; loopSteps: string[] } {
  switch (target) {
    case "Claude Code":
      return {
        roleLine: "Operate as a senior staff frontend architect inside Claude Code.",
        loopSteps: [
          "Inspect the existing repo tree, `package.json`, and CSS setup before editing; preserve existing configs.",
          "Lock the `:root` tokens and `lib/data.ts` interface first, then implement modular interactive components with zero `// ...` omissions.",
          "Run `npm run build` (and lint/typecheck if configured), resolve every error, and verify `1440px`, `768px`, and `390px` viewports.",
        ],
      };
    case "Cursor":
      return {
        roleLine: "Operate in Cursor Agent Mode as a principal design engineer.",
        loopSteps: [
          "Read `package.json` and global styles first so new components integrate natively without unnecessary rewrites.",
          "Write complete, stateful components wired to real seeded data rather than stub comments.",
          "Check the live preview across desktop and mobile widths to confirm zero console errors or clipping.",
        ],
      };
    case "OpenAI Codex":
      return {
        roleLine: "Operate as an autonomous senior frontend engineer in OpenAI Codex.",
        loopSteps: [
          "Inspect workspace structure first, implement CSS tokens + typed data + components cleanly, and run build/typecheck before finishing.",
        ],
      };
    case "v0":
    case "Lovable":
    case "Bolt":
      return {
        roleLine: `Act as a principal design-systems engineer in ${target}.`,
        loopSteps: [
          "Build complete interactive client states (filters, drawers, forms, empty states) wired to realistic domain data.",
          "Ensure the above-the-fold hero renders cleanly on frame 0 with crisp typography and zero broken external image links.",
        ],
      };
    default:
      return {
        roleLine: `Operate as a principal product designer and senior frontend architect (${target}).`,
        loopSteps: [
          "Define tokens & typed data first, implement all interactive states end-to-end without placeholders, and verify contrast + responsive breakpoints.",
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

function buildContextAlignedBans(
  craftSpec: ResolvedCraftSpec,
  combinedText: string
): string[] {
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
  const topic = expanded.objective || "the uploaded study material / visual notes";
  const depth = input.depth || "Exam-ready mastery";
  const subtopics = analysis.entities.subtopics;
  const timelines = analysis.entities.timelinesOrCounts;

  const visualRead = reports.length
    ? [
        ...reports[0].observations,
        `Study visual (${reports[0].imageName}): "${input.referenceIntent}". Transcribe labels/equations accurately; mark anything unclear instead of guessing.`,
      ]
    : [
        `Cognitive framework: ${format} (${depth}) tailored for ${input.target}.`,
        ...(subtopics.length ? [`Extracted target pathways/chapters: ${subtopics.join(" -> ")}.`] : []),
        ...(timelines.length ? [`Stated timeline constraint: ${timelines.join(", ")}.`] : []),
      ];

  const designTokens = [
    { token: "Method", value: format, rationale: "Replaces passive reading with effortful retrieval." },
    { token: "Target AI", value: input.target, rationale: "Structures turn-by-turn quizzing and strict grading." },
    { token: "Rigor", value: depth, rationale: "Calibrates question synthesis depth and mark-scheme strictness." },
    ...(subtopics.length ? [{ token: "Pillars", value: subtopics.join(" · "), rationale: "Guarantees balanced coverage across every named sub-topic." }] : []),
  ];

  const pageArchitecture: DomainSection[] = [
    {
      section: "01. 60-Second Calibration Probe",
      purpose: "Identify weak spots before dumping explanations",
      layout: "Ask 2 rapid diagnostic questions (or skip straight to Phase 02 if I reply 'start')",
      keyDetails: subtopics.length ? `Target ${subtopics.join(", ")}.` : "Pinpoint foundational vs application gaps.",
    },
    {
      section: "02. First-Principles Intuition & Causal Chain",
      purpose: "Anchor WHY the mechanism works before terminology memorisation",
      layout: "5-sentence plain-English hook + 1 concrete everyday analogy + ASCII causal diagram (`Input -> Step -> Output`)",
      keyDetails: "Zero textbook prose walls.",
    },
    {
      section: "03. Mark-Scheme Contrast & Examiner Traps",
      purpose: "Prevent predictable point-losing phrasing mistakes",
      layout: "Table comparing [Common Vague Answer] vs [Full-Marks Keyword Precision] + 3–5 specific traps",
      keyDetails: "Highlight exact command words (`State`, `Explain`, `Predict`).",
    },
    {
      section: "04. Worked Application Walkthrough",
      purpose: "Model full-credit reasoning on an unfamiliar scenario",
      layout: "1 multi-part exam question solved step-by-step with point allocation notes",
      keyDetails: "Show every logical bridge clearly.",
    },
    {
      section: "05. Answer-Gated Active Recall Quiz (HARD STOP)",
      purpose: "Test real retrieval without spoiling answers",
      layout: "5 tiered questions (2 Recall, 2 Application/Scenario Twist, 1 Synthesis) + prompt: `Reply with 1–5 for grading`",
      keyDetails: "STRICT INVARIANT: STOP immediately after Question 5. Never print answers or hints until I reply.",
    },
  ];

  const interactionMap: DomainInteraction[] = [
    {
      trigger: "Turn 1 Gate -> Turn 2 Grading",
      behaviour: "Presents quiz cleanly with zero spoilers, then grades my submitted attempt strictly against mark-scheme criteria",
      implementation: `Convert missed concepts into a ${timelines.length ? timelines[0] : "1d / 3d / 7d"} spaced-repetition repair plan.`,
    },
  ];

  const buildSequence = [
    "Establish intuition + everyday analogy + ASCII causal sequence.",
    "Present high-yield breakdown + [Vague Phrasing vs Top-Band Precision] table.",
    "Solve 1 worked example aloud, then output 5 Active Recall questions and WAIT for my reply.",
    "After I reply, grade strictly, diagnose blind spots, and drill weak spots.",
  ];

  const acceptanceCriteria = [
    "Quiz answers are 100% WITHHELD until my attempt is submitted.",
    "Every abstract term pairs intuition with crisp causal structure.",
    "Examiner traps contrast exact mark-earning keywords.",
  ];

  const assumptions = [
    ...(expanded.briefNotice ? [expanded.briefNotice] : []),
    reports.length > 0
      ? "Attached diagram/notes will be inspected carefully; unclear handwriting will be flagged."
      : "No syllabus/mark-scheme pasted; calibrated to rigorous standard exam expectations.",
  ];

  const title = `Study Coach: ${analysis.subject.slice(0, 56)}${analysis.subject.length > 56 ? "..." : ""}`;

  const masterPrompt = [
    `# Exam Mastery & Active Recall Prompt: ${title}`,
    "",
    `Act as a world-class cognitive scientist, subject tutor, and strict examiner inside **${input.target}**. Coach me through the topic below using **${format}** at **${depth}** rigor.`,
    "",
    "## 01. Topic Scope",
    `- **Subject / Goal:** ${topic}`,
    ...(subtopics.length ? [`- **Must-Cover Pillars:** ${subtopics.map((s) => `\`${s}\``).join(" · ")}`] : []),
    ...(timelines.length ? [`- **Exam Timeline:** ${timelines.join(" · ")}`] : []),
    ...(input.additionalNotes.trim() ? [`- **Extra Constraints:** ${input.additionalNotes.trim()}`] : []),
    ...(reports.length > 0 ? [`- **Attached Notes / Diagram:** ${input.imageNames.join(", ")} — inspect every label and flag anything illegible explicitly.`] : []),
    "",
    "## 02. Tutoring Rules (Non-Negotiable)",
    "- **Intuition First:** Explain *why* before naming jargon; anchor with 1 everyday analogy.",
    "- **Zero Answer Spoiling:** When you finish printing Question 5, **STOP**. Do NOT print hints, solutions, or answer keys until I reply.",
    "- **Mark-Scheme Precision:** Always contrast vague wording with full-credit phrasing.",
    "",
    "## 03. Session Structure",
    ...pageArchitecture.map((s) => `### ${s.section}\n- **Format:** ${s.layout}\n- **Focus:** ${s.keyDetails}`),
    "",
    "## 04. Turn-by-Turn Loop & Quality Checks",
    ...buildSequence.map((s, idx) => `${idx + 1}. ${s}`),
    ...acceptanceCriteria.map((c) => `- [ ] ${c}`),
  ].join("\n");

  return {
    title,
    summary: `Adaptive ${format} study coach for ${input.target}${subtopics.length ? ` (${subtopics.slice(0, 3).join(", ")})` : ""} with mark-scheme traps and answer-gated quizzing.`,
    goal: "study",
    domain: "Study & Exam Revision",
    visualRead,
    designTokens,
    pageArchitecture,
    interactionMap,
    motionPlan: ["Clear conversational pacing with hard gating before revealing solutions."],
    threeDPlan: ["Use ASCII causal diagrams and contrast tables cleanly."],
    assetPlan: [{ asset: "Syllabus / notes", role: "Grounding context", direction: "Paste mark schemes if syllabus-specific phrasing matters." }],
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
  const { craftSpec, entities, mergedSwatches, subject, brandName } = analysis;
  const primaryHex = mergedSwatches[0]?.hex ?? "#F7F2EA";
  const accentHex = mergedSwatches[4]?.hex ?? "#B94E22";

  const visualRead = reports.length
    ? [...reports[0].observations, `Reference (${reports[0].imageName}): "${input.referenceIntent}".`]
    : [
        isDesign
          ? `${craftSpec.label} art direction anchored in ${primaryHex} ground and ${accentHex} focal accent.`
          : `${format} narrative crafted at ${input.depth} precision${entities.audience ? ` for ${entities.audience}` : ""}.`,
      ];

  const designTokens = isDesign
    ? [
        ...mergedSwatches.map((s) => ({ token: `Color / ${s.role}`, value: s.hex, rationale: s.note })),
        { token: "Craft Language", value: craftSpec.label, rationale: "Sets physical materiality, lighting mood, and composition discipline." },
      ]
    : [
        { token: "Format", value: format, rationale: "Aligns narrative flow to stakeholder decisions." },
        { token: "Target AI", value: input.target, rationale: "Optimises argument precision and conciseness." },
      ];

  const expanded = expandShortObjective(input.idea, subject, goal, analysis.profile, format);
  const objectiveText = expanded.objective || `Develop ${format} from the attached visual reference.`;
  const cleanSubject = subject;

  const heroVisualPrompt = [
    `${brandName ? `${brandName}, ` : ""}${cleanSubject}`,
    `editorial hero composition, tactile surface texture (${craftSpec.id === "tactile-craft" ? "uncoated cotton paper grain, natural ceramic & matte mineral tones" : "clean architectural matte finish, fine film grain"})`,
    `colour harmony of ${primaryHex} and ${accentHex}, 4200K warm directional studio key light at 45 degrees with soft rim separation`,
    `shot on 50mm prime f/2.8, generous negative space for headline placement`,
    `--ar 16:9 --style raw --no neon bloom, waxy plastic skin, cluttered text overlays, stock watermarks`,
  ].join(", ");

  const macroVisualPrompt = [
    `Close-up macro material study of ${brandName || cleanSubject}`,
    `shallow depth of field 85mm f/2.0 macro lens, grazing side light revealing micro-texture, natural shadows, matching ${primaryHex} and ${accentHex} palette`,
    `--ar 4:3 --style raw --no CGI gloss, artificial lens flare, gibberish typography`,
  ].join(", ");

  const lifestyleVisualPrompt = [
    `Editorial still life / environmental portrait for ${brandName || cleanSubject}`,
    `natural window daylight, authentic tactile props, balanced rule-of-thirds framing, cohesive warm editorial colour grade`,
    `--ar 3:4 --style raw --no oversaturated HDR, cheesy stock smile, visual clutter`,
  ].join(", ");

  const pageArchitecture: DomainSection[] = isDesign
    ? [
        { section: "01. Visual Thesis & Surface Materiality", purpose: "Lock atmosphere, era/craft cues, and tactile materials", layout: craftSpec.atmosphere, keyDetails: craftSpec.surfacePhysics },
        { section: "02. Palette & Optical Lighting Contract", purpose: "Prevent muddy midtones or plastic highlights", layout: "60-30-10 `:root` CSS variables + 4200K directional key / soft fill ratios", keyDetails: "Verify WCAG AA contrast on any overlay typography." },
        { section: "03. 3 Ready-to-Paste Visual Prompts", purpose: "Produce cohesive hero, macro texture, and editorial portrait frames", layout: "Hero (16:9) · Macro Texture (4:3) · Lifestyle Editorial (3:4)", keyDetails: "Includes exact `--ar`, `--style raw`, and `--no` negative bans." },
      ]
    : [
        { section: "01. Reader Tension & Core Thesis", purpose: "Hook the reader with concrete stakes in the first 3 lines", layout: "Assertion headline + 3-line framing paragraph", keyDetails: `Written specifically for ${entities.audience || "senior decision-makers"}.` },
        {
          section: "02. Slide / Section Blueprint (Assertion-First)",
          purpose: "Ensure every block argues one clear claim",
          layout: `${entities.timelinesOrCounts.length ? `Strictly structured across ${entities.timelinesOrCounts[0]}: ` : ""}[Assertion Title] -> [Mechanism / Proof] -> [So What?]`,
          keyDetails: entities.subtopics.length ? `Cover explicitly: ${entities.subtopics.join(" · ")}.` : "Escalate cleanly from problem cost -> mechanism -> concrete next action.",
        },
        { section: "03. Evidence Slots & Anti-Cliché Rules", purpose: "Eliminate AI fluff and hallucinated stats", layout: "`[INSERT VERIFIED METRIC: ...]` markers + strict banned words list", keyDetails: "Zero fabricated numbers or testimonials." },
      ];

  const buildSequence = isDesign
    ? [
        "Lock hex palette and material physics first.",
        "Run the 3 visual prompt variations cleanly matching lighting temperature across shots.",
        "Audit contrast, silhouette legibility, and zero unintended artifacts.",
      ]
    : [
        "Open directly with reader tension — zero generic intro filler.",
        "Draft assertion-first headers across all sections before filling tight prose.",
        "Mark unverified figures with `[INSERT VERIFIED METRIC]` and cut AI clichés by 25%.",
      ];

  const acceptanceCriteria = isDesign
    ? ["Consistent colour harmony & lighting across variations.", "Zero synthetic neon glow or distorted text overlays."]
    : ["Every header states an assertion rather than a vague label.", "Zero hallucinated numbers or AI buzzwords."];

  const assumptions = [
    ...(expanded.briefNotice ? [expanded.briefNotice] : []),
    reports.length > 0 ? "Visual tokens were measured directly from uploaded image pixels." : "Palette/mood derived cleanly from the written brief.",
  ];

  const title = `${isDesign ? "Art Direction System" : "Editorial & Strategy Brief"}: ${subject.slice(0, 50)}${subject.length > 50 ? "..." : ""}`;

  const masterPrompt = [
    `# ${title}`,
    "",
    `Act as a ${isDesign ? "principal art director, lighting supervisor, and brand designer" : "senior strategist and crisp domain editor"} inside **${input.target}**. Produce a **${format}** at **${input.depth}** craft.`,
    "",
    "## 01. Brief & Scope",
    `- **Objective:** ${objectiveText}`,
    ...(entities.audience ? [`- **Audience:** ${entities.audience}`] : []),
    ...(entities.subtopics.length ? [`- **Key Pillars:** ${entities.subtopics.join(" · ")}`] : []),
    ...(entities.timelinesOrCounts.length ? [`- **Scope Budget:** ${entities.timelinesOrCounts.join(" · ")}`] : []),
    ...(input.additionalNotes.trim() ? [`- **Constraints:** ${input.additionalNotes.trim()}`] : []),
    "",
    ...(isDesign
      ? [
          "## 02. Art Direction & Copy-Paste CSS Tokens",
          ...visualRead.map((v) => `- ${v}`),
          buildCssTokenBlock(analysis),
          "",
          "## 03. Ready-to-Paste Visual Generation Prompts",
          "### 01. Hero Key Visual (16:9)",
          "```text",
          heroVisualPrompt,
          "```",
          "### 02. Tactile Material / Macro Detail (4:3)",
          "```text",
          macroVisualPrompt,
          "```",
          "### 03. Editorial Lifestyle Context (3:4)",
          "```text",
          lifestyleVisualPrompt,
          "```",
        ]
      : [
          "## 02. Voice & Integrity Rules",
          "- **Active Concrete Verbs:** Write like a sharp founder/editor, never like a brochure.",
          "- **Zero Hallucinated Metrics:** Insert `[INSERT VERIFIED METRIC: what's needed]` rather than guessing stats.",
          "- **Banned Clichés:** Strictly omit *delve, tapestry, unlock, revolutionize, game-changer, synergy, landscape, seamlessly, elevate*.",
          "",
          "## 03. Section / Slide Architecture",
          ...pageArchitecture.map((s) => `### ${s.section}\n- **Structure:** ${s.layout}\n- **Focus:** ${s.keyDetails}`),
        ]),
    "",
    "## 04. Execution & Quality Checks",
    ...buildSequence.map((s, i) => `${i + 1}. ${s}`),
    ...acceptanceCriteria.map((c) => `- [ ] ${c}`),
  ].join("\n");

  return {
    title,
    summary: isDesign
      ? `Art direction spec + 3 copy-ready visual prompts + CSS tokens for ${input.target}.`
      : `Assertion-first ${format} brief for ${input.target} with proof slots and anti-cliché rules.`,
    goal,
    domain: isDesign ? "Design & Art Direction" : "Writing & Strategy",
    visualRead,
    designTokens,
    pageArchitecture,
    interactionMap: [],
    motionPlan: isDesign ? [`Motion character: ${input.motion} · ${craftSpec.easingCurve}`] : [],
    threeDPlan: isDesign && input.threeD ? ["Include focal length, 3-point lighting ratios, and PBR roughness/clearcoat maps."] : [],
    assetPlan: [],
    buildSequence,
    acceptanceCriteria,
    assumptions,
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

  // Software / Web Build Mode — Tight, high-signal specification with clean topic extraction & zero duplicate filler
  const { profile, craftSpec, subject, brandName, entities, features, tones, wants3D, wantsScrollChoreography, mergedSwatches } = analysis;
  const reports = input.visualReports ?? [];
  const combinedText = `${input.idea}\n${input.additionalNotes}`.trim();
  const expanded = expandShortObjective(input.idea, subject, "build", profile, input.framework);
  const objectiveText = expanded.objective || `Build and elevate the ${profile.label} shown in the visual reference.`;

  const fileTree = buildFileTree(input.framework, analysis);
  const agentDir = agentWorkflowDirectives(input.target);
  const cssTokenBlock = buildCssTokenBlock(analysis);
  const pageArchitecture = buildDynamicDomainSections(profile, combinedText, entities);

  // Only pass an explicit brand name (never leak leading imperative words into Hero H1)
  const starterCopy = profile.headlineTemplate(brandName);

  const visualRead: string[] = reports.length > 0
    ? [
        ...reports[0].observations,
        `Reference intent (${reports[0].imageName}): "${input.referenceIntent}" — Top band: ${reports[0].regions[0].edgeDensity}, Hero: ${reports[0].regions[1].edgeDensity}, Body: ${reports[0].regions[2].edgeDensity}.`,
      ]
    : [
        `${craftSpec.label} tuned for ${profile.label} in ${analysis.mergedPolarity} polarity (60-30-10 token balance locked in \`:root\` below).`,
        ...(tones.length > 0
          ? [`User tonal direction: ${tones.join(", ")} — pair disciplined negative space with 1px hairlines and clear typographic contrast.`]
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
  interactionMap.push(
    {
      trigger: "State resilience & keyboard navigation",
      behaviour: "All interactive buttons, tabs, drawers, and forms handle loading skeletons, inline validation errors, Tab/Enter focus rings, and Escape dismissal",
      implementation: "Semantic `<button>/<a>/<dialog>` with `:focus-visible` outline and restored focus.",
    }
  );

  const motionPlan: string[] = [
    `Ambitious yet disciplined motion (${input.motion} · ${craftSpec.label}): routine controls settle in 140ms–200ms using \`${craftSpec.easingCurve}\` (Motion spring: \`${craftSpec.springConfig}\`).`,
    wantsScrollChoreography
      ? `Scroll & Entrance Choreography: ${craftSpec.scrollRig}`
      : `Entrance Motion: Single-fire intersection reveals (opacity 0->1, translateY 12px->0, 220ms, once: true).`,
    `Micro-Interactions: ${craftSpec.microInteractions}`,
    "Performance & Access: Animate compositor-only properties (`transform`, `opacity`, `clip-path`) and obey `@media (prefers-reduced-motion: reduce)` / `<MotionConfig reducedMotion='user'>`.",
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
    "Define `:root` CSS variables, Google Fonts pairing, and realistic typed seed data in `lib/data.ts`.",
    "Build the responsive shell (`Header` + ordered page sections) cleanly verified across `1440px`, `768px`, and `390px`.",
    ...(wants3D ? ["Integrate the lazy-loaded R3F 3D viewport (`ssr: false`) + instant 2D poster fallback."] : []),
    "Wire every interactive filter, configurator, drawer, validation state, and motion curve.",
    "Run production build & typecheck; inspect desktop and mobile layouts for zero clipping, contrast gaps, or dead controls.",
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
      ? "Hex palette and density were measured directly from the attached image canvas."
      : `Domain aesthetic (${profile.label}) and visual tokens were synthesized from your brief.`,
    `Scoped to "${input.depth}" depth on ${input.framework}.`,
  ];

  const titleBase = brandName ? `${brandName} — ${profile.label}` : subject;
  const title = titleBase.length > 68 ? `${titleBase.slice(0, 65)}...` : titleBase;

  const alignedBans = buildContextAlignedBans(craftSpec, combinedText);
  const banLines = dedupeLines([
    ...alignedBans.map((b) => `- ${b}`),
    "- NO default `Inter` / `Roboto` stacks without intentional font pairing.",
    "- NO unverified external stock image URLs (`unsplash` hotlinks that can 404) — use local SVG/CSS visual frames or real assets.",
    "- NO decorative pulsing dots, unrequested AI chatbots, or skipped placeholder code.",
  ]);

  const masterPrompt = [
    `# Master Build Prompt: ${title}`,
    "",
    `${agentDir.roleLine} Build a complete, production-grade **${profile.label}** web application in **${input.framework}** (scope: **${input.depth}**). Write complete, runnable code with zero \`// ...\` omissions or placeholder copy.`,
    "",
    "## 01. Product Scope, Starter Copy & Data Contract",
    `- **Objective:** ${objectiveText}`,
    ...(brandName ? [`- **Brand:** ${brandName}`] : []),
    ...(entities.audience ? [`- **Target Audience:** ${entities.audience}`] : []),
    ...(entities.subtopics.length ? [`- **User-Requested Modules:** ${entities.subtopics.map((s) => `\`${s}\``).join(" · ")}`] : []),
    ...(entities.explicitTech.length ? [`- **Requested Libraries:** ${entities.explicitTech.join(", ")}`] : []),
    ...(input.additionalNotes.trim() ? [`- **Extra Constraints:** ${input.additionalNotes.trim()}`] : []),
    "",
    "### Starter Domain Copy & Navigation (Refine, Never Use Lorem Ipsum)",
    `- **Header Links:** \`${profile.sampleNavLinks.join(" · ")}\``,
    `- **Hero H1:** "${starterCopy.h1}"`,
    `- **Hero Subheadline:** "${starterCopy.sub}"`,
    `- **CTA Pair:** Primary \`${starterCopy.primaryCta}\` · Secondary \`${starterCopy.secondaryCta}\``,
    `- **Domain Model (\`lib/data.ts\`):**`,
    "```ts",
    profile.sampleDataInterface,
    "```",
    "",
    "## 02. Art Direction, Surface Physics & CSS Tokens",
    ...dedupeLines(visualRead).map((v) => `- ${v}`),
    `- **Atmosphere & Surfaces:** ${craftSpec.atmosphere} ${craftSpec.surfacePhysics}`,
    `- **Typography Scale:** ${craftSpec.typographyScale}`,
    `- **Radii & Spacing Rule:** ${craftSpec.radiusRule} Outer container padding >= inner child gap.`,
    "",
    cssTokenBlock,
    "",
    "## 03. Page Architecture & Responsive Breakpoints",
    `- **1440px Desktop / 768px Tablet / 390px Mobile:** Preserve crisp grid rhythm on desktop, collapse splits to 2-col/stacked on tablet, and enforce single-column with >= 44px touch targets and zero horizontal overflow on mobile.`,
    "",
    ...pageArchitecture.map(
      (s, idx) =>
        `### ${String(idx + 1).padStart(2, "0")}. ${s.section}\n- **Purpose:** ${s.purpose}\n- **Layout:** ${s.layout}\n- **Details:** ${s.keyDetails}`
    ),
    "",
    "## 04. Motion Choreography, Interactive States & 3D",
    ...dedupeLines(motionPlan).map((m) => `- ${m}`),
    ...interactionMap.map((i) => `- **${i.trigger}:** ${i.behaviour} (*${i.implementation}*)`),
    ...(wants3D ? ["### 3D Spatial Rig", ...dedupeLines(threeDPlan).map((d) => `- ${d}`)] : [`- **Dimensionality:** ${threeDPlan[0]}`]),
    "",
    "## 05. File Tree & Build Sequence",
    ...fileTree.map((f) => `- \`${f.split(" — ")[0]}\` — ${f.split(" — ")[1] || ""}`),
    "",
    ...buildSequence.map((step, i) => `${i + 1}. ${step}`),
    "",
    "## 06. Explicit Anti-Slop Ban List & Done Checks",
    ...banLines,
    ...acceptanceCriteria.map((c) => `- [ ] ${c}`),
  ].join("\n");

  const summary = reports.length > 0
    ? `${craftSpec.label} prompt for ${input.target} (${profile.label}), locked to ${reports[0].polarity} pixel tokens.`
    : `${craftSpec.label} prompt tailored to ${brandName || subject} for ${input.target} (${pageArchitecture.length} sections, CSS tokens, motion & QA).`;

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

export function formatPromptExport(pkg: PromptPackage, target: BuildTarget, format: ExportFormat): string {
  if (format === "master") return pkg.masterPrompt;

  if (format === "xml") {
    return [
      `<master_prompt target="${target}" domain="${pkg.domain || "General"}">`,
      `  <title>${pkg.title}</title>`,
      `  <summary>${pkg.summary}</summary>`,
      `  <prompt_body>\n${pkg.masterPrompt}\n  </prompt_body>`,
      `</master_prompt>`,
    ].join("\n");
  }

  if (format === "design-md") {
    return [
      `# DESIGN.md — ${pkg.title}`,
      "",
      pkg.summary,
      "",
      "## Tokens",
      "| Token | Value | Rationale |",
      "| --- | --- | --- |",
      ...pkg.designTokens.map((t) => `| ${t.token} | \`${t.value}\` | ${t.rationale} |`),
      "",
      "## Full Prompt Context",
      pkg.masterPrompt,
    ].join("\n");
  }

  return [
    `# AGENTS.md — ${pkg.title}`,
    "",
    `Target: **${target}**`,
    "",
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
CRITICAL QUALITY STANDARD FOR masterPrompt:
The "masterPrompt" string MUST rival top art-directed design prompt systems (MotionSites.ai / Aura.build quality), be 100% self-contained, and avoid repetitive filler:
1. Author domain-specific Starter Copy (Headline, Subheadline, Nav links, CTAs) and a bespoke TypeScript \`interface\` directly tailored to every module mentioned in the brief (NEVER generic placeholders).
2. Include ONE concise copy-paste \`:root\` CSS variables block (exact hex codes aligned cleanly with the subject domain, font pairings, radii, easing curve \`cubic-bezier(...)\`) + surface grain/lighting physics.
3. Tailor bespoke ordered sections (1440px / 768px / 390px) for every capability in the user's prompt + exact Motion spring/stagger physics + 3D lighting/PBR/fallback specs (when justified).
4. Include File Tree, Build Sequence, State Machine (Loading/Empty/Error/Keyboard), Acceptance Checks, and Anti-Slop Ban List without repeating hex codes or disclaimers redundantly.

Adapt cleanly to the goal:
- If goal is "study": cognitive tutor & strict exam coach; 60s calibration probe, first-principles analogy + ASCII causal diagram, [Vague vs Top-Band Mark-Scheme Phrasing] table, examiner traps, and 5-question quiz with HARD STOP before answers.
- If goal is "design": art-direction CSS tokens + 3 copy-ready visual generation prompt variations (Hero 16:9, Macro 4:3, Editorial 3:4) with lens, Kelvin lighting, materiality, and \`--no\` bans.
- If goal is "write": reader tension, assertion-first slide/section outlines, \`[INSERT VERIFIED METRIC]\` proof slots, and explicit banned AI-cliché vocabulary.
- If goal is "build": senior staff frontend architect tailored strictly to ${input.target}.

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

  if (result.designTokens.length > 0 && !lower.includes("visual") && !lower.includes("css tokens")) {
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
