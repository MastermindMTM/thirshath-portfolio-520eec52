import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";

export type RenderMode = "solid" | "wireframe" | "xray";
export type FractalLevel = 1 | 2 | 3;
export type GeometryId =
  | "jerusalem-cube"
  | "mobius-strip"
  | "klein-bottle"
  | "trefoil-knot"
  | "hyperboloid";

interface Hero3DCanvasProps {
  geometryId: GeometryId;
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

interface ActiveModel {
  group: THREE.Group;
  updateVisuals: (mode: RenderMode, isLight: boolean) => void;
  updateAnim?: (t: number) => void;
  dispose: () => void;
}

// Silver ratio reciprocal: k = sqrt(2) - 1 (~0.41421356); 2k + k^2 = 1
const K = Math.SQRT2 - 1;
const K2 = K * K;
const CUBE_SCALE = 2.6;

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

  const edgeSize = size * K2;
  const edgeOffset = (size - edgeSize) * 0.5;

  for (let sy = -1; sy <= 1; sy += 2) {
    for (let sz = -1; sz <= 1; sz += 2) {
      generateJerusalemCubes(cx, cy + sy * edgeOffset, cz + sz * edgeOffset, edgeSize, depth - 1, true, out);
    }
  }
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sz = -1; sz <= 1; sz += 2) {
      generateJerusalemCubes(cx + sx * edgeOffset, cy, cz + sz * edgeOffset, edgeSize, depth - 1, true, out);
    }
  }
  for (let sx = -1; sx <= 1; sx += 2) {
    for (let sy = -1; sy <= 1; sy += 2) {
      generateJerusalemCubes(cx + sx * edgeOffset, cy + sy * edgeOffset, cz, edgeSize, depth - 1, true, out);
    }
  }
}

