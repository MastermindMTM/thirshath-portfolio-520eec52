import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Box,
  Layers,
  Orbit,
  Sparkles,
  Move3d,
  ChevronLeft,
  ChevronRight,
  Globe,
} from "lucide-react";
import cvFile from "../assets/certificates/Thirshath-Morais.pdf";
import Hero3DCanvas, {
  type FractalLevel,
  type GeometryId,
  type RenderMode,
} from "./Hero3DCanvas";

const renderModes: { id: RenderMode; label: string; icon: typeof Box }[] = [
  { id: "solid", label: "Solid", icon: Box },
  { id: "wireframe", label: "Wireframe", icon: Orbit },
  { id: "xray", label: "X-Ray", icon: Layers },
];

const fractalLevels: { level: FractalLevel; label: string; cubes: string }[] = [
  { level: 1, label: "L1", cubes: "20" },
  { level: 2, label: "L2", cubes: "400" },
  { level: 3, label: "L3", cubes: "8K" },
];

interface GeometryInfo {
  id: GeometryId;
  name: string;
  shortName: string;
  tag: string;
  lines: [string, string, string];
}

const geometries: GeometryInfo[] = [
  {
    id: "jerusalem-cube",
    name: "Jerusalem Cube",
    shortName: "Jerusalem Cube",
    tag: "Fractal · 2.53D",
    lines: [
      "Carve a cross-shaped tunnel through all 6 sides of a cube and repeat inside every leftover block (20 → 400 → 8,000 cubes).",
      "Each edge snaps together using the Silver Ratio (0.414 + 0.172 + 0.414 = 1), shrinking solid volume toward zero while surface detail grows forever.",
      "In the 3D world, recursive rules like this power procedural environments, architectural fractals, and infinite detail from tiny code.",
    ],
  },
  {
    id: "mobius-strip",
    name: "Möbius Strip",
    shortName: "Möbius Strip",
    tag: "1-Sided Topology",
    lines: [
      "Give a flat ribbon a single half-twist and join its ends — you get a surreal loop with only one side and one continuous edge.",
      "Watch the glowing orb glide across the surface: it travels across 'both sides' and returns to its starting point without ever crossing an edge.",
      "In the 3D world, surfaces like this challenge how engines calculate surface normals, UVs, and double-sided shaders.",
    ],
  },
  {
    id: "klein-bottle",
    name: "Klein Bottle",
    shortName: "Klein Bottle",
    tag: "4D Immersion",
    lines: [
      "A closed bottle with no inside and no outside — its neck curves around and passes through its own wall to join seamlessly with the base.",
      "True Klein bottles never intersect themselves in 4 dimensions; what you see here is its 3D shadow projected into our spatial viewport.",
      "Try switching to X-Ray or Wireframe to inspect how 3D artists visualize impossible topology and glass-like refractive surfaces.",
    ],
  },
  {
    id: "trefoil-knot",
    name: "Trefoil Knot",
    shortName: "Trefoil Knot",
    tag: "Knot Theory · (2,3)",
    lines: [
      "The simplest true knot in 3D space — a seamless loop woven over and under itself three times that can never be untied without cutting it.",
      "Every point sits on an invisible donut (torus) winding 2 times around the center while looping 3 times through the hole.",
      "In the 3D world, spline-driven curves like this form cables, braided VFX trails, motion paths, and procedural sci-fi sculptures.",
    ],
  },
  {
    id: "hyperboloid",
    name: "Hyperboloid",
    shortName: "Hyperboloid",
    tag: "Ruled Surface",
    lines: [
      "A smooth curved hourglass woven entirely out of 48 perfectly straight rods tilted in opposite directions between two rings.",
      "Even though the silhouette curves inward gracefully, every single glowing strut is 100% straight — a mathematical 'doubly ruled surface.'",
      "In the 3D world, straight-line curved shells inspire iconic towers, stadium roofs, and ultra-strong lightweight structural design.",
    ],
  },
];

