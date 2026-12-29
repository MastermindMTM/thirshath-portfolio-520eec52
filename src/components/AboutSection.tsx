import { useState } from "react";
import { motion } from "framer-motion";
import {
  Glasses,
  Cpu,
  Layers,
  User,
  Orbit,
  Bone,
  Hand,
  Maximize2,
  ScanFace,
  Move3d,
} from "lucide-react";
import TiltCard3D from "./TiltCard3D";
import Character3DCanvas, {
  type CharacterCameraPreset,
  type CharacterPose,
  type CharacterViewMode,
} from "./Character3DCanvas";

const pillars = [
  {
    icon: Glasses,
    title: "XR & Simulation",
    detail: "AR/VR/MR training & visualization workflows at KBR and Nokia.",
  },
  {
    icon: Cpu,
    title: "Real-Time 3D & WebGL",
    detail: "Interactive scenes and games built in Unreal Engine, Unity & Three.js.",
  },
  {
    icon: Layers,
    title: "3D Art, Lookdev & VFX",
    detail: "Hard-surface, botanical, automotive & stylized renders in Blender and Houdini.",
  },
];

const skills = [
  { name: "Blender", icon: "🎨" },
  { name: "Maya", icon: "🧊" },
  { name: "Unreal Engine", icon: "🎮" },
  { name: "Unity", icon: "🕹️" },
  { name: "3ds Max", icon: "🖥️" },
  { name: "Godot", icon: "🤖" },
  { name: "Houdini", icon: "🌋" },
  { name: "TouchDesigner", icon: "✨" },
  { name: "DaVinci Resolve", icon: "🎞️" },
  { name: "Affinity", icon: "🖼️" },
  { name: "After Effects", icon: "🎬" },
  { name: "Photoshop", icon: "🖌️" },
  { name: "C#", icon: "💻" },
  { name: "AR/VR/MR", icon: "🥽" },
  { name: "Marvelous Designer", icon: "👗" },
  { name: "AI", icon: "🧠" },
];

const viewModes: { id: CharacterViewMode; label: string; icon: typeof User }[] = [
  { id: "shaded", label: "Shaded", icon: User },
  { id: "wireframe", label: "Wireframe", icon: Orbit },
  { id: "rig", label: "Rig", icon: Bone },
];

const AboutSection = () => {
  const [viewMode, setViewMode] = useState<CharacterViewMode>("shaded");
  const [cameraPreset, setCameraPreset] = useState<CharacterCameraPreset>("full");
  const [pose, setPose] = useState<CharacterPose>("relaxed");

  const toggleWave = () => {
    setPose((prev) => (prev === "wave" ? "relaxed" : "wave"));
  };

  return (
    <section id="about" className="section-padding max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center mb-12">
          {/* Left: About Me Heading, Bio & Pillars */}
          <div className="md:col-span-7">
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              About <span className="text-gradient">Me</span>
            </h2>
            <div className="w-16 h-1 bg-primary rounded mb-6" />

            <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8">
              I'm an XR Developer and 3D Artist specializing in AR/VR/MR development, 3D modeling, animation, and game design.
              With professional experience at KBR and Nokia, I build immersive visualization experiences, VR training environments,
              and interactive 3D applications using Unreal Engine, Unity, and Blender. From realistic architectural visualizations
              to defense training simulations, I craft immersive digital experiences that push boundaries.
            </p>

            {/* 3D Discipline Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {pillars.map((pillar, i) => {
                const Icon = pillar.icon;
                return (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <TiltCard3D maxTilt={6} className="rounded-xl">
                      <div className="glass h-full rounded-xl p-4 hover:border-primary/50 transition-colors">
                        <div className="mb-2.5 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                          <Icon className="h-4 w-4" />
                        </div>
                        <h3 className="text-sm font-bold text-foreground mb-1">{pillar.title}</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">{pillar.detail}</p>
                      </div>
                    </TiltCard3D>
                  </motion.div>
                );
              })}
            </div>
          </div>

          {/* Right: Interactive 3D Character Stage directly beside About Me */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="md:col-span-5"
          >
            <div className="relative h-[430px] sm:h-[460px] md:h-[490px] w-full overflow-hidden rounded-2xl glass shadow-xl">
              {/* Subtle ambient backdrop glow (lightweight radial gradient) */}
              <div className="pointer-events-none absolute inset-0 bg-3d-grid opacity-35" />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle 220px at 50% 42%, hsl(var(--primary) / 0.18), transparent 72%)",
                }}
              />

              {/* Top HUD */}
              <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/80 px-2.5 py-1 text-[10px] font-mono text-muted-foreground backdrop-blur-md">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="hidden lg:inline">3D AVATAR · 52 BONES</span>
                  <span className="lg:hidden">3D AVATAR</span>
                </div>

                {/* Shaded / Wireframe / Rig Switcher */}
                <div
                  className="pointer-events-auto inline-flex items-center gap-0.5 rounded-full border border-border/80 bg-background/80 p-1 backdrop-blur-md"
                  role="group"
                  aria-label="3D character shading mode"
                >
                  {viewModes.map((m) => {
                    const Icon = m.icon;
                    const active = viewMode === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setViewMode(m.id)}
                        title={m.label}
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold transition-all ${
                          active
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                        aria-pressed={active}
                        aria-label={m.label}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span className="hidden lg:inline">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Three.js Character Viewport */}
              <Character3DCanvas
                viewMode={viewMode}
                cameraPreset={cameraPreset}
                pose={pose}
              />

              {/* Bottom HUD */}
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2">
                <div className="pointer-events-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={toggleWave}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition-all ${
                      pose === "wave"
                        ? "border-orange-500 bg-orange-500 text-white shadow-sm"
                        : "border-border/80 bg-background/80 text-foreground hover:border-primary hover:text-primary"
                    }`}
                    aria-pressed={pose === "wave"}
                  >
                    <Hand className="h-3.5 w-3.5" />
                    <span>{pose === "wave" ? "Waving!" : "Say Hi"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setCameraPreset((prev) => (prev === "full" ? "portrait" : "full"))
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/80 px-3 py-1.5 text-xs font-semibold text-foreground backdrop-blur-md transition-colors hover:border-primary hover:text-primary"
                    title="Switch between Full Body and Portrait camera framing"
                  >
                    {cameraPreset === "full" ? (
                      <>
                        <ScanFace className="h-3.5 w-3.5 text-primary" />
                        <span>Portrait</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="h-3.5 w-3.5 text-primary" />
                        <span>Full Body</span>
                      </>
                    )}
                  </button>
                </div>

                <span className="hidden xl:inline-flex items-center gap-1 rounded-full border border-border/70 bg-background/75 px-2.5 py-1 font-mono text-[11px] text-muted-foreground backdrop-blur-md">
                  <Move3d className="h-3.5 w-3.5 text-primary" />
                  Drag 360°
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-width Skills & Tools below the About Me + 3D Character block */}
        <div>
          <h3 className="text-xl font-semibold mb-5 text-foreground">Skills &amp; Tools</h3>
          <div className="flex flex-wrap gap-2.5">
            {skills.map((skill, i) => (
              <motion.div
                key={skill.name}
                initial={{ opacity: 0, scale: 0.85 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(i * 0.03, 0.35) }}
                whileHover={{ y: -3, scale: 1.03 }}
                className="glass px-4 py-2.5 rounded-lg flex items-center gap-2 hover:border-primary/50 transition-colors cursor-default"
              >
                <span className="text-base">{skill.icon}</span>
                <span className="text-sm font-medium text-foreground">{skill.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default AboutSection;
