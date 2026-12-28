import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";

export type RenderMode = "solid" | "wireframe" | "xray";
export type FractalLevel = 1 | 2 | 3;

interface Hero3DCanvasProps {
  renderMode: RenderMode;
  level: FractalLevel;
}

interface CubeInstance {
  x: number;
  y: number;
  z: number;
  size: number;
  isEdge: boolean;
}

// Silver ratio reciprocal: k = sqrt(2) - 1 (~0.41421356)
// Notice: k + k^2 + k = 2k + k^2 = 1 exactly!
const K = Math.SQRT2 - 1;
const K2 = K * K;

function generateJerusalemCubes(
  cx: number,
  cy: number,
  cz: number,
  size: number,
  depth: number,
  isEdge: boolean,
  out: CubeInstance[]
) {
  if (depth === 0) {
    out.push({ x: cx, y: cy, z: cz, size, isEdge });
    return;
  }

  // 8 corner cubes of scale k
  const cornerSize = size * K;
  const cornerOffset = (size - cornerSize) * 0.5;
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sy = -1; sy <= 1; sy += 2) {
      for (let sz = -1; sz <= 1; sz += 2) {
        generateJerusalemCubes(
          cx + sx * cornerOffset,
          cy + sy * cornerOffset,
          cz + sz * cornerOffset,
          cornerSize,
          depth - 1,
          false,
          out
        );
      }
    }
  }

  // 12 edge-midpoint cubes of scale k^2
  const edgeSize = size * K2;
  const edgeOffset = (size - edgeSize) * 0.5;

  // 4 edges parallel to X
  for (let sy = -1; sy <= 1; sy += 2) {
    for (let sz = -1; sz <= 1; sz += 2) {
      generateJerusalemCubes(
        cx,
        cy + sy * edgeOffset,
        cz + sz * edgeOffset,
        edgeSize,
        depth - 1,
        true,
        out
      );
    }
  }
  // 4 edges parallel to Y
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sz = -1; sz <= 1; sz += 2) {
      generateJerusalemCubes(
        cx + sx * edgeOffset,
        cy,
        cz + sz * edgeOffset,
        edgeSize,
        depth - 1,
        true,
        out
      );
    }
  }
  // 4 edges parallel to Z
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sy = -1; sy <= 1; sy += 2) {
      generateJerusalemCubes(
        cx + sx * edgeOffset,
        cy + sy * edgeOffset,
        cz,
        edgeSize,
        depth - 1,
        true,
        out
      );
    }
  }
}

const CUBE_SCALE = 2.65;

