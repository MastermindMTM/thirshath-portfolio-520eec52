import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { useTheme } from "next-themes";

export type CharacterViewMode = "shaded" | "wireframe" | "rig";
export type CharacterCameraPreset = "full" | "portrait";
export type CharacterPose = "relaxed" | "wave";

interface Character3DCanvasProps {
  viewMode: CharacterViewMode;
  cameraPreset: CharacterCameraPreset;
  pose: CharacterPose;
}

const Character3DCanvas = ({
  viewMode,
  cameraPreset,
  pose,
}: Character3DCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const viewModeRef = useRef<CharacterViewMode>(viewMode);
  const cameraPresetRef = useRef<CharacterCameraPreset>(cameraPreset);
  const poseRef = useRef<CharacterPose>(pose);
  const isLightRef = useRef<boolean>(resolvedTheme === "light");
  const applyVisualsRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    viewModeRef.current = viewMode;
    applyVisualsRef.current?.();
  }, [viewMode]);

  useEffect(() => {
    cameraPresetRef.current = cameraPreset;
  }, [cameraPreset]);

  useEffect(() => {
    poseRef.current = pose;
  }, [pose]);

  useEffect(() => {
    isLightRef.current = resolvedTheme === "light";
    applyVisualsRef.current?.();
  }, [resolvedTheme]);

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
      setErrorMsg("WebGL is unavailable in this browser.");
      setLoading(false);
      return;
    }

    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || 420;
    const height = container.clientHeight || 520;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    // Skip expensive shadow depth pass on mobile GPUs
    renderer.shadowMap.enabled = !isMobile;
    if (!isMobile) {
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(0, 1.06, 3.85);

    // Flattering 3-point portrait + strong studio rim lighting to separate dark suit
    const hemiLight = new THREE.HemisphereLight(0xf8faff, 0x322b44, 1.25);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.2);
    keyLight.position.set(2.4, 3.2, 3.0);
    if (!isMobile) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimOrange = new THREE.DirectionalLight(0xff8429, 2.6);
    rimOrange.position.set(-2.6, 2.1, -2.0);
    scene.add(rimOrange);

    const rimViolet = new THREE.DirectionalLight(0xb56bff, 2.4);
    rimViolet.position.set(2.5, 1.5, -2.2);
    scene.add(rimViolet);

    const frontFill = new THREE.DirectionalLight(0xeef2ff, 0.9);
    frontFill.position.set(-1.5, 1.6, 2.8);
    scene.add(frontFill);

    // Turntable group (rotates on drag)
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    // Sleek glowing studio pedestal
    const pedestalGeo = new THREE.CylinderGeometry(0.68, 0.76, 0.08, 48);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x1b1929,
      metalness: 0.6,
      roughness: 0.3,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.04;
    pedestal.receiveShadow = true;
    stageGroup.add(pedestal);

    const ringOuterGeo = new THREE.RingGeometry(0.7, 0.735, 64);
    const ringOuterMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });
    const ringOuter = new THREE.Mesh(ringOuterGeo, ringOuterMat);
    ringOuter.rotation.x = -Math.PI / 2;
    ringOuter.position.y = 0.003;
    stageGroup.add(ringOuter);

    const ringInnerGeo = new THREE.RingGeometry(0.54, 0.56, 64);
    const ringInnerMat = new THREE.MeshBasicMaterial({
      color: 0xff7a1a,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    });
    const ringInner = new THREE.Mesh(ringInnerGeo, ringInnerMat);
    ringInner.rotation.x = -Math.PI / 2;
    ringInner.position.y = 0.004;
    stageGroup.add(ringInner);

    // Loaded character references
    let avatarRoot: THREE.Object3D | null = null;
    let skeletonHelper: THREE.SkeletonHelper | null = null;
    const characterMaterials: THREE.MeshStandardMaterial[] = [];
    const bones: Record<string, THREE.Bone> = {};
    const restQuats: Record<string, THREE.Quaternion> = {};

    const applyVisuals = () => {
      const mode = viewModeRef.current;
      const isLight = isLightRef.current;

      hemiLight.intensity = isLight ? 1.5 : 1.25;
      keyLight.intensity = isLight ? 1.9 : 2.25;
      rimOrange.intensity = isLight ? 1.3 : 2.7;
      rimViolet.intensity = isLight ? 1.2 : 2.4;

      pedestalMat.color.setHex(isLight ? 0xe5e7f0 : 0x1b1929);
      pedestalMat.metalness = isLight ? 0.25 : 0.6;
      pedestalMat.roughness = isLight ? 0.45 : 0.3;

      characterMaterials.forEach((mat) => {
        if (mode === "wireframe") {
          mat.wireframe = true;
          mat.transparent = false;
          mat.opacity = 1;
          mat.depthWrite = true;
        } else if (mode === "rig") {
          mat.wireframe = false;
          mat.transparent = true;
          mat.opacity = 0.28;
          mat.depthWrite = false;
        } else {
          mat.wireframe = false;
          mat.transparent = false;
          mat.opacity = 1;
          mat.depthWrite = true;
        }
        mat.needsUpdate = true;
      });

      if (skeletonHelper) {
        skeletonHelper.visible = mode === "rig";
      }
    };

    applyVisualsRef.current = applyVisuals;
    applyVisuals();

    // Lazy-load GLB avatar only when user scrolls near the About section
    const loader = new GLTFLoader();
    let disposed = false;
    let modelLoadStarted = false;

    const startModelLoad = () => {
      if (modelLoadStarted || disposed) return;
      modelLoadStarted = true;
      loader.load(
        "/models/character.glb",
        (gltf) => {
          if (disposed) return;

          const root = gltf.scene;
          avatarRoot = root;

          root.traverse((obj) => {
            if ((obj as THREE.Mesh).isMesh) {
              const mesh = obj as THREE.Mesh;
              mesh.castShadow = !isMobile;
              mesh.receiveShadow = !isMobile;
              mesh.frustumCulled = false;

              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              mats.forEach((m) => {
                if (m instanceof THREE.MeshStandardMaterial) {
                  characterMaterials.push(m);
                }
              });
            }

            if ((obj as THREE.Bone).isBone) {
              const bone = obj as THREE.Bone;
              bones[bone.name] = bone;
              restQuats[bone.name] = bone.quaternion.clone();
            }
          });

          // Ground character cleanly onto pedestal top (y = 0)
          const box = new THREE.Box3().setFromObject(root);
          const center = box.getCenter(new THREE.Vector3());
          root.position.x -= center.x;
          root.position.z -= center.z;
          root.position.y -= box.min.y;

          stageGroup.add(root);

          // Build SkeletonHelper for "Rig" view mode
          const helper = new THREE.SkeletonHelper(root);
          helper.visible = viewModeRef.current === "rig";
          const helperMat = helper.material as THREE.LineBasicMaterial;
          helperMat.color.setHex(0x38bdf8);
          helperMat.depthTest = false;
          helperMat.transparent = true;
          helperMat.opacity = 0.95;
          helper.renderOrder = 10;
          scene.add(helper);
          skeletonHelper = helper;

          applyVisuals();
          setLoading(false);
        },
        (progress) => {
          if (progress.total > 0) {
            setLoadProgress(Math.round((progress.loaded / progress.total) * 100));
          }
        },
        () => {
          if (disposed) return;
          setErrorMsg("Unable to load 3D character model.");
          setLoading(false);
        }
      );
    };

    // Helper: smoothly blend a bone toward restQuat * Euler(dx, dy, dz)
    const tmpEuler = new THREE.Euler();
    const tmpDeltaQ = new THREE.Quaternion();
    const tmpTargetQ = new THREE.Quaternion();

    const slerpBone = (name: string, rx: number, ry: number, rz: number, alpha: number) => {
      const bone = bones[name];
      const rest = restQuats[name];
      if (!bone || !rest) return;
      tmpEuler.set(rx, ry, rz, "XYZ");
      tmpDeltaQ.setFromEuler(tmpEuler);
      tmpTargetQ.copy(rest).multiply(tmpDeltaQ);
      bone.quaternion.slerp(tmpTargetQ, alpha);
    };

    // Drag-to-orbit + global cursor look-at
    let isDragging = false;
    let prevX = 0;
    let targetYaw = 0.12;
    let currentYaw = 0.12;
    let velYaw = 0;
    let cursorX = 0;
    let cursorY = 0;

    const canvasEl = renderer.domElement;
    canvasEl.style.touchAction = "pan-y";

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevX = e.clientX;
      canvasEl.setPointerCapture(e.pointerId);
    };

    const onPointerMoveCanvas = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - prevX;
      prevX = e.clientX;
      velYaw = dx * 0.011;
      targetYaw += velYaw;
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      if (canvasEl.hasPointerCapture(e.pointerId)) {
        canvasEl.releasePointerCapture(e.pointerId);
      }
    };

    const onDoubleClick = () => {
      targetYaw = 0.12;
      velYaw = 0;
    };

    const onWindowMouseMove = (e: MouseEvent) => {
      const rect = canvasEl.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.3;
      cursorX = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(rect.width, 320)));
      cursorY = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(rect.height, 320)));
    };

    canvasEl.addEventListener("pointerdown", onPointerDown);
    canvasEl.addEventListener("pointermove", onPointerMoveCanvas);
    canvasEl.addEventListener("pointerup", onPointerUp);
    canvasEl.addEventListener("pointercancel", onPointerUp);
    canvasEl.addEventListener("dblclick", onDoubleClick);
    if (!isMobile) {
      window.addEventListener("mousemove", onWindowMouseMove, { passive: true });
    }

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

    // Smooth camera preset interpolation
    const camTarget = new THREE.Vector3(0, 1.0, 0);
    const desiredCamPos = new THREE.Vector3(0, 1.06, 3.85);
    const desiredLookAt = new THREE.Vector3(0, 1.0, 0);

    let animId = 0;
    let isInView = false;
    let isTabVisible = !document.hidden;
    const clock = new THREE.Clock();

    const animate = () => {
      if (!isInView || !isTabVisible) {
        animId = 0;
        return;
      }
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      if (!isDragging) {
        velYaw *= 0.92;
        targetYaw += velYaw;
      }
      currentYaw += (targetYaw - currentYaw) * 0.1;
      stageGroup.rotation.y = currentYaw;

      // Subtle pedestal pulse
      ringOuterMat.opacity = 0.62 + Math.sin(t * 2.0) * 0.15;
      ringInnerMat.opacity = 0.48 + Math.cos(t * 2.4) * 0.14;

      // Procedural 52-bone animation (natural stance, breathing, cursor look-at, wave)
      if (avatarRoot) {
        const breath = Math.sin(t * 1.9);
        const sway = Math.sin(t * 0.95);
        const isWaving = poseRef.current === "wave";
        const blend = 0.12;

        // Subtle torso breathing & weight shift
        slerpBone("Spine", breath * 0.012, sway * 0.015, sway * 0.01, blend);
        slerpBone("Spine1", breath * 0.016, 0, 0, blend);
        slerpBone("Spine2", breath * 0.014, sway * 0.012, 0, blend);

        // Cursor-tracking Neck & Head (only when mostly facing front)
        const facingFront = Math.cos(currentYaw) > 0.25 ? 1 : 0.2;
        const lookYaw = cursorX * 0.36 * facingFront;
        const lookPitch = cursorY * 0.18 * facingFront;
        const friendlyTilt = isWaving ? -0.07 : 0;
        slerpBone("Neck", lookPitch * 0.45, lookYaw * 0.45, friendlyTilt * 0.4, 0.09);
        slerpBone(
          "Head",
          lookPitch * 0.55 + breath * 0.01,
          lookYaw * 0.55,
          -lookYaw * 0.12 + friendlyTilt,
          0.09
        );

        // Left arm: relaxed naturally down at side with palms gently inward
        slerpBone("LeftShoulder", 0.06, 0, 0, blend);
        slerpBone("LeftArm", 1.32 + breath * 0.015, 0.12, 0.14, blend);
        slerpBone("LeftForeArm", 0.04, 0.16, 0.24, blend);
        slerpBone("LeftHand", 0.18, 0.08, 0.05, blend);

        // Right arm: either relaxed stance OR verified natural open-palm wave!
        // Forward kinematics verified: RightArm ry=+1.48 rotates palm (+Z) forward to face viewer,
        // and RightForeArm rz=-1.55 bends elbow UP beside the head with fingers waving side-to-side.
        if (isWaving) {
          const waveOsc = Math.sin(t * 7.5);
          slerpBone("RightShoulder", -0.08, 0, -0.08, 0.14);
          slerpBone("RightArm", 0.55, 1.48, -0.3, 0.14);
          slerpBone("RightForeArm", 0, 0, -1.55 + waveOsc * 0.28, 0.18);
          slerpBone("RightHand", 0, 0, waveOsc * 0.22, 0.18);
        } else {
          slerpBone("RightShoulder", 0.06, 0, 0, blend);
          slerpBone("RightArm", 1.32 + breath * 0.015, -0.12, -0.14, blend);
          slerpBone("RightForeArm", 0.04, -0.16, -0.24, blend);
          slerpBone("RightHand", 0.18, -0.08, -0.05, blend);
        }

        // Open fingers when waving, gently relaxed curl when idle
        const curl = 0.22;
        ["Index1", "Middle1", "Ring1", "Pinky1"].forEach((f) => {
          slerpBone(`LeftHand${f}`, curl, 0, 0, 0.1);
          slerpBone(`RightHand${f}`, isWaving ? 0.02 : curl, 0, 0, 0.12);
        });
      }

      // Smooth camera framing transition (Full Body vs Portrait)
      if (cameraPresetRef.current === "portrait") {
        desiredCamPos.set(0, 1.56, 1.48);
        desiredLookAt.set(0, 1.5, 0);
      } else {
        desiredCamPos.set(0, 1.06, 3.85);
        desiredLookAt.set(0, 1.0, 0);
      }

      camera.position.lerp(desiredCamPos, 0.08);
      camTarget.lerp(desiredLookAt, 0.08);
      camera.lookAt(camTarget);

      renderer.render(scene, camera);
    };

    const syncLoop = () => {
      if (isInView && isTabVisible && animId === 0) {
        animId = requestAnimationFrame(animate);
      } else if ((!isInView || !isTabVisible) && animId !== 0) {
        cancelAnimationFrame(animId);
        animId = 0;
      }
    };

    // Start loading GLB when within 320px of viewport; only render when actually visible
    const loadObserver = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          startModelLoad();
          loadObserver.disconnect();
        }
      },
      { rootMargin: "320px" }
    );
    loadObserver.observe(container);

    const viewObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? false;
        if (isInView) startModelLoad();
        syncLoop();
      },
      { threshold: 0.02 }
    );
    viewObserver.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      if (animId) cancelAnimationFrame(animId);
      loadObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver.disconnect();
      canvasEl.removeEventListener("pointerdown", onPointerDown);
      canvasEl.removeEventListener("pointermove", onPointerMoveCanvas);
      canvasEl.removeEventListener("pointerup", onPointerUp);
      canvasEl.removeEventListener("pointercancel", onPointerUp);
      canvasEl.removeEventListener("dblclick", onDoubleClick);
      window.removeEventListener("mousemove", onWindowMouseMove);
      applyVisualsRef.current = null;

      if (skeletonHelper) {
        scene.remove(skeletonHelper);
        skeletonHelper.geometry.dispose();
        (skeletonHelper.material as THREE.Material).dispose();
      }
      if (avatarRoot) {
        avatarRoot.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.geometry.dispose();
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => m.dispose());
          }
        });
      }
      pedestalGeo.dispose();
      pedestalMat.dispose();
      ringOuterGeo.dispose();
      ringOuterMat.dispose();
      ringInnerGeo.dispose();
      ringInnerMat.dispose();
      renderer.dispose();
      if (canvasEl.parentElement === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div
        ref={containerRef}
        className="h-full w-full cursor-grab active:cursor-grabbing select-none"
        aria-label="Interactive 3D character avatar — drag to rotate 360 degrees"
      />
      {loading && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card/50 backdrop-blur-sm">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="font-mono text-xs text-muted-foreground">
            Loading 3D Character{loadProgress > 0 ? ` · ${loadProgress}%` : "..."}
          </span>
        </div>
      )}
      {errorMsg && (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-muted-foreground">
          {errorMsg}
        </div>
      )}
    </div>
  );
};

export default Character3DCanvas;
