import type { BuildTarget, VisualAnalysisReport } from "./types";
import type { ExtractedEntities } from "./prompt-domain";

export type VisualMedium =
  | "cinematic-photo"
  | "studio-product"
  | "architectural-space"
  | "editorial-portrait"
  | "cyberpunk-sci-fi"
  | "botanical-culinary"
  | "stylised-illustration"
  | "ui-interface-concept";

export type VisualCompileInput = {
  subject: string;
  rawIdea: string;
  brandName: string | null;
  target: BuildTarget;
  format: string;
  depth?: string;
  motion: string;
  threeD: boolean;
  additionalNotes: string;
  craftLabel: string;
  primaryHex: string;
  surfaceHex: string;
  inkHex: string;
  accentHex: string;
  accentAltHex: string;
  prefersDark: boolean;
  entities: ExtractedEntities;
  reports: VisualAnalysisReport[];
  referenceIntent: string;
};

export type VisualShotPrompt = {
  title: string;
  aspect: string;
  midjourney: string;
  fooocusPositive: string;
  fooocusNegative: string;
  fooocusStyles: string;
  samplerSpec: string;
};

type MediumProfile = {
  medium: VisualMedium;
  label: string;
  cameraHero: string;
  cameraMacro: string;
  cameraEditorial: string;
  lightingHero: string;
  lightingMacro: string;
  lightingEditorial: string;
  materiality: string;
  fooocusStyles: string;
  samplerSpec: string;
  negativeBase: string[];
  mjStylize: number;
};