function buildParametricSurface(
  uSegs: number,
  vSegs: number,
  fn: (u: number, v: number, target: THREE.Vector3) => void
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const pt = new THREE.Vector3();

  for (let i = 0; i <= uSegs; i++) {
    const u = i / uSegs;
    for (let j = 0; j <= vSegs; j++) {
      const v = j / vSegs;
      fn(u, v, pt);
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(u, v);
    }
  }

  const stride = vSegs + 1;
  for (let i = 0; i < uSegs; i++) {
    for (let j = 0; j < vSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createJerusalemCubeModel(depth: FractalLevel, isMobile: boolean): ActiveModel {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const coreLight = new THREE.PointLight(0xff6b00, 12, 7.5, 1.4);
  group.add(coreLight);

  const beaconGeo = new THREE.OctahedronGeometry(0.16, 0);
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.9 });
  const beacon = new THREE.Mesh(beaconGeo, beaconMat);
  group.add(beacon);
  disposables.push(beaconGeo, beaconMat);

  const outerBoxGeo = new THREE.BoxGeometry(CUBE_SCALE * 1.015, CUBE_SCALE * 1.015, CUBE_SCALE * 1.015);
  const outerBoxEdges = new THREE.EdgesGeometry(outerBoxGeo);
  const outerBoxMat = new THREE.LineBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.22 });
  group.add(new THREE.LineSegments(outerBoxEdges, outerBoxMat));
  disposables.push(outerBoxGeo, outerBoxEdges, outerBoxMat);

  const cubes: CubeInstance[] = [];
  generateJerusalemCubes(0, 0, 0, CUBE_SCALE, depth, false, cubes);

  const unitBoxGeo = new THREE.BoxGeometry(0.985, 0.985, 0.985);
  const cubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.52, roughness: 0.28 });
  const mesh = new THREE.InstancedMesh(unitBoxGeo, cubeMat, cubes.length);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < cubes.length; i++) {
    const c = cubes[i];
    dummy.position.set(c.x, c.y, c.z);
    dummy.scale.set(c.size, c.size, c.size);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
  }
  mesh.instanceMatrix.needsUpdate = true;
  group.add(mesh);
  disposables.push(unitBoxGeo, cubeMat, mesh);

  let edgeLinesMat: THREE.LineBasicMaterial | null = null;
  if (depth <= (isMobile ? 1 : 2)) {
    const positions: number[] = [];
    const unitEdgeOffsets: [number, number, number, number, number, number][] = [
      [-0.5, -0.5, -0.5, 0.5, -0.5, -0.5],
      [0.5, -0.5, -0.5, 0.5, -0.5, 0.5],
      [0.5, -0.5, 0.5, -0.5, -0.5, 0.5],
      [-0.5, -0.5, 0.5, -0.5, -0.5, -0.5],
      [-0.5, 0.5, -0.5, 0.5, 0.5, -0.5],
      [0.5, 0.5, -0.5, 0.5, 0.5, 0.5],
      [0.5, 0.5, 0.5, -0.5, 0.5, 0.5],
      [-0.5, 0.5, 0.5, -0.5, 0.5, -0.5],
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
        positions.push(c.x + x1 * s, c.y + y1 * s, c.z + z1 * s, c.x + x2 * s, c.y + y2 * s, c.z + z2 * s);
      }
    }
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    edgeLinesMat = new THREE.LineBasicMaterial({ color: 0xff8c33, transparent: true, opacity: 0.25 });
    group.add(new THREE.LineSegments(edgeGeo, edgeLinesMat));
    disposables.push(edgeGeo, edgeLinesMat);
  }

  const colorTmp = new THREE.Color();

  return {
    group,
    updateVisuals(mode, isLight) {
      coreLight.intensity = isLight ? 7 : 13;
      outerBoxMat.color.setHex(isLight ? 0x7c3aed : 0xa855f7);
      outerBoxMat.opacity = mode === "wireframe" ? 0.35 : 0.18;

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
        if (edgeLinesMat) {
          edgeLinesMat.color.setHex(isLight ? 0x6d28d9 : 0xc084fc);
          edgeLinesMat.opacity = 0.55;
        }
      } else {
        cubeMat.wireframe = false;
        cubeMat.transparent = true;
        cubeMat.opacity = isLight ? 0.24 : 0.2;
        cubeMat.depthWrite = false;
        if (edgeLinesMat) {
          edgeLinesMat.color.setHex(0xff7a1a);
          edgeLinesMat.opacity = 0.52;
        }
      }
      cubeMat.needsUpdate = true;

      for (let i = 0; i < cubes.length; i++) {
        const c = cubes[i];
        const dist = Math.hypot(c.x, c.y, c.z) / (CUBE_SCALE * 0.87);
        if (mode === "wireframe") {
          colorTmp.setHex(c.isEdge ? 0xff7a1a : isLight ? 0x6d28d9 : 0xc084fc);
        } else if (mode === "xray") {
          colorTmp.setHex(c.isEdge ? 0xff7a1a : 0x8b5cf6);
        } else if (isLight) {
          if (c.isEdge) colorTmp.setHSL(0.075, 0.78, 0.56);
          else colorTmp.setHSL(0.72, 0.18, 0.84 - dist * 0.14);
        } else {
          if (c.isEdge) colorTmp.setHSL(0.07, 0.85, 0.52);
          else colorTmp.setHSL(0.71, 0.24, 0.22 + (1 - dist) * 0.14);
        }
        mesh.setColorAt(i, colorTmp);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
    updateAnim(t) {
      beacon.rotation.y = -t * 1.4;
      beacon.rotation.x = t * 0.9;
      beacon.scale.setScalar(1 + Math.sin(t * 2.5) * 0.12);
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

function createMobiusStripModel(isMobile: boolean): ActiveModel {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const R = 1.6;
  const halfW = 0.56;
  const evalMobius = (u: number, v: number, target: THREE.Vector3) => {
    const cu = Math.cos(u);
    const su = Math.sin(u);
    const ch = Math.cos(u * 0.5);
    const sh = Math.sin(u * 0.5);
    target.set((R + v * ch) * cu, v * sh, (R + v * ch) * su);
  };

  const surfGeo = buildParametricSurface(isMobile ? 64 : 128, isMobile ? 12 : 22, (uNorm, vNorm, target) => {
    const u = uNorm * Math.PI * 2;
    const v = (vNorm * 2 - 1) * halfW;
    evalMobius(u, v, target);
  });

  const surfMat = new THREE.MeshStandardMaterial({
    color: 0x5b3fd6,
    metalness: 0.58,
    roughness: 0.24,
    side: THREE.DoubleSide,
  });
  const surfMesh = new THREE.Mesh(surfGeo, surfMat);
  group.add(surfMesh);
  disposables.push(surfGeo, surfMat);

  // Wireframe topology overlay
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xff8c33,
    wireframe: true,
    transparent: true,
    opacity: 0.18,
  });
  const wireMesh = new THREE.Mesh(surfGeo, wireMat);
  group.add(wireMesh);
  disposables.push(wireMat);

  // Single continuous boundary edge (u from 0 to 4*PI traces the ONE edge!)
  const edgePts: THREE.Vector3[] = [];
  const edgeSegs = isMobile ? 110 : 200;
  for (let i = 0; i <= edgeSegs; i++) {
    const p = new THREE.Vector3();
    evalMobius((i / edgeSegs) * Math.PI * 4, halfW, p);
    edgePts.push(p);
  }
  const edgeCurve = new THREE.CatmullRomCurve3(edgePts, true);
  const edgeTubeGeo = new THREE.TubeGeometry(edgeCurve, isMobile ? 110 : 220, 0.032, isMobile ? 6 : 10, true);
  const edgeTubeMat = new THREE.MeshStandardMaterial({
    color: 0xff7a1a,
    emissive: 0xff5500,
    emissiveIntensity: 0.7,
    metalness: 0.5,
    roughness: 0.2,
  });
  group.add(new THREE.Mesh(edgeTubeGeo, edgeTubeMat));
  disposables.push(edgeTubeGeo, edgeTubeMat);

  // Glowing traveler orb proving it's a single-sided surface (full 4*PI cycle)
  const orbGeo = new THREE.SphereGeometry(0.11, 20, 20);
  const orbMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const orb = new THREE.Mesh(orbGeo, orbMat);
  const orbLight = new THREE.PointLight(0xffb703, 7, 4, 1.5);
  orb.add(orbLight);
  group.add(orb);
  disposables.push(orbGeo, orbMat);

  const p0 = new THREE.Vector3();
  const pU = new THREE.Vector3();
  const pV = new THREE.Vector3();
  const normal = new THREE.Vector3();

  return {
    group,
    updateVisuals(mode, isLight) {
      if (mode === "solid") {
        surfMat.wireframe = false;
        surfMat.transparent = false;
        surfMat.opacity = 1;
        surfMat.depthWrite = true;
        surfMat.color.setHex(isLight ? 0x6d4aff : 0x3b2a6e);
        surfMat.emissive.setHex(isLight ? 0x3b1d8c : 0x1e1040);
        surfMat.emissiveIntensity = isLight ? 0.15 : 0.4;
        wireMat.opacity = isLight ? 0.16 : 0.2;
        wireMat.color.setHex(0xff8c33);
      } else if (mode === "wireframe") {
        surfMat.wireframe = true;
        surfMat.transparent = true;
        surfMat.opacity = 0.9;
        surfMat.depthWrite = true;
        surfMat.color.setHex(isLight ? 0x6d28d9 : 0xc084fc);
        surfMat.emissive.setHex(0x7c3aed);
        surfMat.emissiveIntensity = 0.4;
        wireMat.opacity = 0;
      } else {
        surfMat.wireframe = false;
        surfMat.transparent = true;
        surfMat.opacity = isLight ? 0.28 : 0.24;
        surfMat.depthWrite = false;
        surfMat.color.setHex(0x8b5cf6);
        surfMat.emissive.setHex(0xff6b00);
        surfMat.emissiveIntensity = 0.35;
        wireMat.opacity = 0.45;
        wireMat.color.setHex(0xff7a1a);
      }
      surfMat.needsUpdate = true;
    },
    updateAnim(t) {
      const u = (t * 0.85) % (Math.PI * 4);
      const v = 0.2;
      evalMobius(u, v, p0);
      evalMobius(u + 0.01, v, pU);
      evalMobius(u, v + 0.01, pV);
      normal.subVectors(pU, p0).cross(pV.sub(p0)).normalize();
      orb.position.copy(p0).addScaledVector(normal, 0.11);
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

function createKleinBottleModel(isMobile: boolean): ActiveModel {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  // Classic Klein Bottle immersion (u in [0, PI], v in [0, 2*PI])
  const geo = buildParametricSurface(isMobile ? 52 : 96, isMobile ? 28 : 48, (uNorm, vNorm, target) => {
    const u = uNorm * Math.PI;
    const v = vNorm * Math.PI * 2;
    const cu = Math.cos(u);
    const su = Math.sin(u);
    const cv = Math.cos(v);
    const sv = Math.sin(v);

    const x =
      (-2 / 15) *
      cu *
      (3 * cv - 30 * su + 90 * Math.pow(cu, 4) * su - 60 * Math.pow(cu, 6) * su + 5 * cu * cv * su);
    const y =
      (-1 / 15) *
      su *
      (3 * cv -
        3 * cu * cu * cv -
        48 * Math.pow(cu, 4) * cv +
        48 * Math.pow(cu, 6) * cv -
        60 * su +
        5 * cu * cv * su -
        5 * Math.pow(cu, 3) * cv * su -
        80 * Math.pow(cu, 5) * cv * su +
        80 * Math.pow(cu, 7) * cv * su);
    const z = (2 / 15) * (3 + 5 * cu * su) * sv;

    target.set(x, y, z);
  });

  geo.computeBoundingBox();
  if (geo.boundingBox) {
    const center = geo.boundingBox.getCenter(new THREE.Vector3());
    geo.translate(-center.x, -center.y, -center.z);
  }
  geo.scale(0.82, 0.82, 0.82);

  const mat = new THREE.MeshStandardMaterial({
    color: 0x6d4aff,
    metalness: 0.45,
    roughness: 0.16,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  group.add(mesh);
  disposables.push(geo, mat);

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xff8c33,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  group.add(new THREE.Mesh(geo, wireMat));
  disposables.push(wireMat);

  const innerGlow = new THREE.PointLight(0xff7a1a, 8, 6, 1.5);
  innerGlow.position.set(0, -0.35, 0);
  group.add(innerGlow);

  return {
    group,
    updateVisuals(mode, isLight) {
      if (mode === "solid") {
        mat.wireframe = false;
        mat.transparent = true;
        mat.opacity = isLight ? 0.82 : 0.76;
        mat.depthWrite = false;
        mat.color.setHex(isLight ? 0x7c5cff : 0x4c2ea6);
        mat.emissive.setHex(isLight ? 0x4c1d95 : 0x2a1459);
        mat.emissiveIntensity = isLight ? 0.16 : 0.42;
        wireMat.opacity = isLight ? 0.2 : 0.24;
        wireMat.color.setHex(0xff8c33);
      } else if (mode === "wireframe") {
        mat.wireframe = true;
        mat.transparent = true;
        mat.opacity = 0.88;
        mat.depthWrite = true;
        mat.color.setHex(isLight ? 0x6d28d9 : 0xc084fc);
        mat.emissive.setHex(0x7c3aed);
        mat.emissiveIntensity = 0.35;
        wireMat.opacity = 0;
      } else {
        mat.wireframe = false;
        mat.transparent = true;
        mat.opacity = 0.2;
        mat.depthWrite = false;
        mat.color.setHex(0x38bdf8);
        mat.emissive.setHex(0x8b5cf6);
        mat.emissiveIntensity = 0.5;
        wireMat.opacity = 0.45;
        wireMat.color.setHex(0xff7a1a);
      }
      mat.needsUpdate = true;
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

function createTrefoilKnotModel(isMobile: boolean): ActiveModel {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const R = 1.18;
  const geo = new THREE.TorusKnotGeometry(R, 0.3, isMobile ? 110 : 220, isMobile ? 18 : 32, 2, 3);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x3b2a6e,
    metalness: 0.72,
    roughness: 0.2,
  });
  group.add(new THREE.Mesh(geo, mat));
  disposables.push(geo, mat);

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0xff8c33,
    wireframe: true,
    transparent: true,
    opacity: 0.14,
  });
  group.add(new THREE.Mesh(geo, wireMat));
  disposables.push(wireMat);

  // Two glowing energy beads racing along the exact (2,3) trefoil curve
  const beadGeo = new THREE.SphereGeometry(0.11, 18, 18);
  const bead1Mat = new THREE.MeshBasicMaterial({ color: 0xff8c2b });
  const bead2Mat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const bead1 = new THREE.Mesh(beadGeo, bead1Mat);
  const bead2 = new THREE.Mesh(beadGeo, bead2Mat);
  bead1.add(new THREE.PointLight(0xff7a1a, 7, 4, 1.5));
  bead2.add(new THREE.PointLight(0x38bdf8, 6, 4, 1.5));
  group.add(bead1, bead2);
  disposables.push(beadGeo, bead1Mat, bead2Mat);

  const evalTrefoil = (u: number, out: THREE.Vector3) => {
    const p = 2;
    const q = 3;
    const pu = p * u;
    const qu = q * u;
    const cs = Math.cos(qu);
    out.set(
      R * (2 + cs) * 0.5 * Math.cos(pu),
      R * (2 + cs) * 0.5 * Math.sin(pu),
      R * Math.sin(qu) * 0.5
    );
  };

  return {
    group,
    updateVisuals(mode, isLight) {
      if (mode === "solid") {
        mat.wireframe = false;
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
        mat.color.setHex(isLight ? 0x6d4aff : 0x32245c);
        mat.emissive.setHex(isLight ? 0x4c1d95 : 0x1e0e3d);
        mat.emissiveIntensity = isLight ? 0.14 : 0.4;
        wireMat.opacity = isLight ? 0.12 : 0.16;
      } else if (mode === "wireframe") {
        mat.wireframe = true;
        mat.transparent = true;
        mat.opacity = 0.88;
        mat.depthWrite = true;
        mat.color.setHex(isLight ? 0x6d28d9 : 0xc084fc);
        mat.emissive.setHex(0x7c3aed);
        mat.emissiveIntensity = 0.35;
        wireMat.opacity = 0;
      } else {
        mat.wireframe = false;
        mat.transparent = true;
        mat.opacity = 0.24;
        mat.depthWrite = false;
        mat.color.setHex(0x8b5cf6);
        mat.emissive.setHex(0xff6b00);
        mat.emissiveIntensity = 0.4;
        wireMat.opacity = 0.42;
      }
      mat.needsUpdate = true;
    },
    updateAnim(t) {
      evalTrefoil(t * 0.48, bead1.position);
      evalTrefoil(t * 0.48 + Math.PI, bead2.position);
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

function createHyperboloidModel(isMobile: boolean): ActiveModel {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const R = 1.4;
  const H = 1.45;
  const twist = 2.08; // ~119 deg straight-line skew creating a curved waist
  const count = isMobile ? 16 : 24;

  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  // Measure rod length once
  pA.set(R, -H, 0);
  pB.set(R * Math.cos(twist), H, R * Math.sin(twist));
  const rodLen = pA.distanceTo(pB);

  const rodGeo = new THREE.CylinderGeometry(0.022, 0.022, rodLen, 8);
  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xff7a1a,
    emissive: 0xff5500,
    emissiveIntensity: 0.4,
    metalness: 0.65,
    roughness: 0.25,
  });
  const violetMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x7c3aed,
    emissiveIntensity: 0.4,
    metalness: 0.65,
    roughness: 0.25,
  });

  const dummy = new THREE.Object3D();
  const q = new THREE.Quaternion();

  const cwMesh = new THREE.InstancedMesh(rodGeo, orangeMat, count);
  const ccwMesh = new THREE.InstancedMesh(rodGeo, violetMat, count);

  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    // Clockwise family of straight lines
    pA.set(R * Math.cos(a), -H, R * Math.sin(a));
    pB.set(R * Math.cos(a + twist), H, R * Math.sin(a + twist));
    dummy.position.addVectors(pA, pB).multiplyScalar(0.5);
    dir.subVectors(pB, pA).normalize();
    q.setFromUnitVectors(up, dir);
    dummy.quaternion.copy(q);
    dummy.updateMatrix();
    cwMesh.setMatrixAt(i, dummy.matrix);

    // Counter-clockwise family of straight lines
    pB.set(R * Math.cos(a - twist), H, R * Math.sin(a - twist));
    dummy.position.addVectors(pA, pB).multiplyScalar(0.5);
    dir.subVectors(pB, pA).normalize();
    q.setFromUnitVectors(up, dir);
    dummy.quaternion.copy(q);
    dummy.updateMatrix();
    ccwMesh.setMatrixAt(i, dummy.matrix);
  }
  cwMesh.instanceMatrix.needsUpdate = true;
  ccwMesh.instanceMatrix.needsUpdate = true;
  group.add(cwMesh, ccwMesh);
  disposables.push(rodGeo, orangeMat, violetMat, cwMesh, ccwMesh);

  // Top & Bottom precision rings
  const ringGeo = new THREE.TorusGeometry(R, 0.04, 14, 72);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.75,
    roughness: 0.2,
  });
  const topRing = new THREE.Mesh(ringGeo, ringMat);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = H;
  const botRing = new THREE.Mesh(ringGeo, ringMat);
  botRing.rotation.x = Math.PI / 2;
  botRing.position.y = -H;
  group.add(topRing, botRing);
  disposables.push(ringGeo, ringMat);

  // Translucent curved hyperboloid shell inside the straight rods
  const waistR = R * Math.cos(twist * 0.5);
  const shellGeo = buildParametricSurface(64, 24, (uNorm, vNorm, target) => {
    const a = uNorm * Math.PI * 2;
    const s = vNorm * 2 - 1; // -1 to 1
    const y = s * H;
    const rad = Math.sqrt(waistR * waistR + (R * R - waistR * waistR) * s * s);
    target.set(rad * Math.cos(a), y, rad * Math.sin(a));
  });
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x6d4aff,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    side: THREE.DoubleSide,
    metalness: 0.3,
    roughness: 0.25,
  });
  group.add(new THREE.Mesh(shellGeo, shellMat));
  disposables.push(shellGeo, shellMat);

  return {
    group,
    updateVisuals(mode, isLight) {
      ringMat.color.setHex(isLight ? 0x334155 : 0xe2e8f0);
      if (mode === "solid") {
        orangeMat.wireframe = false;
        violetMat.wireframe = false;
        orangeMat.transparent = false;
        violetMat.transparent = false;
        orangeMat.opacity = 1;
        violetMat.opacity = 1;
        shellMat.wireframe = false;
        shellMat.opacity = isLight ? 0.22 : 0.18;
      } else if (mode === "wireframe") {
        orangeMat.wireframe = true;
        violetMat.wireframe = true;
        shellMat.wireframe = true;
        shellMat.opacity = 0.45;
      } else {
        orangeMat.wireframe = false;
        violetMat.wireframe = false;
        orangeMat.transparent = true;
        violetMat.transparent = true;
        orangeMat.opacity = 0.55;
        violetMat.opacity = 0.55;
        shellMat.wireframe = false;
        shellMat.opacity = 0.34;
      }
      orangeMat.needsUpdate = true;
      violetMat.needsUpdate = true;
      shellMat.needsUpdate = true;
    },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}

