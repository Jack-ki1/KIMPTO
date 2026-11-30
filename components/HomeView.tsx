"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

type Props = {
  onEnterStudio: () => void;
};

export default function HomeView({ onEnterStudio }: Props) {
  const stageRef = useRef<HTMLElement>(null);

  function handlePointerMove(e: React.PointerEvent<HTMLElement>) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.setProperty("--mx", nx.toFixed(3));
    el.style.setProperty("--my", ny.toFixed(3));
  }

  function handlePointerLeave() {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--mx", "0");
    el.style.setProperty("--my", "0");
  }

  return (
    <main
      ref={stageRef}
      className="home-blendy-stage"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-label="KIMPTO Studio Showcase"
    >
      {/* Subtle studio vignette & grain texture */}
      <div className="home-studio-aura" aria-hidden="true" />

      {/* GIANT KIMPTO TYPOGRAPHY (Unlit base + Lamp-Illuminated pass) */}
      <div className="home-word-stack" aria-label="KIMPTO">
        <span className="home-word-base" aria-hidden="true">
          KIMPTO
        </span>
        <span className="home-word-lit">KIMPTO</span>
      </div>

      {/* FLOATING 2D IDEA ARTIFACTS WITH GROUND SHADOWS */}
      <div className="home-float-layer" aria-hidden="true">
        {/* Top-left tilted prompt card */}
        <div className="float-2d-item float-card-tl">
          <svg width="78" height="92" viewBox="0 0 78 92" fill="none">
            <rect x="6" y="4" width="66" height="76" rx="14" fill="#FCF9FF" stroke="#E4D7F5" strokeWidth="2" />
            <rect x="18" y="20" width="26" height="6" rx="3" fill="#72558F" />
            <rect x="18" y="34" width="42" height="5" rx="2.5" fill="#C2B0DC" />
            <rect x="18" y="45" width="34" height="5" rx="2.5" fill="#D9CEE4" />
            <rect x="18" y="56" width="22" height="5" rx="2.5" fill="#D9CEE4" />
          </svg>
          <span className="float-ground-shadow" />
        </div>

        {/* Top-right floating studio prism swatch */}
        <div className="float-2d-item float-chip-tr">
          <svg width="76" height="76" viewBox="0 0 76 76" fill="none">
            <rect x="8" y="8" width="60" height="60" rx="16" fill="#FFFFFF" stroke="#E6DAF6" strokeWidth="2" />
            <rect x="16" y="16" width="44" height="26" rx="9" fill="#72558F" />
            <rect x="16" y="48" width="28" height="6" rx="3" fill="#B9A3D6" />
          </svg>
          <span className="float-ground-shadow" />
        </div>

        {/* Mid-left luminous orb */}
        <div className="float-2d-item float-orb-ml">
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
            <defs>
              <radialGradient id="orbGradL" cx="35%" cy="30%" r="68%">
                <stop offset="0%" stopColor="#FFFDF5" />
                <stop offset="45%" stopColor="#E6D8F8" />
                <stop offset="100%" stopColor="#9A7EC0" />
              </radialGradient>
            </defs>
            <circle cx="32" cy="32" r="28" fill="url(#orbGradL)" />
          </svg>
          <span className="float-ground-shadow" />
        </div>

        {/* Mid-right sculpted warm-lit crystal card */}
        <div className="float-2d-item float-gem-mr">
          <svg width="74" height="74" viewBox="0 0 74 74" fill="none">
            <defs>
              <linearGradient id="gemGradR" x1="12" y1="8" x2="62" y2="66" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFDF7" />
                <stop offset="55%" stopColor="#E7DAF8" />
                <stop offset="100%" stopColor="#8B6BB3" />
              </linearGradient>
            </defs>
            <path d="M37 6L64 37L37 68L10 37L37 6Z" fill="url(#gemGradR)" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M37 16L52 37L37 58L22 37L37 16Z" fill="#FFFFFF" fillOpacity="0.45" />
          </svg>
          <span className="float-ground-shadow" />
        </div>

        {/* Foreground subtle blurred depth bokeh sphere (bottom-left edge) */}
        <div className="float-2d-item float-bokeh-bl" />
      </div>

      {/* FOREGROUND 2D STUDIO TABLE LIGHTING UP "KIMPTO" */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="home-table-stage"
        aria-hidden="true"
      >
        {/* Dynamic upward light beam cone from the 2D table lamp onto KIMPTO */}
        <div className="table-light-beam" />

        <svg
          className="studio-table-2d"
          viewBox="0 0 540 370"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Floor contact shadow */}
            <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3B2454" stopOpacity="0.44" />
              <stop offset="65%" stopColor="#3B2454" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#3B2454" stopOpacity="0" />
            </radialGradient>

            {/* Warm lamp glow gradient */}
            <radialGradient id="lampHalo" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#FFFCE8" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#FDECB8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FDECB8" stopOpacity="0" />
            </radialGradient>

            {/* Tabletop lit reflection gradient */}
            <linearGradient id="tableTopGrad" x1="70" y1="216" x2="470" y2="256" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFDF8" />
              <stop offset="48%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#EDE3F8" />
            </linearGradient>

            {/* Tabletop bevel thickness */}
            <linearGradient id="tableEdgeGrad" x1="60" y1="242" x2="480" y2="242" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#D6C4EA" />
              <stop offset="50%" stopColor="#E9DDF7" />
              <stop offset="100%" stopColor="#C1A9DC" />
            </linearGradient>

            {/* Lamp shade gradient */}
            <linearGradient id="lampShadeGrad" x1="150" y1="88" x2="245" y2="148" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6D4F8C" />
              <stop offset="60%" stopColor="#503A68" />
              <stop offset="100%" stopColor="#39264E" />
            </linearGradient>
          </defs>

          {/* 1. Studio Ground Shadow Under Table */}
          <ellipse cx="270" cy="342" rx="196" ry="20" fill="url(#floorShadow)" />

          {/* 2. Architectural 2D Table Legs (Left & Right A-Frame Trestle) */}
          <path d="M126 248L98 338H116L146 248H126Z" fill="#46315D" />
          <path d="M168 248L188 338H172L152 248H168Z" fill="#5D4478" />
          <path d="M414 248L442 338H424L394 248H414Z" fill="#46315D" />
          <path d="M372 248L352 338H368L388 248H372Z" fill="#5D4478" />
          {/* Cross stretcher bar */}
          <rect x="136" y="294" width="268" height="9" rx="4.5" fill="#503A68" />
          {/* Under-table shadow apron */}
          <rect x="92" y="246" width="356" height="10" rx="4" fill="#3B284F" fillOpacity="0.34" />

          {/* 3. Sculpted 2D Studio Tabletop */}
          <path d="M74 222C74 216.477 78.4772 212 84 212H456C461.523 212 466 216.477 466 222L482 238H58L74 222Z" fill="url(#tableTopGrad)" />
          <rect x="58" y="236" width="424" height="14" rx="7" fill="url(#tableEdgeGrad)" />
          {/* Soft warm bounce light pool across tabletop */}
          <ellipse cx="238" cy="226" rx="110" ry="9" fill="#FFF8DA" fillOpacity="0.68" />

          {/* 4. On-Desk Objects: Warm Studio Mug (Right) */}
          <g transform="translate(388, 186)">
            <ellipse cx="16" cy="34" rx="16" ry="3.5" fill="#BFA8DC" fillOpacity="0.5" />
            <path d="M29 11H35C38.3137 11 41 13.6863 41 17V21C41 24.3137 38.3137 27 35 27H29" stroke="#503A68" strokeWidth="4" strokeLinecap="round" />
            <rect x="3" y="6" width="27" height="27" rx="7" fill="#72558F" />
            <rect x="6" y="8" width="6" height="21" rx="3" fill="#8C6EAD" fillOpacity="0.6" />
          </g>

          {/* 5. On-Desk Objects: Open Illuminated Idea Sketchpad & Stylus (Center-Right) */}
          <g transform="translate(232, 198)">
            <ellipse cx="64" cy="23" rx="64" ry="5" fill="#C4B0DF" fillOpacity="0.45" />
            <path d="M6 12L64 8L122 12L130 22H0L6 12Z" fill="#503A68" />
            <path d="M10 11L63 7.5V20H4L10 11Z" fill="#FFFFFF" />
            <path d="M65 7.5L118 11L124 20H65V7.5Z" fill="#F6F0FC" />
            {/* Drawn idea lines on pad */}
            <line x1="20" y1="13" x2="50" y2="12.5" stroke="#9B7EC0" strokeWidth="2.2" strokeLinecap="round" />
            <line x1="22" y1="16.5" x2="44" y2="16" stroke="#CBB9E3" strokeWidth="2" strokeLinecap="round" />
            <line x1="76" y1="12.5" x2="106" y2="13" stroke="#9B7EC0" strokeWidth="2.2" strokeLinecap="round" />
            {/* Stylus resting beside pad */}
            <rect x="108" y="18" width="40" height="4.5" rx="2.25" transform="rotate(-8 108 18)" fill="#503A68" />
          </g>

          {/* 6. Focal 2D Articulated Desk Lamp (Angled Upward to Light Up "KIMPTO"!) */}
          <g className="table-lamp-assembly">
            {/* Ambient halo right around bulb mouth */}
            <circle cx="222" cy="112" r="56" fill="url(#lampHalo)" />

            {/* Lamp weighted base */}
            <ellipse cx="144" cy="218" rx="34" ry="6" fill="#B39AD3" fillOpacity="0.55" />
            <path d="M114 217C114 209.268 120.268 203 128 203H160C167.732 203 174 209.268 174 217H114Z" fill="#503A68" />

            {/* Lower articulated arm */}
            <path d="M142 205L116 146" stroke="#503A68" strokeWidth="8.5" strokeLinecap="round" />
            <path d="M142 205L116 146" stroke="#7A5D9A" strokeWidth="3" strokeLinecap="round" />

            {/* Upper articulated arm angled toward center */}
            <path d="M116 146L178 102" stroke="#503A68" strokeWidth="8" strokeLinecap="round" />
            <path d="M116 146L178 102" stroke="#896BA9" strokeWidth="2.6" strokeLinecap="round" />

            {/* Brass/Ivory joint pins */}
            <circle cx="116" cy="146" r="7" fill="#FCFAFE" stroke="#503A68" strokeWidth="3.5" />
            <circle cx="178" cy="102" r="6.5" fill="#FCFAFE" stroke="#503A68" strokeWidth="3.5" />

            {/* Glowing bulb + upturned reflector shade casting light onto KIMPTO */}
            <ellipse cx="216" cy="106" rx="13" ry="9" transform="rotate(-24 216 106)" fill="#FFFDF0" />
            <path
              d="M174 103C180 86 198 76 218 82L236 122C212 132 184 126 174 103Z"
              fill="url(#lampShadeGrad)"
            />
            <ellipse cx="226" cy="102" rx="7" ry="22" transform="rotate(-24 226 102)" fill="#FFF8DC" fillOpacity="0.92" stroke="#EDE2FC" strokeWidth="2" />
          </g>
        </svg>
      </motion.div>

      {/* ONLY ONE INTERACTIVE ACTION ON HOME: THE ARROW BUTTON */}
      <motion.button
        type="button"
        className="home-only-arrow-btn"
        onClick={onEnterStudio}
        aria-label="Enter KIMPTO Studio"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.96 }}
      >
        <ArrowRight size={24} strokeWidth={2.3} />
      </motion.button>
    </main>
  );
}