const MEDIUM_PROFILES: Record<VisualMedium, MediumProfile> = {
  "cyberpunk-sci-fi": {
    medium: "cyberpunk-sci-fi",
    label: "Futuristic / Sci-Fi / Mechanical Concept",
    cameraHero: "35mm anamorphic wide prime at f/2.0, subtle edge barrel compression, sweeping low-angle framing with generous headroom",
    cameraMacro: "85mm macro lens at f/2.8, razor-thin focal plane isolating brushed alloy seams and micro-wear",
    cameraEditorial: "50mm cinema lens at f/1.8, atmospheric foreground bokeh framing the subject asymmetrically",
    lightingHero: "volumetric atmospheric haze cut by crisp cool rim light and focused warm practical highlights against deep shadow falloff",
    lightingMacro: "grazing directional kicker light catching chamfered anodized edges, recessed light ports, and subtle surface patina",
    lightingEditorial: "wet reflective bounce illumination paired with moody chiaroscuro contrast and subtle specular highlights",
    materiality: "bead-blasted titanium, carbon weave, hairline-brushed dark aluminum, micro-scratched matte elastomer, optical glass",
    fooocusStyles: "Fooocus V2 + SAI Cinematic + Fooocus Masterpiece",
    samplerSpec: "DPM++ 2M SDE Karras · 32 Steps · CFG 5.5 · 1344×768 (16:9)",
    negativeBase: [
      "overblown neon rainbow soup", "plastic toy sheen", "muddy shadows", "warped mechanical symmetry",
      "extra fingers", "blurry backdrop text", "watermark", "lowres", "jpeg artifacts",
    ],
    mjStylize: 180,
  },
  "studio-product": {
    medium: "studio-product",
    label: "Industrial Product & Tactile Commercial Photography",
    cameraHero: "50mm medium-format studio prime at f/4.0, clean orthographic-adjacent perspective, composed 60/40 with intentional negative space",
    cameraMacro: "100mm f/2.8 macro lens revealing surface embossing, knurled tolerances, and woven/mineral grain",
    cameraEditorial: "65mm lens at f/2.8, natural environmental table/plinth context with soft foreground depth separation",
    lightingHero: "large diffused overhead softbox key at 45 degrees with crisp white-card edge fill and controlled gradient backdrop sweep",
    lightingMacro: "raking side light casting crisp micro-shadows across etched lettering and matte tactile finishes",
    lightingEditorial: "soft morning window light paired with clean matte bounce fill and authentic contact shadow",
    materiality: "precision-milled anodized aluminum, matte ceramic glaze, uncoated cotton paper packaging, subtle tactile finish",
    fooocusStyles: "Fooocus V2 + Fooocus Photograph + Advertising Minimalist",
    samplerSpec: "DPM++ 2M SDE Karras · 30 Steps · CFG 5.0 · 1152×896 (4:3)",
    negativeBase: [
      "floating ungrounded object", "cheap CGI gloss", "blown-out white highlights", "garbled packaging text",
      "lens flare", "cluttered background props", "watermark", "stock sticker",
    ],
    mjStylize: 110,
  },
  "architectural-space": {
    medium: "architectural-space",
    label: "Architectural & Spatial Interior Photography",
    cameraHero: "24mm tilt-shift architectural lens at f/7.1, razor-vertical architectural lines, asymmetrical gallery-scale framing",
    cameraMacro: "50mm prime at f/2.8 isolating travertine stone pores, quarter-sawn oak joinery, and shadow reveal seams",
    cameraEditorial: "35mm prime at f/4.0 looking cleanly through a threshold into sunlit spatial depth",
    lightingHero: "low late-afternoon architectural sun casting crisp geometric light shafts across raw mineral walls and cool shadow fill",
    lightingMacro: "natural oblique sidelight grazing textured plaster and warm timber grain",
    lightingEditorial: "balanced overcast sky daylight with subtle warm interior architectural cove accents (2700K)",
    materiality: "board-formed concrete, honed travertine limestone, brushed bronze hardware, oiled white oak, linen drapery",
    fooocusStyles: "Fooocus V2 + Fooocus Photograph + Architectural Editorial",
    samplerSpec: "DPM++ 2M SDE Karras · 30 Steps · CFG 5.0 · 1344×768 (16:9)",
    negativeBase: [
      "skewed converging verticals", "fisheye distortion", "oversaturated HDR", "synthetic furniture placement",
      "muddy fluorescent cast", "clutter", "text watermark",
    ],
    mjStylize: 90,
  },
  "editorial-portrait": {
    medium: "editorial-portrait",
    label: "Editorial Portrait & Human Story Photography",
    cameraHero: "85mm portrait prime at f/1.8, eye-level intimate framing, calm rule-of-thirds placement with organic film grain",
    cameraMacro: "105mm lens focusing sharply on natural skin texture, fabric weave, and authentic micro-expression",
    cameraEditorial: "50mm Leica Summilux look at f/2.0, environmental portrait revealing studio/workshop story cleanly",
    lightingHero: "soft directional north-facing window key (Rembrandt triangle) with gentle negative fill on the shadow cheek",
    lightingMacro: "feathered softbox wrap preserving authentic pore texture and subtle catchlights in the eyes",
    lightingEditorial: "golden-hour natural bounce light with warm tonal separation against muted background depth",
    materiality: "natural unretouched skin texture, heavyweight wool/linen tailoring, authentic analog 35mm Kodak Portra grain",
    fooocusStyles: "Fooocus V2 + Fooocus Photograph + Editorial Magazine",
    samplerSpec: "DPM++ 2M SDE Karras · 30 Steps · CFG 4.5 · 896×1152 (3:4)",
    negativeBase: [
      "waxy airbrushed plastic skin", "uncanny symmetrical face", "extra fingers", "deformed hands",
      "cheesy stock photo grin", "oversharpened eyes", "hdr halo", "watermark",
    ],
    mjStylize: 100,
  },
  "botanical-culinary": {
    medium: "botanical-culinary",
    label: "Botanical, Culinary & Craft Still Life",
    cameraHero: "50mm prime at f/2.8, three-quarter overhead editorial angle framed on an organic stone or aged linen surface",
    cameraMacro: "90mm macro lens at f/2.4 capturing condensation droplets, steam curl, roasted crema, or botanical leaf veins",
    cameraEditorial: "35mm documentary prime capturing tactile preparation hands and authentic studio props",
    lightingHero: "4200K warm directional morning window daylight grazing the table with crisp dark-side negative fill",
    lightingMacro: "backlit translucent rim highlight illuminating liquid clarity, crema micro-bubbles, and fine botanical dust",
    lightingEditorial: "soft sunlit amber bounce with organic dappled leaf shadow across tactile surfaces",
    materiality: "raw stoneware ceramic, unbleached linen, brushed brass tools, natural timber grain, organic botanical matter",
    fooocusStyles: "Fooocus V2 + Fooocus Photograph + Warm Editorial",
    samplerSpec: "DPM++ 2M SDE Karras · 30 Steps · CFG 5.0 · 1152×896 (4:3)",
    negativeBase: [
      "plastic fake food gloss", "neon oversaturation", "clinical fluorescent lighting", "cluttered tableware",
      "artificial HDR", "floating props", "watermark",
    ],
    mjStylize: 120,
  },
  "stylised-illustration": {
    medium: "stylised-illustration",
    label: "Stylised Art Direction, Concept Painting & Poster",
    cameraHero: "sweeping wide cinematic concept framing with clear foreground, midground silhouette, and atmospheric depth plane",
    cameraMacro: "tight detail crop showcasing expressive brushwork, ink linework discipline, and sculpted shape language",
    cameraEditorial: "vertical 3:4 poster composition anchored around an iconic central silhouette and bold negative space",
    lightingHero: "dramatic chiaroscuro directional staging separating focal silhouette cleanly from background atmosphere",
    lightingMacro: "focused rim accent illuminating key texture transitions and deliberate value contrast",
    lightingEditorial: "harmonious limited-palette lighting anchored around 3 clean tonal values",
    materiality: "tactile gouache & ink grain, subtle cold-press paper tooth, crisp vector-edge discipline without muddy blending",
    fooocusStyles: "Fooocus V2 + SAI Digital Art + Artstyle Editorial",
    samplerSpec: "DPM++ 2M SDE Karras · 28 Steps · CFG 6.0 · 1152×896",
    negativeBase: [
      "generic AI gloss", "muddy airbrush gradients", "anatomic distortion", "extra limbs",
      "messy artifact lines", "garbled signature text", "border clutter",
    ],
    mjStylize: 250,
  },
  "ui-interface-concept": {
    medium: "ui-interface-concept",
    label: "Digital Product Showcase & Art-Directed Brand Key Visual",
    cameraHero: "crisp angled or straight-on studio presentation frame on a calm tonal ground with subtle specular bezel lighting",
    cameraMacro: "close-up detail crop highlighting crisp typography contrast, 1px hairline dividers, and tactile hardware/UI depth",
    cameraEditorial: "lifestyle desk/studio vignette placing the product cleanly inside a quiet architectural workspace",
    lightingHero: "clean diffused studio softbox lighting with soft directional rim accent matching brand hue",
    lightingMacro: "low-glare controlled surface illumination keeping interface contrast ultra-legible",
    lightingEditorial: "natural architectural daylight across brushed desk surfaces with calm depth blur",
    materiality: "matte anodized display frame, anti-reflective glass, crisp grid geometry, tactile paper/stone surfaces",
    fooocusStyles: "Fooocus V2 + Precision Minimalist",
    samplerSpec: "Flux / SDXL · 28 Steps · CFG 4.0 · 1344×768 (16:9)",
    negativeBase: [
      "floating rainbow neon cubes", "unreadable gibberish screen text", "slanted illegible perspective",
      "stock handshake photo", "lens flare", "cluttered icons",
    ],
    mjStylize: 80,
  },
  "cinematic-photo": {
    medium: "cinematic-photo",
    label: "Cinematic Editorial Photography & Storytelling",
    cameraHero: "35mm anamorphic prime at f/2.0 on Kodak Vision3 500T stock, deliberate 16:9 visual storytelling with breathing room",
    cameraMacro: "85mm cinema prime at f/2.0, shallow depth falloff isolating tactile textures and quiet focal detail",
    cameraEditorial: "50mm prime at f/2.2, authentic natural framing pairing human scale with atmospheric surroundings",
    lightingHero: "motivated directional key lighting with controlled shadow depth, subtle haze, and natural colour contrast",
    lightingMacro: "soft grazing side light carving texture cleanly without blowing out highlights",
    lightingEditorial: "blue-hour / golden-hour practical lighting contrast with grounded shadow tones",
    materiality: "authentic optical glass texture, natural motion stillness, fine organic film grain, believable surface wear",
    fooocusStyles: "Fooocus V2 + SAI Cinematic + Fooocus Photograph",
    samplerSpec: "DPM++ 2M SDE Karras · 30 Steps · CFG 5.0 · 1344×768 (16:9)",
    negativeBase: [
      "synthetic CGI sheen", "plastic skin", "oversaturated HDR", "deformed anatomy",
      "cluttered background", "watermark", "blurry edges", "lowres",
    ],
    mjStylize: 140,
  },
};

