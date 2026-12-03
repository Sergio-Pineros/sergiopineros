"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { getBrandState, subscribeBrand } from "@/lib/method/brandStore";
import { writeHeroLab } from "@/lib/method/tokens";
import { bgFrag, bgVert, linksFrag, linksVert, pointsFrag, pointsVert } from "./shaders";

type SceneProps = {
  motion: boolean;
  reduced: boolean;
  flow: number;
  glow: number;
  active: boolean;
  onReadout: (text: string) => void;
  onLost: () => void;
};

type FieldData = {
  positions: Float32Array;
  seeds: Float32Array;
  count: number;
  linkPositions: Float32Array;
  linkSeeds: Float32Array;
  linkVerts: number;
};

function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

function noise2(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const h = (i: number, j: number) => hash(i * 374761393 + j * 668265263);
  const a = h(ix, iy);
  const b = h(ix + 1, iy);
  const c = h(ix, iy + 1);
  const d = h(ix + 1, iy + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function buildField(aspect: number, mobile: boolean): FieldData {
  const count = mobile ? 1400 : 2600;
  const height = 3.05;
  const width = height * Math.max(aspect, 0.62);
  const cols = Math.ceil(Math.sqrt(count * (width / height)));
  const rows = Math.ceil(count / cols);
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  let n = 0;
  for (let row = 0; row < rows && n < count; row++) {
    for (let col = 0; col < cols && n < count; col++) {
      const jx = hash(n * 1.7 + 2.2);
      const jy = hash(n * 2.3 + 8.1);
      let x = ((col + jx) / cols - 0.5) * width;
      let y = ((row + jy) / rows - 0.5) * height;
      const clump = noise2(x * 1.35 + 4, y * 1.35 + 1.2);
      x += (clump - 0.5) * 0.28;
      y += (noise2(y * 1.2 + 2.0, x * 1.05) - 0.5) * 0.2;
      positions[n * 3] = x;
      positions[n * 3 + 1] = y;
      positions[n * 3 + 2] = (hash(n * 3.1 + 0.2) - 0.5) * 0.05;
      seeds[n] = hash(n * 9.3 + 0.4);
      n++;
    }
  }

  const cell = 0.24;
  const grid = new Map<number, number[]>();
  const keyOf = (x: number, y: number) => Math.floor(x / cell) * 73856093 + Math.floor(y / cell) * 19349663;
  for (let i = 0; i < count; i++) {
    const key = keyOf(positions[i * 3], positions[i * 3 + 1]);
    const bucket = grid.get(key);
    if (bucket) bucket.push(i);
    else grid.set(key, [i]);
  }

  const degree = new Uint8Array(count);
  const seen = new Set<number>();
  const pairs: number[] = [];
  const maxDist2 = 0.46 * 0.46;

  for (let i = 0; i < count; i++) {
    if (degree[i] >= 2) continue;
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    const gx = Math.floor(x / cell);
    const gy = Math.floor(y / cell);
    const nearest: { j: number; d: number }[] = [];
    for (let radius = 0; radius <= 3 && nearest.length < 8; radius++) {
      for (let oy = -radius; oy <= radius; oy++) {
        for (let ox = -radius; ox <= radius; ox++) {
          if (Math.max(Math.abs(ox), Math.abs(oy)) !== radius) continue;
          const bucket = grid.get((gx + ox) * 73856093 + (gy + oy) * 19349663);
          if (!bucket) continue;
          for (const j of bucket) {
            if (j === i) continue;
            const dx = positions[j * 3] - x;
            const dy = positions[j * 3 + 1] - y;
            const d = dx * dx + dy * dy;
            if (d > maxDist2) continue;
            nearest.push({ j, d });
          }
        }
      }
    }
    nearest.sort((a, b) => a.d - b.d);
    let added = 0;
    for (const cand of nearest) {
      if (added >= 2 || degree[i] >= 2) break;
      const j = cand.j;
      if (degree[j] >= 4) continue;
      const a = i < j ? i : j;
      const b = i < j ? j : i;
      const id = a * count + b;
      if (seen.has(id)) continue;
      seen.add(id);
      pairs.push(a, b);
      degree[i]++;
      degree[j]++;
      added++;
    }
  }

  if (pairs.length === 0 && count > 1) pairs.push(0, 1);
  const segments = pairs.length / 2;
  const linkPositions = new Float32Array(segments * 6);
  const linkSeeds = new Float32Array(segments * 2);
  for (let e = 0; e < segments; e++) {
    const a = pairs[e * 2];
    const b = pairs[e * 2 + 1];
    linkPositions.set(positions.subarray(a * 3, a * 3 + 3), e * 6);
    linkPositions.set(positions.subarray(b * 3, b * 3 + 3), e * 6 + 3);
    linkSeeds[e * 2] = seeds[a];
    linkSeeds[e * 2 + 1] = seeds[b];
  }

  return { positions, seeds, count, linkPositions, linkSeeds, linkVerts: segments * 2 };
}

function makeUniforms(pulses: THREE.Vector4[]) {
  return {
    uTime: { value: 0 },
    uMotion: { value: 1 },
    uFlow: { value: 1 },
    uLink: { value: 1 },
    uHover: { value: 0 },
    uRes: { value: new THREE.Vector2(1, 1) },
    uPointer: { value: new THREE.Vector2(0.5, 0.25) },
    uBg: { value: new THREE.Vector3() },
    uC1: { value: new THREE.Vector3() },
    uC2: { value: new THREE.Vector3() },
    uC3: { value: new THREE.Vector3() },
    uHot: { value: new THREE.Vector3() },
    uPx: { value: 12 },
    uPulse: { value: pulses },
  };
}

function paintLab(uniform: ReturnType<typeof makeUniforms>, lab: Float32Array) {
  uniform.uBg.value.set(lab[0], lab[1], lab[2]);
  uniform.uC1.value.set(lab[3], lab[4], lab[5]);
  uniform.uC2.value.set(lab[6], lab[7], lab[8]);
  uniform.uC3.value.set(lab[9], lab[10], lab[11]);
  uniform.uHot.value.set(lab[12], lab[13], lab[14]);
}

function Field({
  motion,
  reduced,
  flow,
  glow,
  active,
  drawScale,
  onDrop,
  onReadout,
  onLerp,
  onLost,
}: SceneProps & { drawScale: number; onDrop: () => void; onLerp: (value: boolean) => void }) {
  const size = useThree((state) => state.size);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const mobile = size.width < 720;
  const bucket = Math.round((size.width / Math.max(size.height, 1)) * 4) / 4;
  const field = useMemo(() => buildField(bucket, mobile), [bucket, mobile]);
  const pulses = useMemo(() => [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, -100, 0)), []);
  const bgUniforms = useMemo(() => makeUniforms(pulses), [pulses]);
  const pointUniforms = useMemo(() => makeUniforms(pulses), [pulses]);
  const linkUniforms = useMemo(() => makeUniforms(pulses), [pulses]);

  const bgGeo = useMemo(() => new THREE.PlaneGeometry(2, 2), []);
  const pointGeo = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(field.positions, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(field.seeds, 1));
    return geometry;
  }, [field]);
  const linkGeo = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(field.linkPositions, 3));
    geometry.setAttribute("aSeed", new THREE.BufferAttribute(field.linkSeeds, 1));
    return geometry;
  }, [field]);

  const bgMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: bgVert,
        fragmentShader: bgFrag,
        uniforms: bgUniforms,
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      }),
    [bgUniforms],
  );
  const pointMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: pointsVert,
        fragmentShader: pointsFrag,
        uniforms: pointUniforms,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [pointUniforms],
  );
  const linkMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: linksVert,
        fragmentShader: linksFrag,
        uniforms: linkUniforms,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [linkUniforms],
  );

  const time = useRef(motion ? 0 : 2);
  const lastAuto = useRef(-10);
  const pulseCursor = useRef(0);
  const uv = useRef(new THREE.Vector2(0.5, 0.22));
  const hover = useRef(0);
  const queued = useRef(false);
  const queuedUv = useRef(new THREE.Vector2());
  const motionRef = useRef(motion);
  motionRef.current = motion;
  const lab = useRef(new Float32Array(15));
  const labStart = useRef(new Float32Array(15));
  const labNow = useRef(new Float32Array(15));
  const hexRef = useRef("");
  const seeded = useRef(false);
  const lerping = useRef(false);
  const lerpFrom = useRef(0);
  const frames = useRef(0);
  const acc = useRef(0);
  const dropped = useRef(false);
  const brandRef = useRef(getBrandState());

  useEffect(() => subscribeBrand(() => {
    brandRef.current = getBrandState();
  }), []);

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.setAttribute("aria-hidden", "true");
    canvas.setAttribute("role", "presentation");
    canvas.tabIndex = -1;
    canvas.style.touchAction = "pan-y";
    const place = (event: PointerEvent) => {
      if (event.pointerType === "touch" && event.buttons === 0) return;
      const rect = canvas.getBoundingClientRect();
      uv.current.x = (event.clientX - rect.left) / Math.max(rect.width, 1);
      uv.current.y = 1 - (event.clientY - rect.top) / Math.max(rect.height, 1);
      hover.current = motionRef.current ? 1 : 0;
    };
    const down = (event: PointerEvent) => {
      place(event);
      if (!motionRef.current) return;
      queuedUv.current.copy(uv.current);
      queued.current = true;
    };
    const leave = () => {
      hover.current = 0;
    };
    const lost = (event: Event) => {
      event.preventDefault();
      onLost();
    };
    canvas.addEventListener("pointermove", place);
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      canvas.removeEventListener("pointermove", place);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("webglcontextlost", lost);
    };
  }, [gl, onLost]);

  useEffect(() => () => bgGeo.dispose(), [bgGeo]);
  useEffect(() => () => pointGeo.dispose(), [pointGeo]);
  useEffect(() => () => linkGeo.dispose(), [linkGeo]);
  useEffect(() => () => bgMat.dispose(), [bgMat]);
  useEffect(() => () => pointMat.dispose(), [pointMat]);
  useEffect(() => () => linkMat.dispose(), [linkMat]);

  useEffect(() => {
    const points = Math.max(1, Math.floor(field.count * drawScale));
    pointGeo.setDrawRange(0, points);
    const verts = Math.floor(field.linkVerts * drawScale);
    linkGeo.setDrawRange(0, verts - (verts % 2));
  }, [field, pointGeo, linkGeo, drawScale]);

  const drawn = Math.max(1, Math.floor(field.count * drawScale));
  useEffect(() => {
    const kind = gl.capabilities.isWebGL2 ? "WebGL2" : "WebGL1";
    const dpr = (Math.round(gl.getPixelRatio() * 100) / 100).toString();
    onReadout(`${kind} · custom GLSL · ${drawn.toLocaleString("en-US")} nodes · DPR ${dpr}`);
  }, [gl, drawn, onReadout, drawScale]);

  useEffect(() => {
    invalidate();
  }, [motion, flow, glow, active, reduced, drawScale, invalidate]);

  useFrame((state, dt) => {
    const hex = brandRef.current.hex || "#0099ff";
    if (!seeded.current) {
      writeHeroLab(hex, lab.current);
      labNow.current.set(lab.current);
      labStart.current.set(lab.current);
      hexRef.current = hex;
      seeded.current = true;
    } else if (hex !== hexRef.current) {
      labStart.current.set(labNow.current);
      writeHeroLab(hex, lab.current);
      hexRef.current = hex;
      if (reduced) {
        labNow.current.set(lab.current);
        lerping.current = false;
        onLerp(false);
      } else {
        lerpFrom.current = state.clock.elapsedTime;
        if (!lerping.current) onLerp(true);
        lerping.current = true;
      }
    }
    if (lerping.current) {
      const t = Math.min(1, (state.clock.elapsedTime - lerpFrom.current) / 0.6);
      const eased = 1 - (1 - t) ** 3;
      if (t >= 1) {
        labNow.current.set(lab.current);
        lerping.current = false;
        onLerp(false);
      } else {
        for (let i = 0; i < 15; i++) {
          labNow.current[i] = labStart.current[i] + (lab.current[i] - labStart.current[i]) * eased;
        }
      }
    }

    if (reduced && !motion) {
      time.current = 2;
      pulses[0].set(0, 0, 0.8, 1);
      pulses[1].set(0, 0, -100, 0);
      pulses[2].set(0, 0, -100, 0);
      pulses[3].set(0, 0, -100, 0);
      hover.current = 0;
    } else if (motion && active) {
      const step = Math.min(dt, 0.05);
      time.current += step;
      if (time.current - lastAuto.current >= 3.5) {
        const index = Math.floor(Math.random() * field.count);
        const slot = pulses[pulseCursor.current % 4];
        pulseCursor.current += 1;
        slot.set(field.positions[index * 3], field.positions[index * 3 + 1], time.current, 1);
        lastAuto.current = time.current;
      }
      if (!dropped.current) {
        frames.current += 1;
        acc.current += step;
        if (frames.current >= 90) {
          dropped.current = true;
          if (acc.current / 90 > 0.024) onDrop();
        }
      }
    }

    const worldX = (uv.current.x - 0.5) * state.viewport.width;
    const worldY = (uv.current.y - 0.5) * state.viewport.height;
    if (queued.current && motion) {
      const slot = pulses[pulseCursor.current % 4];
      pulseCursor.current += 1;
      const x = (queuedUv.current.x - 0.5) * state.viewport.width;
      const y = (queuedUv.current.y - 0.5) * state.viewport.height;
      slot.set(x, y, time.current, 1);
      queued.current = false;
    }

    const hoverValue = motion ? hover.current : 0;
    for (const uniform of [bgUniforms, pointUniforms, linkUniforms]) {
      paintLab(uniform, labNow.current);
      uniform.uTime.value = time.current;
      uniform.uMotion.value = motion ? 1 : 0;
      uniform.uFlow.value = flow;
      uniform.uLink.value = glow;
      uniform.uHover.value = hoverValue;
    }
    bgUniforms.uPointer.value.set(uv.current.x, uv.current.y);
    bgUniforms.uRes.value.set(gl.domElement.width, gl.domElement.height);
    pointUniforms.uPointer.value.set(worldX, worldY);
    linkUniforms.uPointer.value.set(worldX, worldY);
    pointUniforms.uPx.value = 11 * gl.getPixelRatio();
  });

  return (
    <>
      <mesh geometry={bgGeo} material={bgMat} frustumCulled={false} renderOrder={-1} />
      <lineSegments geometry={linkGeo} material={linkMat} frustumCulled={false} renderOrder={1} />
      <points geometry={pointGeo} material={pointMat} frustumCulled={false} renderOrder={2} />
    </>
  );
}