const Hero3DCanvas = ({ renderMode, level }: Hero3DCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [webglFailed, setWebglFailed] = useState(false);

  const modeRef = useRef<RenderMode>(renderMode);
  const levelRef = useRef<FractalLevel>(level);
  const isLightRef = useRef<boolean>(resolvedTheme === "light");
  const rebuildFractalRef = useRef<(() => void) | null>(null);
  const applyVisualsRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    modeRef.current = renderMode;
    applyVisualsRef.current?.();
  }, [renderMode]);

  useEffect(() => {
    isLightRef.current = resolvedTheme === "light";
    applyVisualsRef.current?.();
  }, [resolvedTheme]);

  useEffect(() => {
    levelRef.current = level;
    rebuildFractalRef.current?.();
  }, [level]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 450;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.45, 7.6);

    // 3-Point Studio Lighting + Inner Core Glow shining through the cross tunnels
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xff8c3a, 2.2);
    keyLight.position.set(5, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa855f7, 2.0);
    rimLight.position.set(-5, -3, 4);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.9);
    fillLight.position.set(0, -5, -4);
    scene.add(fillLight);

    const rig = new THREE.Group();
    scene.add(rig);

    // Warm inner core light & tiny glowing beacon inside the hollow cross center
    const corePointLight = new THREE.PointLight(0xff6b00, 12, 7.5, 1.4);
    corePointLight.position.set(0, 0, 0);
    rig.add(corePointLight);

    const coreBeaconGeo = new THREE.OctahedronGeometry(0.16, 0);
    const coreBeaconMat = new THREE.MeshBasicMaterial({
      color: 0xff7a1a,
      transparent: true,
      opacity: 0.9,
    });
    const coreBeacon = new THREE.Mesh(coreBeaconGeo, coreBeaconMat);
    rig.add(coreBeacon);

    // Outer subtle reference bounding wireframe box
    const outerBoxGeo = new THREE.BoxGeometry(CUBE_SCALE * 1.015, CUBE_SCALE * 1.015, CUBE_SCALE * 1.015);
    const outerBoxEdgesGeo = new THREE.EdgesGeometry(outerBoxGeo);
    const outerBoxMat = new THREE.LineBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.22,
    });
    const outerBoxFrame = new THREE.LineSegments(outerBoxEdgesGeo, outerBoxMat);
    rig.add(outerBoxFrame);

    // Shared unit cube geometry & material for the fractal InstancedMesh
    const unitBoxGeo = new THREE.BoxGeometry(0.985, 0.985, 0.985);
    const cubeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.52,
      roughness: 0.28,
    });

    // Edge highlight mesh (used for L1 & L2 for crisp architectural CAD lines)
    let fractalMesh: THREE.InstancedMesh | null = null;
    let edgeLines: THREE.LineSegments | null = null;
    let edgeLinesMat: THREE.LineBasicMaterial | null = null;
    let currentCubes: CubeInstance[] = [];

    // Subtle floating dust particles around the fractal
    const dustCount = 90;
    const dustPositions = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      const r = 2.4 + Math.random() * 3.0;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      dustPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      dustPositions[i * 3 + 1] = r * Math.cos(phi) * 0.85;
      dustPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xff8c33,
      size: 0.032,
      transparent: true,
      opacity: 0.45,
      sizeAttenuation: true,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // 3D studio floor grid
    const grid = new THREE.GridHelper(11, 16, 0xff7a1a, 0x3f3b56);
    grid.position.y = -2.25;
    const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material];
    gridMaterials.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.2;
    });
    scene.add(grid);

    const colorTmp = new THREE.Color();
    const dummy = new THREE.Object3D();

    const applyInstanceColors = () => {
      if (!fractalMesh) return;
      const isLight = isLightRef.current;
      const mode = modeRef.current;

      for (let i = 0; i < currentCubes.length; i++) {
        const c = currentCubes[i];
        const dist = Math.hypot(c.x, c.y, c.z) / (CUBE_SCALE * 0.87);

        if (mode === "wireframe") {
          colorTmp.setHex(c.isEdge ? 0xff7a1a : isLight ? 0x6d28d9 : 0xc084fc);
        } else if (mode === "xray") {
          colorTmp.setHex(c.isEdge ? 0xff7a1a : 0x8b5cf6);
        } else if (isLight) {
          // Satin pearl/ceramic corners with warm bronze-amber bridge cubes
          if (c.isEdge) {
            colorTmp.setHSL(0.075, 0.78, 0.56);
          } else {
            colorTmp.setHSL(0.72, 0.18, 0.84 - dist * 0.14);
          }
        } else {
          // Dark metallic slate/violet corners with warm copper-orange bridge cubes
          if (c.isEdge) {
            colorTmp.setHSL(0.07, 0.85, 0.52);
          } else {
            colorTmp.setHSL(0.71, 0.24, 0.22 + (1 - dist) * 0.14);
          }
        }
        fractalMesh.setColorAt(i, colorTmp);
      }
      if (fractalMesh.instanceColor) {
        fractalMesh.instanceColor.needsUpdate = true;
      }
    };

    const applyVisuals = () => {
      const mode = modeRef.current;
      const isLight = isLightRef.current;

      ambientLight.intensity = isLight ? 1.45 : 0.82;
      keyLight.intensity = isLight ? 1.85 : 2.3;
      rimLight.intensity = isLight ? 1.4 : 2.0;
      corePointLight.intensity = isLight ? 7 : 13;

      const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
      gridMats.forEach((m, idx) => {
        if ("color" in m) {
          (m as THREE.LineBasicMaterial).color.setHex(
            idx === 0 ? 0xff7a1a : isLight ? 0x9ca3af : 0x3f3b56
          );
        }
        m.opacity = isLight ? 0.24 : 0.2;
      });

      outerBoxMat.color.setHex(isLight ? 0x7c3aed : 0xa855f7);
      outerBoxMat.opacity = mode === "wireframe" ? 0.35 : 0.18;
      dustMat.color.setHex(isLight ? 0xea580c : 0xff8c33);

      if (mode === "solid") {
        cubeMat.wireframe = false;
        cubeMat.transparent = false;
        cubeMat.opacity = 1;
        cubeMat.depthWrite = true;
        cubeMat.metalness = isLight ? 0.25 : 0.62;
        cubeMat.roughness = isLight ? 0.32 : 0.26;
        if (edgeLinesMat) {
          edgeLinesMat.color.setHex(isLight ? 0x4c1d95 : 0xff8c33);
          edgeLinesMat.opacity = isLight ? 0.22 : 0.26;
        }
      } else if (mode === "wireframe") {
        cubeMat.wireframe = true;
        cubeMat.transparent = true;
        cubeMat.opacity = 0.88;
        cubeMat.depthWrite = true;
        cubeMat.metalness = 0.2;
        cubeMat.roughness = 0.4;
        if (edgeLinesMat) {
          edgeLinesMat.color.setHex(isLight ? 0x6d28d9 : 0xc084fc);
          edgeLinesMat.opacity = 0.55;
        }
      } else {
        // X-Ray holographic mode
        cubeMat.wireframe = false;
        cubeMat.transparent = true;
        cubeMat.opacity = isLight ? 0.24 : 0.2;
        cubeMat.depthWrite = false;
        cubeMat.metalness = 0.1;
        cubeMat.roughness = 0.15;
        if (edgeLinesMat) {
          edgeLinesMat.color.setHex(0xff7a1a);
          edgeLinesMat.opacity = 0.52;
        }
      }

      cubeMat.needsUpdate = true;
      applyInstanceColors();
    };

    const disposeFractalMeshes = () => {
      if (fractalMesh) {
        rig.remove(fractalMesh);
        fractalMesh.dispose();
        fractalMesh = null;
      }
      if (edgeLines) {
        rig.remove(edgeLines);
        edgeLines.geometry.dispose();
        edgeLines = null;
      }
      if (edgeLinesMat) {
        edgeLinesMat.dispose();
        edgeLinesMat = null;
      }
    };

    let popScale = 1;

    const rebuildFractal = () => {
      disposeFractalMeshes();

      const depth = levelRef.current;
      const cubes: CubeInstance[] = [];
      generateJerusalemCubes(0, 0, 0, CUBE_SCALE, depth, false, cubes);
      currentCubes = cubes;

      const mesh = new THREE.InstancedMesh(unitBoxGeo, cubeMat, cubes.length);
      for (let i = 0; i < cubes.length; i++) {
        const c = cubes[i];
        dummy.position.set(c.x, c.y, c.z);
        dummy.scale.set(c.size, c.size, c.size);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      rig.add(mesh);
      fractalMesh = mesh;

      // Crisp edge outline overlay for Level 1 (20 cubes) and Level 2 (400 cubes)
      if (depth <= 2) {
        const positions: number[] = [];
        const unitEdgeOffsets: [number, number, number, number, number, number][] = [
          // Bottom face
          [-0.5, -0.5, -0.5, 0.5, -0.5, -0.5],
          [0.5, -0.5, -0.5, 0.5, -0.5, 0.5],
          [0.5, -0.5, 0.5, -0.5, -0.5, 0.5],
          [-0.5, -0.5, 0.5, -0.5, -0.5, -0.5],
          // Top face
          [-0.5, 0.5, -0.5, 0.5, 0.5, -0.5],
          [0.5, 0.5, -0.5, 0.5, 0.5, 0.5],
          [0.5, 0.5, 0.5, -0.5, 0.5, 0.5],
          [-0.5, 0.5, 0.5, -0.5, 0.5, -0.5],
          // Vertical edges
          [-0.5, -0.5, -0.5, -0.5, 0.5, -0.5],
          [0.5, -0.5, -0.5, 0.5, 0.5, -0.5],
          [0.5, -0.5, 0.5, 0.5, 0.5, 0.5],
          [-0.5, -0.5, 0.5, -0.5, 0.5, 0.5],
        ];

        for (let i = 0; i < cubes.length; i++) {
          const c = cubes[i];
          const s = c.size * 0.99;
          for (let e = 0; e < unitEdgeOffsets.length; e++) {
            const [x1, y1, z1, x2, y2, z2] = unitEdgeOffsets[e];
            positions.push(
              c.x + x1 * s,
              c.y + y1 * s,
              c.z + z1 * s,
              c.x + x2 * s,
              c.y + y2 * s,
              c.z + z2 * s
            );
          }
        }

        const edgeGeo = new THREE.BufferGeometry();
        edgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        edgeLinesMat = new THREE.LineBasicMaterial({
          color: 0xff8c33,
          transparent: true,
          opacity: 0.25,
        });
        edgeLines = new THREE.LineSegments(edgeGeo, edgeLinesMat);
        rig.add(edgeLines);
      }

      popScale = 0.86;
      applyVisuals();
    };

    rebuildFractalRef.current = rebuildFractal;
    applyVisualsRef.current = applyVisuals;
    rebuildFractal();

    // Pointer drag orbit + hover parallax + double-click reset
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotX = 0.42;
    let targetRotY = 0.62;
    let currentRotX = 0.42;
    let currentRotY = 0.62;
    let velX = 0;
    let velY = 0;
    let pointerNormX = 0;
    let pointerNormY = 0;

    const canvasEl = renderer.domElement;
    canvasEl.style.touchAction = "pan-y";

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      canvasEl.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvasEl.getBoundingClientRect();
      pointerNormX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerNormY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

      if (!isDragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      prevX = e.clientX;
      prevY = e.clientY;

      velY = dx * 0.0085;
      velX = dy * 0.0085;
      targetRotY += velY;
      targetRotX = Math.max(-1.35, Math.min(1.35, targetRotX + velX));
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (canvasEl.hasPointerCapture(e.pointerId)) {
        canvasEl.releasePointerCapture(e.pointerId);
      }
    };

    const onDoubleClick = () => {
      targetRotX = 0.42;
      targetRotY = 0.62;
      velX = 0;
      velY = 0;
    };

    canvasEl.addEventListener("pointerdown", onPointerDown);
    canvasEl.addEventListener("pointermove", onPointerMove);
    canvasEl.addEventListener("pointerup", onPointerUp);
    canvasEl.addEventListener("pointercancel", onPointerUp);
    canvasEl.addEventListener("dblclick", onDoubleClick);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(1, Math.floor(entry.contentRect.width));
        const h = Math.max(1, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        velX *= 0.94;
        velY *= 0.94;
        targetRotY += 0.0036 + velY;
        targetRotX = Math.max(-1.35, Math.min(1.35, targetRotX + velX));
      }

      currentRotX += (targetRotX - currentRotX) * 0.085;
      currentRotY += (targetRotY - currentRotY) * 0.085;
      popScale += (1 - popScale) * 0.12;

      rig.rotation.x = currentRotX;
      rig.rotation.y = currentRotY;
      rig.scale.setScalar(popScale);
      rig.position.y = Math.sin(t * 1.05) * 0.09;

      coreBeacon.rotation.y = -t * 1.4;
      coreBeacon.rotation.x = t * 0.9;
      coreBeacon.scale.setScalar(1 + Math.sin(t * 2.5) * 0.12);

      dustPoints.rotation.y = t * 0.035;
      grid.rotation.y = currentRotY * 0.15;

      camera.position.x += (pointerNormX * 0.32 - camera.position.x) * 0.04;
      camera.position.y += (0.45 - pointerNormY * 0.22 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      canvasEl.removeEventListener("pointerdown", onPointerDown);
      canvasEl.removeEventListener("pointermove", onPointerMove);
      canvasEl.removeEventListener("pointerup", onPointerUp);
      canvasEl.removeEventListener("pointercancel", onPointerUp);
      canvasEl.removeEventListener("dblclick", onDoubleClick);
      rebuildFractalRef.current = null;
      applyVisualsRef.current = null;

      disposeFractalMeshes();
      unitBoxGeo.dispose();
      cubeMat.dispose();
      coreBeaconGeo.dispose();
      coreBeaconMat.dispose();
      outerBoxGeo.dispose();
      outerBoxEdgesGeo.dispose();
      outerBoxMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      renderer.dispose();
      if (canvasEl.parentElement === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="flex h-full w-full items-center justify-center rounded-2xl border border-border/60 bg-card/40 text-sm text-muted-foreground">
        Interactive 3D Jerusalem Cube Viewport
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing select-none"
      aria-label="Interactive 3D Jerusalem Cube fractal — drag to rotate"
    />
  );
};

export default Hero3DCanvas;