const HeroSection = () => {
  const [geoIndex, setGeoIndex] = useState(0);
  const [renderMode, setRenderMode] = useState<RenderMode>("solid");
  const [level, setLevel] = useState<FractalLevel>(() =>
    typeof window !== "undefined" && window.innerWidth < 768 ? 1 : 2
  );

  const activeGeo = geometries[geoIndex];

  const prevGeo = () =>
    setGeoIndex((i) => (i - 1 + geometries.length) % geometries.length);
  const nextGeo = () => setGeoIndex((i) => (i + 1) % geometries.length);

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden pt-24 pb-16"
    >
      {/* Subtle 3D blueprint perspective backdrop (zero-cost radial gradients instead of heavy CSS blur) */}
      <div className="pointer-events-none absolute inset-0 bg-3d-grid opacity-55 dark:opacity-40" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle 420px at 26% 18%, hsl(var(--primary) / 0.14), transparent 72%), radial-gradient(circle 420px at 78% 82%, hsl(24 100% 50% / 0.12), transparent 72%)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 md:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left: Identity, World of 3D & CTAs */}
          <div className="text-center lg:col-span-6 lg:text-left">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card/80 px-4 py-1.5 text-xs font-semibold tracking-[0.22em] uppercase text-primary shadow-sm backdrop-blur-md"
            >
              <span className="h-2 w-2 rounded-full bg-orange-500 animate-pulse" />
              XR Developer · 3D Artist · VFX
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7 }}
              className="text-5xl font-bold leading-[1.06] tracking-tight md:text-6xl xl:text-7xl mb-5 glow-text"
            >
              Thirshath
              <br />
              <span className="text-gradient">Morais M</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mx-auto mb-5 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg lg:mx-0"
            >
              Crafting immersive 3D worlds, real-time XR simulations, and interactive
              WebGL experiences — one frame at a time.
            </motion.p>

            {/* About the World of 3D callout */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.65 }}
              className="mx-auto mb-7 max-w-xl rounded-xl border border-border/70 bg-card/75 p-4 text-left backdrop-blur-md lg:mx-0"
            >
              <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                <Globe className="h-3.5 w-3.5" />
                <span>Inside the World of 3D</span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
                Everything in 3D begins with <strong className="text-foreground">vertices, edges, and light</strong> — turning pure math along the{" "}
                <span className="font-mono text-foreground">X · Y · Z</span> axes into architecture, games, films, and spatial XR worlds you can step inside. Explore 5 iconic geometries on the right.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.75 }}
              className="flex flex-col justify-center gap-3.5 sm:flex-row lg:justify-start"
            >
              <a
                href="#projects"
                className="px-7 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all glow-orange inline-flex items-center justify-center gap-2"
              >
                <Sparkles className="h-4 w-4" />
                View Work
              </a>
              <a
                href="#contact"
                className="px-7 py-3 rounded-lg border border-border bg-card/60 backdrop-blur-sm text-foreground font-semibold hover:border-primary hover:text-primary transition-colors text-center"
              >
                Contact Me
              </a>
              <a
                href={cvFile}
                download="Thirshath-Morais-CV.pdf"
                className="px-6 py-3 rounded-lg border border-primary/50 text-primary font-semibold hover:bg-primary hover:text-primary-foreground transition-all inline-flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Download CV
              </a>
            </motion.div>

            {/* Compact 3D pipeline strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-muted-foreground lg:justify-start"
            >
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" /> X · Blender &amp; Maya
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Y · Unreal &amp; Unity
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-500" /> Z · AR / VR / MR
              </span>
            </motion.div>
          </div>

          {/* Right: Interactive 5-Geometry 3D Studio Viewport + 3-Line Info Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.35, duration: 0.8 }}
            className="lg:col-span-6"
          >
            <div className="relative h-[360px] sm:h-[420px] lg:h-[460px] w-full overflow-hidden rounded-2xl glass shadow-xl">
              {/* Viewport Top HUD */}
              <div className="pointer-events-none absolute top-3.5 left-3.5 right-3.5 z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/80 px-3 py-1 text-[11px] font-mono text-muted-foreground backdrop-blur-md">
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-red-500/90" />
                    <span className="h-2 w-2 rounded-full bg-emerald-500/90" />
                    <span className="h-2 w-2 rounded-full bg-sky-500/90" />
                  </span>
                  <span className="text-foreground font-semibold">
                    {geoIndex + 1}/{geometries.length} · {activeGeo.shortName.toUpperCase()}
                  </span>
                </div>

                {/* Live Shading Switcher */}
                <div
                  className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/80 p-1 backdrop-blur-md"
                  role="group"
                  aria-label="3D viewport shading mode"
                >
                  {renderModes.map((m) => {
                    const Icon = m.icon;
                    const active = renderMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setRenderMode(m.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                          active
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                        aria-pressed={active}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Three.js Canvas */}
              <Hero3DCanvas
                geometryId={activeGeo.id}
                renderMode={renderMode}
                level={level}
              />

              {/* Viewport Bottom HUD */}
              <div className="pointer-events-none absolute bottom-3.5 left-3.5 right-3.5 z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
                <div className="pointer-events-auto flex flex-wrap items-center gap-1.5">
                  {/* Prev / Next Geometry Sequence Controls */}
                  <div className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/80 p-1 backdrop-blur-md">
                    <button
                      type="button"
                      onClick={prevGeo}
                      aria-label="Previous 3D geometry"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-1.5 text-[10px] font-semibold text-foreground">
                      Next Shape
                    </span>
                    <button
                      type="button"
                      onClick={nextGeo}
                      aria-label="Next 3D geometry"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Jerusalem Cube recursion switcher */}
                  {activeGeo.id === "jerusalem-cube" && (
                    <div
                      className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/80 p-1 backdrop-blur-md"
                      role="group"
                      aria-label="Fractal recursion level"
                    >
                      {fractalLevels.map((item) => {
                        const active = level === item.level;
                        return (
                          <button
                            key={item.level}
                            type="button"
                            onClick={() => setLevel(item.level)}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold transition-all ${
                              active
                                ? "bg-orange-500 text-white shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                            aria-pressed={active}
                            title={`Level ${item.level} (${item.cubes} cubes)`}
                          >
                            {item.label}·{item.cubes}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/75 px-3 py-1 backdrop-blur-md">
                  <Move3d className="h-3.5 w-3.5 text-primary" />
                  Drag to orbit · Dbl-click reset
                </span>
              </div>
            </div>

            {/* Geometry Sequence Pills + 3-Line Info Card */}
            <div className="mt-3 rounded-2xl border border-border/70 bg-card/85 p-4 backdrop-blur-md shadow-sm">
              {/* Clickable sequence selector pills */}
              <div className="mb-3 flex flex-wrap items-center gap-1.5">
                {geometries.map((g, idx) => {
                  const isCurrent = idx === geoIndex;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setGeoIndex(idx)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all ${
                        isCurrent
                          ? "bg-primary text-primary-foreground shadow-sm"
                          : "bg-secondary/80 text-secondary-foreground hover:bg-muted"
                      }`}
                      aria-pressed={isCurrent}
                    >
                      {idx + 1}. {g.shortName}
                    </button>
                  );
                })}
              </div>

              {/* Active Geometry 3-Line Explanation */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeGeo.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-foreground">{activeGeo.name}</h3>
                    <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-orange-600 dark:text-orange-400">
                      {activeGeo.tag}
                    </span>
                  </div>
                  <ul className="space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                    {activeGeo.lines.map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