const Hero3DCanvas = ({ geometryId, renderMode, level }: Hero3DCanvasProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { resolvedTheme } = useTheme();
  const [webglFailed, setWebglFailed] = useState(false);

  const geometryRef = useRef<GeometryId>(geometryId);
  const modeRef = useRef<RenderMode>(renderMode);
  const levelRef = useRef<FractalLevel>(level);
  const isLightRef = useRef<boolean>(resolvedTheme === "light");
  const rebuildModelRef = useRef<(() => void) | null>(null);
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
    geometryRef.current = geometryId;
    levelRef.current = level;
    rebuildModelRef.current?.();
  }, [geometryId, level]);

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

    const isMobile = window.innerWidth < 768;
    const width = container.clientWidth || 500;
    const height = container.clientHeight || 450;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.25 : 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.45, 7.6);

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

    // Floating dust field (lighter on mobile)
    const dustCount = isMobile ? 32 : 90;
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

    let activeModel: ActiveModel | null = null;
    let popScale = 1;

    const applyVisuals = () => {
      const isLight = isLightRef.current;
      ambientLight.intensity = isLight ? 1.45 : 0.85;
      keyLight.intensity = isLight ? 1.9 : 2.3;
      rimLight.intensity = isLight ? 1.45 : 2.05;

      const gridMats = Array.isArray(grid.material) ? grid.material : [grid.material];
      gridMats.forEach((m, idx) => {
        if ("color" in m) {
          (m as THREE.LineBasicMaterial).color.setHex(
            idx === 0 ? 0xff7a1a : isLight ? 0x9ca3af : 0x3f3b56
          );
        }
        m.opacity = isLight ? 0.24 : 0.2;
      });
      dustMat.color.setHex(isLight ? 0xea580c : 0xff8c33);

      activeModel?.updateVisuals(modeRef.current, isLight);
    };

    const rebuildModel = () => {
      if (activeModel) {
        rig.remove(activeModel.group);
        activeModel.dispose();
        activeModel = null;
      }

      const id = geometryRef.current;
      if (id === "jerusalem-cube") {
        activeModel = createJerusalemCubeModel(levelRef.current, isMobile);
      } else if (id === "mobius-strip") {
        activeModel = createMobiusStripModel(isMobile);
      } else if (id === "klein-bottle") {
        activeModel = createKleinBottleModel(isMobile);
      } else if (id === "trefoil-knot") {
        activeModel = createTrefoilKnotModel(isMobile);
      } else {
        activeModel = createHyperboloidModel(isMobile);
      }

      rig.add(activeModel.group);
      popScale = 0.82;
      applyVisuals();
    };

    rebuildModelRef.current = rebuildModel;
    applyVisualsRef.current = applyVisuals;
    rebuildModel();

    // Pointer orbit + hover parallax + double-click reset
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let targetRotX = 0.36;
    let targetRotY = 0.55;
    let currentRotX = 0.36;
    let currentRotY = 0.55;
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
      targetRotX = 0.36;
      targetRotY = 0.55;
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
    let isInView = true;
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
        velX *= 0.94;
        velY *= 0.94;
        targetRotY += 0.0042 + velY;
        targetRotX = Math.max(-1.35, Math.min(1.35, targetRotX + velX));
      }

      currentRotX += (targetRotX - currentRotX) * 0.085;
      currentRotY += (targetRotY - currentRotY) * 0.085;
      popScale += (1 - popScale) * 0.12;

      rig.rotation.x = currentRotX;
      rig.rotation.y = currentRotY;
      rig.scale.setScalar(popScale);
      rig.position.y = Math.sin(t * 1.05) * 0.08;

      activeModel?.updateAnim?.(t);

      dustPoints.rotation.y = t * 0.035;
      grid.rotation.y = currentRotY * 0.15;

      if (!isMobile) {
        camera.position.x += (pointerNormX * 0.32 - camera.position.x) * 0.04;
        camera.position.y += (0.45 - pointerNormY * 0.22 - camera.position.y) * 0.04;
      }
      camera.lookAt(0, 0, 0);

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

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { threshold: 0.02 }
    );
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    syncLoop();

    return () => {
      if (animId) cancelAnimationFrame(animId);
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver.disconnect();
      canvasEl.removeEventListener("pointerdown", onPointerDown);
      canvasEl.removeEventListener("pointermove", onPointerMove);
      canvasEl.removeEventListener("pointerup", onPointerUp);
      canvasEl.removeEventListener("pointercancel", onPointerUp);
      canvasEl.removeEventListener("dblclick", onDoubleClick);
      rebuildModelRef.current = null;
      applyVisualsRef.current = null;

      if (activeModel) {
        rig.remove(activeModel.group);
        activeModel.dispose();
      }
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
        Interactive 3D Geometry Viewport
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full cursor-grab active:cursor-grabbing select-none"
      aria-label="Interactive 3D mathematical geometry viewport — drag to rotate"
    />
  );
};

export default Hero3DCanvas;