export function detectVisualMedium(text: string): VisualMedium {
  const lower = text.toLowerCase();
  if (/\b(cyberpunk|sci-fi|scifi|mecha|motorcycle|vehicle|robot|spaceship|futuristic|drone|neon|armour|armor|samurai)\b/.test(lower)) {
    return "cyberpunk-sci-fi";
  }
  if (/\b(bottle|packaging|sneaker|watch|headphone|speaker|chair|lamp|ceramic|product render|minimalist packaging|serum bottle|perfume bottle)\b/.test(lower)) {
    return "studio-product";
  }
  if (/\b(architecture|interior|villa|penthouse|building|museum|pavilion|lobby|living room|dining room|facade)\b/.test(lower)) {
    return "architectural-space";
  }
  if (/\b(portrait|founder|headshot|model|person|woman|man|musician|fashion editorial|athlete|face)\b/.test(lower)) {
    return "editorial-portrait";
  }
  if (/\b(coffee|espresso|tea|matcha|bakery|culinary|food|wine|skincare|botanical|serum|herb|floral|perfume)\b/.test(lower)) {
    return "botanical-culinary";
  }
  if (/\b(illustration|anime|manga|concept art|painting|gouache|poster|comic|character design|watercolor|fantasy)\b/.test(lower)) {
    return "stylised-illustration";
  }
  if (/\b(ui|ux|interface|dashboard|website|app mockup|branding system|design system|saas showcase)\b/.test(lower)) {
    return "ui-interface-concept";
  }
  return "cinematic-photo";
}

