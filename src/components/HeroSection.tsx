import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Box, Layers, Orbit, Sparkles, Move3d, Info, ChevronDown } from "lucide-react";
import cvFile from "../assets/certificates/Thirshath-Morais.pdf";
import Hero3DCanvas, { type FractalLevel, type RenderMode } from "./Hero3DCanvas";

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

const HeroSection = () => {
  const [renderMode, setRenderMode] = useState<RenderMode>("solid");
  const [level, setLevel] = useState<FractalLevel>(2);
  const [showMath, setShowMath] = useState(false);

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden pt-24 pb-16"
    >
      {/* Subtle 3D blueprint perspective backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-3d-grid opacity-55 dark:opacity-40" />
      <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-primary/15 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 h-96 w-96 rounded-full bg-orange-500/15 blur-[130px]" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-background/40 via-transparent to-background" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 md:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left: Identity & CTAs */}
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
              className="text-5xl font-bold leading-[1.06] tracking-tight md:text-6xl xl:text-7xl mb-6 glow-text"
            >
              Thirshath
              <br />
              <span className="text-gradient">Morais M</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55 }}
              className="mx-auto mb-8 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg lg:mx-0"
            >
              Crafting immersive 3D worlds, real-time XR simulations, and interactive
              WebGL experiences — one frame at a time.
            </motion.p>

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
              transition={{ delay: 0.95 }}
              className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-mono text-muted-foreground lg:justify-start"
            >
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-red-500" /> X · Blender &amp; 3ds Max
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Y · Unreal &amp; Unity
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-sky-500" /> Z · AR / VR / MR
              </span>
            </motion.div>
          </div>

          {/* Right: Interactive Real-Time 3D Jerusalem Cube Viewport */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.35, duration: 0.8 }}
            className="lg:col-span-6"
          >
            <div className="relative h-[380px] sm:h-[440px] lg:h-[510px] w-full overflow-hidden rounded-2xl glass shadow-xl">
              {/* Viewport Top HUD */}
              <div className="pointer-events-none absolute top-3.5 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-background/75 px-3 py-1 text-[11px] font-mono text-muted-foreground backdrop-blur-md">
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-red-500/90" />
                    <span className="h-2 w-2 rounded-full bg-emerald-500/90" />
                    <span className="h-2 w-2 rounded-full bg-sky-500/90" />
                  </span>
                  <span>JERUSALEM CUBE</span>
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

              {/* Three.js Jerusalem Cube Canvas */}
              <Hero3DCanvas renderMode={renderMode} level={level} />

              {/* Viewport Bottom HUD */}
              <div className="pointer-events-none absolute bottom-3.5 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-muted-foreground">
                {/* Fractal Iteration Level Selector */}
                <div
                  className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/80 p-1 backdrop-blur-md"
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
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-all ${
                          active
                            ? "bg-orange-500 text-white shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                        aria-pressed={active}
                        title={`Level ${item.level} (${item.cubes} cubes)`}
                      >
                        {item.label} · {item.cubes}
                      </button>
                    );
                  })}
                </div>

                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/75 px-3 py-1 backdrop-blur-md">
                  <Move3d className="h-3.5 w-3.5 text-primary" />
                  Drag to orbit · Dbl-click reset
                </span>
              </div>
            </div>

            {/* Layman Math Explainer Toggle */}
            <div className="mt-3">
              <button
                type="button"
                onClick={() => setShowMath((prev) => !prev)}
                className="w-full flex items-center justify-between rounded-xl border border-border/70 bg-card/75 px-4 py-2.5 text-xs font-medium text-muted-foreground backdrop-blur-md transition-colors hover:border-primary/50 hover:text-foreground"
                aria-expanded={showMath}
              >
                <span className="inline-flex items-center gap-2">
                  <Info className="h-4 w-4 text-primary" />
                  <span>
                    What is the <strong className="text-foreground">Jerusalem Cube</strong>? (Simple math behind this 3D fractal)
                  </span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-300 ${showMath ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence initial={false}>
                {showMath && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-2 rounded-xl border border-border/70 bg-card/85 p-4 text-xs leading-relaxed text-muted-foreground backdrop-blur-md space-y-2.5">
                      <p>
                        Imagine carving a <strong className="text-foreground">cross-shaped tunnel</strong> straight
                        through the center of a solid cube from all 6 sides. What stays behind are{" "}
                        <strong className="text-foreground">20 smaller cubes</strong>: 8 medium corner blocks
                        (~41.4% wide) connected by 12 smaller bridge blocks (~17.2% wide).
                      </p>
                      <p>
                        Notice the magic fit along every edge:{" "}
                        <span className="font-mono text-foreground">0.414 + 0.172 + 0.414 = 1.000</span>{" "}
                        — powered by the <strong className="text-primary">Silver Ratio</strong> (√2 − 1).
                        Repeat the exact same carve inside every leftover cube (20 → 400 → 8,000) and you get
                        a <strong className="text-foreground">2.53-dimensional</strong> fractal: almost zero solid
                        volume, yet infinite surface detail.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
