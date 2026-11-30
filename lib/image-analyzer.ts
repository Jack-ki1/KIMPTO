import type { ExtractedSwatch, VisualAnalysisReport, VisualRegionSummary } from "./types";

type Rgb = { r: number; g: number; b: number };

function clampByte(n: number) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function rgbToHex({ r, g, b }: Rgb): string {
  return (
    "#" +
    [r, g, b]
      .map((v) => clampByte(v).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function relativeLuminance({ r, g, b }: Rgb): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function saturationOf({ r, g, b }: Rgb): number {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  if (max === min) return 0;
  const l = (max + min) / 2;
  const d = max - min;
  return l > 0.5 ? d / (2 - max - min) : d / (max + min);
}

function colorDistance(a: Rgb, b: Rgb): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

function contrastRatio(lumA: number, lumB: number): number {
  const hi = Math.max(lumA, lumB);
  const lo = Math.min(lumA, lumB);
  return Number(((hi + 0.05) / (lo + 0.05)).toFixed(2));
}

function classifyAspect(width: number, height: number): {
  aspectLabel: string;
  viewportClass: VisualAnalysisReport["viewportClass"];
} {
  const ratio = width / Math.max(1, height);
  if (ratio >= 1.6) return { aspectLabel: `${width}x${height} (${ratio.toFixed(2)}:1)`, viewportClass: "Desktop Widescreen" };
  if (ratio >= 1.15) return { aspectLabel: `${width}x${height} (${ratio.toFixed(2)}:1)`, viewportClass: "Desktop Standard" };
  if (ratio >= 0.78) return { aspectLabel: `${width}x${height} (${ratio.toFixed(2)}:1)`, viewportClass: "Tablet / Square" };
  return { aspectLabel: `${width}x${height} (${ratio.toFixed(2)}:1)`, viewportClass: "Mobile Portrait" };
}

export async function analyzeImageCanvas(
  canvas: HTMLCanvasElement,
  imageName: string,
  originalWidth: number,
  originalHeight: number
): Promise<VisualAnalysisReport> {
  // Downsample to a fast analysis grid (~160px max edge) so pixel CV takes <15ms
  const sampleMax = 160;
  const scale = Math.min(1, sampleMax / Math.max(canvas.width, canvas.height));
  const sw = Math.max(24, Math.round(canvas.width * scale));
  const sh = Math.max(24, Math.round(canvas.height * scale));

  const work = document.createElement("canvas");
  work.width = sw;
  work.height = sh;
  const ctx = work.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context unavailable for visual analysis.");
  }
  ctx.drawImage(canvas, 0, 0, sw, sh);
  const { data } = ctx.getImageData(0, 0, sw, sh);

  // 1. Quantize colors into 4-bit-per-channel buckets (4096 bins)
  const bins = new Map<number, { rSum: number; gSum: number; bSum: number; count: number }>();
  const luminances: number[] = [];
  const totalPixels = sw * sh;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = relativeLuminance({ r, g, b });
    luminances.push(lum);

    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const existing = bins.get(key);
    if (existing) {
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
      existing.count += 1;
    } else {
      bins.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
    }
  }

  // Merge nearby color clusters into distinct palette candidates
  const sortedBins = Array.from(bins.values()).sort((a, b) => b.count - a.count);
  const clusters: Array<{ rgb: Rgb; count: number }> = [];

  for (const bin of sortedBins) {
    const avg: Rgb = {
      r: bin.rSum / bin.count,
      g: bin.gSum / bin.count,
      b: bin.bSum / bin.count,
    };
    const match = clusters.find((c) => colorDistance(c.rgb, avg) < 42);
    if (match) {
      const total = match.count + bin.count;
      match.rgb = {
        r: (match.rgb.r * match.count + avg.r * bin.count) / total,
        g: (match.rgb.g * match.count + avg.g * bin.count) / total,
        b: (match.rgb.b * match.count + avg.b * bin.count) / total,
      };
      match.count = total;
    } else {
      clusters.push({ rgb: avg, count: bin.count });
    }
    if (clusters.length >= 16) break;
  }

  clusters.sort((a, b) => b.count - a.count);
  const canvasCluster = clusters[0] || { rgb: { r: 248, g: 248, b: 250 }, count: totalPixels };
  const canvasLum = relativeLuminance(canvasCluster.rgb);
  const isDark = canvasLum < 0.24;

  // Assign semantic roles to top clusters
  const swatches: ExtractedSwatch[] = [];
  const usedHexes = new Set<string>();

  const pushSwatch = (rgb: Rgb, count: number, role: ExtractedSwatch["role"]) => {
    const hex = rgbToHex(rgb);
    if (usedHexes.has(hex)) return;
    usedHexes.add(hex);
    swatches.push({
      hex,
      role,
      coveragePct: Math.max(1, Math.round((count / totalPixels) * 100)),
      luminance: Number(relativeLuminance(rgb).toFixed(3)),
      saturation: Number(saturationOf(rgb).toFixed(2)),
    });
  };

  pushSwatch(canvasCluster.rgb, canvasCluster.count, "Canvas");

  // Find Surface (close to canvas luminance, distinct enough to form cards/panels)
  const surfaceCandidate = clusters.slice(1).find((c) => {
    const d = colorDistance(c.rgb, canvasCluster.rgb);
    const sat = saturationOf(c.rgb);
    return d >= 10 && d <= 75 && sat < 0.45;
  });
  if (surfaceCandidate) {
    pushSwatch(surfaceCandidate.rgb, surfaceCandidate.count, "Surface");
  }

  // Find Ink (highest contrast relative to canvas, low saturation)
  const inkCandidates = clusters
    .slice(1)
    .map((c) => ({
      ...c,
      cr: contrastRatio(canvasLum, relativeLuminance(c.rgb)),
      sat: saturationOf(c.rgb),
    }))
    .filter((c) => c.cr >= 3.0)
    .sort((a, b) => b.cr - b.sat * 4 - (a.cr - a.sat * 4));

  const inkCandidate = inkCandidates[0];
  if (inkCandidate) {
    pushSwatch(inkCandidate.rgb, inkCandidate.count, "Ink");
  } else {
    pushSwatch(isDark ? { r: 242, g: 244, b: 248 } : { r: 24, g: 24, b: 28 }, Math.round(totalPixels * 0.04), "Ink");
  }

  // Find Muted Ink
  const mutedCandidate = clusters.slice(1).find((c) => {
    const hex = rgbToHex(c.rgb);
    if (usedHexes.has(hex)) return false;
    const cr = contrastRatio(canvasLum, relativeLuminance(c.rgb));
    return cr >= 2.0 && cr <= 6.5 && saturationOf(c.rgb) < 0.35;
  });
  if (mutedCandidate) {
    pushSwatch(mutedCandidate.rgb, mutedCandidate.count, "Muted Ink");
  }

  // Find Primary & Secondary Accents (most saturated clusters distinct from canvas)
  const accentCandidates = clusters
    .slice(1)
    .filter((c) => !usedHexes.has(rgbToHex(c.rgb)))
    .map((c) => ({
      ...c,
      sat: saturationOf(c.rgb),
      dist: colorDistance(c.rgb, canvasCluster.rgb),
    }))
    .filter((c) => c.sat >= 0.22 && c.dist > 45)
    .sort((a, b) => b.sat * 1.6 + b.count / totalPixels - (a.sat * 1.6 + a.count / totalPixels));

  if (accentCandidates[0]) {
    pushSwatch(accentCandidates[0].rgb, accentCandidates[0].count, "Primary Accent");
  }
  if (accentCandidates[1]) {
    pushSwatch(accentCandidates[1].rgb, accentCandidates[1].count, "Secondary Accent");
  }

  // 2. Spatial Edge & Region Density Analysis
  const bands: Array<{
    region: VisualRegionSummary["region"];
    yStart: number;
    yEnd: number;
  }> = [
    { region: "Top Navigation", yStart: 0, yEnd: Math.max(2, Math.round(sh * 0.12)) },
    { region: "Hero / Upper Band", yStart: Math.round(sh * 0.12), yEnd: Math.round(sh * 0.44) },
    { region: "Primary Content", yStart: Math.round(sh * 0.44), yEnd: Math.round(sh * 0.78) },
    { region: "Lower / Footer", yStart: Math.round(sh * 0.78), yEnd: sh },
  ];

  let totalEdges = 0;
  let leftColEdges = 0;
  let centerColEdges = 0;
  let rightColEdges = 0;
  let leftDividerScore = 0;
  let smoothGradientPixels = 0;

  const lumAt = (x: number, y: number) => luminances[y * sw + x] ?? canvasLum;

  // Check for left sidebar divider around 16%-30% width
  const sidebarMinX = Math.round(sw * 0.15);
  const sidebarMaxX = Math.round(sw * 0.3);
  let bestDividerX = 0;
  for (let x = sidebarMinX; x <= sidebarMaxX; x++) {
    let verticalDiff = 0;
    for (let y = 1; y < sh - 1; y++) {
      verticalDiff += Math.abs(lumAt(x + 1, y) - lumAt(x - 1, y));
    }
    const normalized = verticalDiff / sh;
    if (normalized > leftDividerScore) {
      leftDividerScore = normalized;
      bestDividerX = x;
    }
  }

  const regions: VisualRegionSummary[] = bands.map((band) => {
    let bandEdges = 0;
    let bandWhitespace = 0;
    let bandCount = 0;
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;

    for (let y = band.yStart; y < band.yEnd; y++) {
      for (let x = 0; x < sw; x++) {
        const idx = (y * sw + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        rSum += r;
        gSum += g;
        bSum += b;
        bandCount += 1;

        const lum = lumAt(x, y);
        const gx = x + 1 < sw ? Math.abs(lumAt(x + 1, y) - lum) : 0;
        const gy = y + 1 < sh ? Math.abs(lumAt(x, y + 1) - lum) : 0;
        const grad = gx + gy;

        if (grad > 0.11) {
          bandEdges += 1;
          totalEdges += 1;
          if (x < sw * 0.33) leftColEdges += 1;
          else if (x < sw * 0.67) centerColEdges += 1;
          else rightColEdges += 1;
        } else if (grad > 0.008 && grad <= 0.04) {
          smoothGradientPixels += 1;
        }

        const distFromCanvas = colorDistance({ r, g, b }, canvasCluster.rgb);
        if (distFromCanvas < 18) {
          bandWhitespace += 1;
        }
      }
    }

    const edgeRatio = bandEdges / Math.max(1, bandCount);
    const edgeDensity: VisualRegionSummary["edgeDensity"] =
      edgeRatio > 0.16 ? "Dense" : edgeRatio > 0.065 ? "Balanced" : "Sparse";

    return {
      region: band.region,
      edgeDensity,
      dominantHex: rgbToHex({
        r: rSum / Math.max(1, bandCount),
        g: gSum / Math.max(1, bandCount),
        b: bSum / Math.max(1, bandCount),
      }),
      whitespacePct: Math.round((bandWhitespace / Math.max(1, bandCount)) * 100),
    };
  });

  // 3. Infer Layout Pattern, Polarity, Density & Depth
  const globalEdgeRatio = totalEdges / totalPixels;
  const density: VisualAnalysisReport["density"] =
    globalEdgeRatio > 0.155
      ? "High-Density Workspace"
      : globalEdgeRatio > 0.075
      ? "Balanced Editorial"
      : "Minimal / Airy";

  const inkSwatch = swatches.find((s) => s.role === "Ink");
  const primaryContrast = inkSwatch ? contrastRatio(canvasLum, inkSwatch.luminance) : 7.0;

  const avgSat = swatches.reduce((acc, s) => acc + s.saturation, 0) / Math.max(1, swatches.length);
  const isWarmCanvas = canvasCluster.rgb.r > canvasCluster.rgb.b + 10 && !isDark;
  const polarity: VisualAnalysisReport["polarity"] = isDark
    ? "Dark UI"
    : primaryContrast > 11 && avgSat < 0.18
    ? "High-Contrast Editorial"
    : isWarmCanvas
    ? "Warm Neutral"
    : "Light UI";

  let layoutPattern = "Multi-section vertical page flow";
  const sidebarPct = Math.round((bestDividerX / sw) * 100);
  if (leftDividerScore > 0.09 && sw > sh && sidebarPct >= 15 && sidebarPct <= 30) {
    layoutPattern = `Two-column application shell (${sidebarPct}% fixed sidebar + main workspace canvas)`;
  } else if (Math.abs(leftColEdges - rightColEdges) > totalEdges * 0.18 && regions[1].edgeDensity !== "Sparse") {
    const heavierSide = leftColEdges > rightColEdges ? "left" : "right";
    layoutPattern = `Asymmetric split hero (high-detail ${heavierSide} focal zone paired with breathable counterpart)`;
  } else if (centerColEdges > leftColEdges + rightColEdges * 0.7) {
    layoutPattern = "Centered single-axis editorial stack with wide lateral margins";
  } else if (regions[2].edgeDensity === "Dense") {
    layoutPattern = "Modular multi-column grid / bento workspace below compact header";
  }

  const gradientRatio = smoothGradientPixels / totalPixels;
  const depthCue: VisualAnalysisReport["depthCue"] =
    isDark && gradientRatio > 0.18
      ? "Atmospheric / 3D Lighting"
      : surfaceCandidate || gradientRatio > 0.12
      ? "Subtle Elevation"
      : "Flat / Crisp";

  const { aspectLabel, viewportClass } = classifyAspect(originalWidth, originalHeight);

  const observations: string[] = [
    `Detected ${polarity} canvas (${rgbToHex(canvasCluster.rgb)}) with ${primaryContrast}:1 primary ink contrast (${primaryContrast >= 4.5 ? "meets WCAG AA" : "requires contrast tightening"}).`,
    `Composition reads as ${layoutPattern.toLowerCase()} at ${viewportClass} (${aspectLabel}).`,
    `Visual density is ${density.toLowerCase()} with ${regions[1]?.whitespacePct ?? 50}% open breathing room in the upper hero band and ${depthCue.toLowerCase()} surface depth.`,
  ];

  const accentHexes = swatches.filter((s) => s.role.includes("Accent")).map((s) => s.hex);
  if (accentHexes.length > 0) {
    observations.push(`Extracted accent palette: ${accentHexes.join(", ")} reserved for focal actions and active highlights.`);
  }

  return {
    imageName,
    width: originalWidth,
    height: originalHeight,
    aspectLabel,
    viewportClass,
    polarity,
    contrastRatio: primaryContrast,
    density,
    layoutPattern,
    depthCue,
    swatches,
    regions,
    observations,
  };
}