function cleanVisualCore(rawIdea: string, subject: string): string {
  const trimmed = rawIdea.trim();
  if (!trimmed) return subject;
  return trimmed
    .replace(/^(?:please\s+)?(?:create|generate|make|design|render|draw|photograph)\s+(?:me\s+)?(?:an?\s+)?/i, "")
    .replace(/^(?:midjourney|stable diffusion|fooocus|sdxl|flux)\s+(?:prompt\s+)?(?:for|of)\s+/i, "")
    .trim() || subject;
}

export function buildVisualDesignPackage(input: VisualCompileInput): {
  mediumProfile: MediumProfile;
  shots: VisualShotPrompt[];
  controlNetNotes: string[];
  masterPrompt: string;
} {
  const combined = `${input.rawIdea}\n${input.additionalNotes}`.trim();
  const medium = detectVisualMedium(combined);
  const mp = MEDIUM_PROFILES[medium];
  const visualCore = cleanVisualCore(input.rawIdea, input.subject);
  const palettePhrase = `${input.primaryHex} dominant tonal ground, ${input.surfaceHex} supporting surface, and restrained ${input.accentHex} focal accents`;
  const userToneExtras = input.additionalNotes.trim() ? `, ${input.additionalNotes.trim()}` : "";
  const negList = [...mp.negativeBase, ...(input.prefersDark ? ["washed out milky shadows"] : ["murky grey shadows"])];
  const mjNo = negList.slice(0, 6).join(", ");
  const sdNegative = negList.join(", ");

  const heroBase = `${visualCore}${input.brandName ? ` (${input.brandName})` : ""}`;

  const shots: VisualShotPrompt[] = [
    {
      title: "01. Hero Key Visual (16:9 Flagship Composition)",
      aspect: "16:9",
      midjourney: `${heroBase}, sweeping editorial hero framing with balanced negative space for typography, ${mp.lightingHero}, tactile surface detail featuring ${mp.materiality}, cohesive colour grading anchored in ${palettePhrase}, shot on ${mp.cameraHero}${userToneExtras} --ar 16:9 --style raw --stylize ${mp.mjStylize} --v 6.1 --no ${mjNo}`,
      fooocusPositive: `(${heroBase}:1.15), refined flagship composition with clear breathing room, ${mp.lightingHero}, authentic materiality (${mp.materiality}), palette harmony of ${input.primaryHex} and ${input.accentHex}, photographed on ${mp.cameraHero}${userToneExtras}`,
      fooocusNegative: sdNegative,
      fooocusStyles: mp.fooocusStyles,
      samplerSpec: mp.samplerSpec,
    },
    {
      title: "02. Macro Materiality & Craft Study (4:3 Close-Up)",
      aspect: "4:3",
      midjourney: `Intimate macro detail study of ${visualCore}, spotlighting authentic texture and craft tolerances (${mp.materiality}), ${mp.lightingMacro}, colour discipline matching ${input.primaryHex} and ${input.accentHex}, captured on ${mp.cameraMacro} --ar 4:3 --style raw --stylize ${Math.max(60, mp.mjStylize - 40)} --v 6.1 --no ${mjNo}`,
      fooocusPositive: `Macro texture study of (${visualCore}:1.12), tactile close-up highlighting ${mp.materiality}, ${mp.lightingMacro}, controlled palette of ${input.primaryHex} and ${input.accentHex}, shot on ${mp.cameraMacro}`,
      fooocusNegative: `${sdNegative}, wide empty background`,
      fooocusStyles: mp.fooocusStyles,
      samplerSpec: mp.samplerSpec.replace("1344×768 (16:9)", "1152×896 (4:3)"),
    },
    {
      title: "03. Environmental Story & Scale Frame (3:4 Vertical)",
      aspect: "3:4",
      midjourney: `Editorial environmental scene showcasing ${visualCore} in authentic real-world context, balanced rule-of-thirds composition with natural foreground depth, ${mp.lightingEditorial}, understated ${input.accentAltHex} secondary accents, shot on ${mp.cameraEditorial} --ar 3:4 --style raw --stylize ${mp.mjStylize} --v 6.1 --no ${mjNo}`,
      fooocusPositive: `Editorial vertical composition of (${visualCore}:1.1) within authentic environmental context, human-scale framing, ${mp.lightingEditorial}, subtle tonal harmony of ${input.primaryHex} and ${input.accentAltHex}, shot on ${mp.cameraEditorial}`,
      fooocusNegative: sdNegative,
      fooocusStyles: mp.fooocusStyles,
      samplerSpec: mp.samplerSpec.replace("1344×768 (16:9)", "896×1152 (3:4)"),
    },
    {
      title: "04. Dramatic High-Contrast Alternate Direction (16:9)",
      aspect: "16:9",
      midjourney: `Bold chiaroscuro alternate direction of ${visualCore}, low-angle silhouette emphasis with stark figure-ground separation, intense directional key lighting casting long sculptural shadows, restrained ${input.accentHex} highlight reflection, shot on 35mm cinema prime f/1.8 --ar 16:9 --style raw --stylize ${mp.mjStylize + 50} --v 6.1 --no ${mjNo}`,
      fooocusPositive: `Dramatic sculptural alternate concept of (${visualCore}:1.15), bold chiaroscuro contrast, low-angle silhouette framing, stark directional rim light with crisp ${input.accentHex} catchlights, shot on 35mm cinema prime f/1.8`,
      fooocusNegative: `${sdNegative}, flat even front lighting`,
      fooocusStyles: mp.fooocusStyles,
      samplerSpec: mp.samplerSpec,
    },
  ];

  const hasRef = input.reports.length > 0;
  const controlNetNotes: string[] = hasRef
    ? [
        `ImagePrompt (Palette & Atmosphere · weight 0.60): Bind reference "${input.reports[0].imageName}" to inherit ${input.reports[0].polarity} polarity and ${input.reports[0].contrastRatio}:1 tonal separation.`,
        `CPDS / Depth Layout Lock (weight 0.45): Preserve measured spatial cadence (${input.reports[0].layoutPattern}).`,
        ...(input.reports[0].regions.some((r) => r.edgeDensity === "Dense")
          ? [`PyraCanny Edge Lock (weight 0.50): Dense geometry detected — preserve primary silhouette edges and architectural grid lines.`]
          : []),
      ]
    : [
        "No reference image attached — style consistency is enforced through identical lens physics, Kelvin lighting temperature, and locked hex palette across all 4 shots.",
      ];

  const isMjTarget = input.target === "Midjourney / Image AI";
  const isFigmaTarget = input.target === "Figma / Design AI";

  const masterPrompt = [
    `# Visual Art Direction & Image Prompt Suite: ${input.subject}`,
    "",
    `<role>`,
    `Act as a Principal Art Director, Cinematography Lighting Supervisor, and ${isMjTarget ? "Midjourney v6.1 Prompt Architect" : isFigmaTarget ? "Design Systems Director" : "Fooocus / SDXL / Multimodal Prompt Engineer"}.`,
    `Medium classification: **${mp.label}** · Aesthetic Craft: **${input.craftLabel}** · Rigor: **${input.depth || "Production"}**`,
    `</role>`,
    "",
    "## 01. Creative Intent & Visual Physics (MagicPrompt + Fooocus Structure)",
    `- **Core Subject:** ${visualCore}${input.brandName ? ` (Brand: ${input.brandName})` : ""}`,
    `- **Tactile Materiality:** ${mp.materiality}`,
    `- **Colour Harmony (60-30-10):** \`${input.primaryHex}\` Ground · \`${input.surfaceHex}\` Surface · \`${input.inkHex}\` Ink · \`${input.accentHex}\` Focal Accent · \`${input.accentAltHex}\` Secondary`,
    `- **Optical & Lighting Contract:** ${mp.lightingHero}`,
    ...(input.entities.audience ? [`- **Intended Audience / Context:** ${input.entities.audience}`] : []),
    ...(input.additionalNotes.trim() ? [`- **Explicit Creative Constraints:** ${input.additionalNotes.trim()}`] : []),
    "",
    "## 02. Reference Image ControlNet / ImagePrompt Strategy",
    ...controlNetNotes.map((n) => `- ${n}`),
    "",
    "## 03. Ready-to-Paste Prompts (Multi-Engine Format)",
    ...shots.flatMap((shot) => [
      `### ${shot.title}`,
      ...(isMjTarget
        ? [
            `**Midjourney v6.1 / v6 (Copy Directly):**`,
            "```text",
            shot.midjourney,
            "```",
            `**Fooocus / SDXL Positive Equivalent:**`,
            "```text",
            shot.fooocusPositive,
            "```",
          ]
        : [
            `**Fooocus / SDXL / Flux Positive Prompt:**`,
            "```text",
            shot.fooocusPositive,
            "```",
            `**Fooocus / SDXL Negative Prompt:**`,
            "```text",
            shot.fooocusNegative,
            "```",
            `**Midjourney v6.1 Parameterized Version:**`,
            "```text",
            shot.midjourney,
            "```",
          ]),
      `- **Recommended Fooocus Styles / Sampler:** \`${shot.fooocusStyles}\` · \`${shot.samplerSpec}\``,
      "",
    ]),
    "## 04. Design Token Export (:root CSS Custom Properties)",
    "```css",
    ":root {",
    `  --canvas: ${input.primaryHex};`,
    `  --surface: ${input.surfaceHex};`,
    `  --ink: ${input.inkHex};`,
    `  --accent: ${input.accentHex};`,
    `  --accent-alt: ${input.accentAltHex};`,
    "}",
    "```",
    "",
    "## 05. Visual Quality & Anti-Slop Checklist",
    ...negList.slice(0, 6).map((b) => `- [ ] Strictly exclude: \`${b}\``),
    "- [ ] Verify consistent colour temperature & directional light origin across all generated frames.",
    "- [ ] Verify clean typography/logo negative space in Shot 01 before placing headlines.",
  ].join("\n");

  return { mediumProfile: mp, shots, controlNetNotes, masterPrompt };
}