function dprCap() {
  const mobile = window.innerWidth < 720;
  return Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
}

export default function HeroScene(props: SceneProps) {
  const [dpr, setDpr] = useState(dprCap);
  const [drawScale, setDrawScale] = useState(1);
  const [hidden, setHidden] = useState(false);
  const [lerping, setLerping] = useState(false);

  useEffect(() => {
    const sync = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  useEffect(() => subscribeBrand(() => setLerping(true)), []);

  const visible = props.active && !hidden;
  const frameloop = !visible ? "never" : props.motion || lerping ? "always" : "demand";

  return (
    <Canvas
      className="mt-canvas"
      style={{ position: "absolute", inset: 0 }}
      flat
      dpr={[1, dpr]}
      frameloop={frameloop}
      camera={{ position: [0, 0, 4], fov: 45 }}
      gl={{
        antialias: false,
        alpha: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      }}
      onCreated={({ gl: renderer }) => {
        renderer.setClearColor("#000b27", 1);
      }}
    >
      <Field
        {...props}
        active={visible}
        drawScale={drawScale}
        onDrop={() => {
          setDpr(1);
          setDrawScale(0.5);
        }}
        onLerp={setLerping}
      />
      <Kick signal={`${frameloop}-${props.flow}-${props.glow}-${props.motion}-${drawScale}-${dpr}`} />
    </Canvas>
  );
}

function Kick({ signal }: { signal: string }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
  }, [signal, invalidate]);
  return null;
}
