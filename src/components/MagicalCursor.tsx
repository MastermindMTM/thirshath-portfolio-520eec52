import { useEffect, useRef } from "react";
import { useTheme } from "next-themes";

interface Sparkle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  rotation: number;
  vRot: number;
  color: string;
  shape: "star" | "dot";
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

interface PulseRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

const DARK_COLORS = ["#ff8c2b", "#fde047", "#d8b4fe", "#a855f7", "#38bdf8", "#ffffff"];
const LIGHT_COLORS = ["#ea580c", "#d97706", "#7c3aed", "#9333ea", "#0284c7", "#f59e0b"];

const MagicalCursor = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const auraRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const isLightRef = useRef(resolvedTheme === "light");

  useEffect(() => {
    isLightRef.current = resolvedTheme === "light";
  }, [resolvedTheme]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const canvas = canvasRef.current;
    const aura = auraRef.current;
    const reticle = reticleRef.current;
    if (!canvas || !aura || !reticle) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let canvasInitialized = false;
    const resize = () => {
      if (!canvasInitialized) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ensureCanvasReady = () => {
      if (canvasInitialized) return;
      canvasInitialized = true;
      resize();
    };

    const sparkles: Sparkle[] = [];
    const trail: TrailPoint[] = [];
    const rings: PulseRing[] = [];

    let mouseX = -400;
    let mouseY = -400;
    let smoothX = -400;
    let smoothY = -400;
    let lastSpawnX = -400;
    let lastSpawnY = -400;
    let isVisible = false;
    let hoverMode: "default" | "interactive" | "canvas" = "default";
    let isPressed = false;
    let animId = 0;
    let idleFrames = 0;
    let reticleScale = 1;
    let reticleRot = 0;

    const pickColor = () => {
      const palette = isLightRef.current ? LIGHT_COLORS : DARK_COLORS;
      return palette[Math.floor(Math.random() * palette.length)];
    };

    const spawnSparkle = (x: number, y: number, burst = false) => {
      if (sparkles.length > 160) sparkles.shift();
      const angle = Math.random() * Math.PI * 2;
      const speed = burst ? 1.8 + Math.random() * 4.2 : 0.4 + Math.random() * 1.4;
      sparkles.push({
        x: x + (Math.random() - 0.5) * (burst ? 8 : 16),
        y: y + (Math.random() - 0.5) * (burst ? 8 : 16),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 0.4 : 0.65),
        size: burst ? 5 + Math.random() * 6 : 4 + Math.random() * 6.5,
        alpha: 1,
        decay: burst ? 0.018 + Math.random() * 0.014 : 0.016 + Math.random() * 0.014,
        rotation: Math.random() * Math.PI,
        vRot: (Math.random() - 0.5) * 0.16,
        color: pickColor(),
        shape: Math.random() > 0.25 ? "star" : "dot",
      });
    };

    const drawFourPointStar = (
      c: CanvasRenderingContext2D,
      x: number,
      y: number,
      r: number,
      rot: number
    ) => {
      c.save();
      c.translate(x, y);
      c.rotate(rot);
      c.beginPath();
      const inner = r * 0.28;
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? r : inner;
        const a = (i * Math.PI) / 4;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) c.moveTo(px, py);
        else c.lineTo(px, py);
      }
      c.closePath();
      c.fill();
      c.restore();
    };

    const detectHoverMode = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        hoverMode = "default";
        return;
      }
      if (target.closest("a, button, [role='button'], input, textarea, .cursor-pointer")) {
        hoverMode = "interactive";
      } else if (target.tagName === "CANVAS" || target.closest("canvas")) {
        hoverMode = "canvas";
      } else {
        hoverMode = "default";
      }
    };

    // On-demand loop: stays 100% asleep (0% CPU/GPU) on mobile touch devices and when idle!
    const startLoop = () => {
      idleFrames = 0;
      if (animId === 0) {
        animId = requestAnimationFrame(animate);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      ensureCanvasReady();
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!isVisible) {
        smoothX = mouseX;
        smoothY = mouseY;
        lastSpawnX = mouseX;
        lastSpawnY = mouseY;
        isVisible = true;
      }
      detectHoverMode(e.target);

      trail.push({ x: mouseX, y: mouseY, life: 1 });
      if (trail.length > 24) trail.shift();

      const dist = Math.hypot(mouseX - lastSpawnX, mouseY - lastSpawnY);
      const threshold = hoverMode === "interactive" ? 7 : 11;
      if (dist >= threshold) {
        const count = hoverMode === "interactive" ? 3 : 2;
        for (let i = 0; i < count; i++) {
          spawnSparkle(mouseX, mouseY, false);
        }
        lastSpawnX = mouseX;
        lastSpawnY = mouseY;
      }
      startLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      ensureCanvasReady();
      isPressed = true;
      mouseX = e.clientX;
      mouseY = e.clientY;
      for (let i = 0; i < 16; i++) {
        spawnSparkle(mouseX, mouseY, true);
      }
      rings.push({
        x: mouseX,
        y: mouseY,
        radius: 6,
        maxRadius: 60,
        alpha: 0.9,
        color: isLightRef.current ? "#7c3aed" : "#ff8c2b",
      });
      startLoop();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      isPressed = false;
      startLoop();
    };

    const onMouseLeave = () => {
      isVisible = false;
      startLoop();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    const animate = () => {
      animId = 0;

      const dx = mouseX - smoothX;
      const dy = mouseY - smoothY;
      smoothX += dx * 0.2;
      smoothY += dy * 0.2;

      if (isVisible) {
        aura.style.opacity = hoverMode === "interactive" ? "1" : "0.85";
        aura.style.transform = `translate3d(${smoothX - 200}px, ${smoothY - 200}px, 0)`;

        const targetScale = isPressed
          ? 0.72
          : hoverMode === "interactive"
            ? 1.7
            : hoverMode === "canvas"
              ? 1.35
              : 1;
        reticleScale += (targetScale - reticleScale) * 0.2;
        reticleRot += hoverMode === "interactive" ? 2.2 : 0.7;

        reticle.style.opacity = "1";
        reticle.style.transform = `translate3d(${smoothX - 16}px, ${smoothY - 16}px, 0) scale(${reticleScale}) rotate(${reticleRot}deg)`;
        reticle.style.borderColor =
          hoverMode === "interactive"
            ? "hsl(24 100% 58% / 0.95)"
            : hoverMode === "canvas"
              ? "hsl(258 92% 72% / 0.85)"
              : "hsl(258 89% 68% / 0.65)";
        reticle.style.borderRadius = hoverMode === "interactive" ? "9px" : "9999px";
        reticle.style.boxShadow =
          hoverMode === "interactive"
            ? "0 0 18px hsl(24 100% 55% / 0.55)"
            : "0 0 12px hsl(258 89% 66% / 0.35)";
      } else {
        aura.style.opacity = "0";
        reticle.style.opacity = "0";
      }

      if (canvasInitialized) {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = trail.length - 1; i >= 0; i--) {
          trail[i].life -= 0.055;
          if (trail[i].life <= 0) trail.splice(i, 1);
        }
        if (trail.length > 2) {
          for (let i = 1; i < trail.length; i++) {
            const p0 = trail[i - 1];
            const p1 = trail[i];
            const t = i / trail.length;
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(p0.x, p0.y);
            ctx.lineTo(p1.x, p1.y);
            ctx.strokeStyle = isLightRef.current
              ? `rgba(124, 58, 237, ${p1.life * t * 0.45})`
              : `rgba(255, 140, 43, ${p1.life * t * 0.55})`;
            ctx.lineWidth = Math.max(1, t * 4.5);
            ctx.lineCap = "round";
            ctx.shadowColor = isLightRef.current ? "#7c3aed" : "#ff8c2b";
            ctx.shadowBlur = 10;
            ctx.stroke();
            ctx.restore();
          }
        }

        for (let i = rings.length - 1; i >= 0; i--) {
          const r = rings[i];
          r.radius += (r.maxRadius - r.radius) * 0.14;
          r.alpha -= 0.03;
          if (r.alpha <= 0.01) {
            rings.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = r.alpha;
          ctx.strokeStyle = r.color;
          ctx.lineWidth = 2;
          ctx.shadowColor = r.color;
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        for (let i = sparkles.length - 1; i >= 0; i--) {
          const s = sparkles[i];
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.965;
          s.vy *= 0.965;
          s.rotation += s.vRot;
          s.alpha -= s.decay;

          if (s.alpha <= 0.01) {
            sparkles.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = Math.max(0, s.alpha);
          ctx.fillStyle = s.color;
          ctx.shadowColor = s.color;
          ctx.shadowBlur = isLightRef.current ? 6 : 14;

          if (s.shape === "star") {
            drawFourPointStar(ctx, s.x, s.y, s.size, s.rotation);
          } else {
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.size * 0.45, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }

      const hasWork =
        sparkles.length > 0 ||
        trail.length > 0 ||
        rings.length > 0 ||
        Math.abs(dx) > 0.3 ||
        Math.abs(dy) > 0.3;

      if (hasWork) {
        idleFrames = 0;
        animId = requestAnimationFrame(animate);
      } else if (isVisible && idleFrames < 45) {
        idleFrames++;
        animId = requestAnimationFrame(animate);
      }
    };

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={auraRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9997] h-[400px] w-[400px] rounded-full opacity-0 transition-opacity duration-200 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, hsl(24 100% 55% / 0.22) 0%, hsl(258 89% 66% / 0.16) 40%, transparent 72%)",
        }}
      />

      <div
        ref={reticleRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9999] h-8 w-8 rounded-full border-2 border-primary/65 opacity-0 transition-[opacity,border-color,border-radius,box-shadow] duration-150 will-change-transform"
      />

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9998]"
      />
    </>
  );
};

export default MagicalCursor;
