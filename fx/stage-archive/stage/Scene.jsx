/* The scene: a studio product photograph, built from code.

   One real asset (the photoscanned kulhad, packages/media/models, CC0 from Poly
   Haven) and otherwise procedural: no HDRI and no other downloads, so the
   Content-Security-Policy is unchanged. Realism comes from the things a
   photographer controls:

     lens        a long, narrow field of view (compressed, undistorted forms)
     light       one soft key that casts real shadows, a fill, a rim, and
                 softbox reflections baked into an environment map
     surfaces    albedo + normal + roughness maps generated from noise
                 (hand-thrown clay, waffle, stone, bark), not flat colour
     glass       real refraction (transmission) for the cup, lid and ice
     contact     baked ambient occlusion in the vertex colours and soft
                 contact shadows, so nothing floats
     imperfection the pot is slightly out of round; the ice is irregular

   The device tier decides how much of this is switched on (see `LITE`). */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const V = (x, y) => new THREE.Vector2(x, y);

/* Phones and weak machines: smaller textures, no refraction pass. */
const LITE = typeof matchMedia === 'function'
  && (matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 4);

/* ---- noise (tileable in x, so a lathe's seam does not show) ------------------ */
const hash = (x, y, s) => {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
const vnoise = (x, y, s, px) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const X0 = ((xi % px) + px) % px, X1 = (X0 + 1) % px;
  const a = hash(X0, yi, s), b = hash(X1, yi, s), c = hash(X0, yi + 1, s), d = hash(X1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
const fbm = (x, y, s, oct, px) => {
  let a = 0, f = 1, amp = 0.5, norm = 0;
  for (let i = 0; i < oct; i++) { a += vnoise(x * f, y * f, s + i * 7, px * f) * amp; norm += amp; f *= 2; amp *= 0.5; }
  return a / norm;
};

/* A PBR set from one function: fn(u, v) -> { c:[r,g,b] 0-255, h: height 0-1, r: roughness 0-1 }.
   The normal map is derived from the height, wrapping in x. */
function pbr(w, h, fn, { normal = 2.5, repeat = [1, 1] } = {}) {
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const cc = mk(), rc = mk(), nc = mk();
  const cg = cc.getContext('2d'), rg = rc.getContext('2d'), ng = nc.getContext('2d');
  const ci = cg.createImageData(w, h), ri = rg.createImageData(w, h), ni = ng.createImageData(w, h);
  const H = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const o = fn(x / w, y / h), i = y * w + x;
      H[i] = o.h;
      ci.data.set([o.c[0], o.c[1], o.c[2], 255], i * 4);
      const r = clamp(o.r, 0, 1) * 255; ri.data.set([255, r, 255, 255], i * 4);
    }
  }
  const at = (x, y) => H[clamp(y, 0, h - 1) * w + ((x + w) % w)];
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * normal, dy = (at(x, y + 1) - at(x, y - 1)) * normal;
      const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
      ni.data.set([(-dx / l * 0.5 + 0.5) * 255, (-dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255, 255], i);
    }
  }
  cg.putImageData(ci, 0, 0); rg.putImageData(ri, 0, 0); ng.putImageData(ni, 0, 0);
  const tex = (cv, srgb) => {
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); t.anisotropy = 8;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    return t;
  };
  return { map: tex(cc, true), roughnessMap: tex(rc, false), normalMap: tex(nc, false) };
}
const mix3 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const glow = (stops, size = 128) => {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), r = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => r.addColorStop(o, col));
  g.fillStyle = r; g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

/* ---- material sets ------------------------------------------------------------ */
const clayPBR = () => pbr(LITE ? 256 : 512, LITE ? 320 : 640, (u, v) => {
  const n1 = fbm(u * 6, v * 9, 1, 4, 6), n2 = fbm(u * 64, v * 100, 5, 3, 64), smoke = fbm(u * 3, v * 4, 9, 3, 3);
  const line = Math.sin(v * 64 + n1 * 7 + n2 * 2) * 0.5 + 0.5;              // throwing lines: few, soft, wandering
  let c = mix3(mix3([158, 70, 38], [184, 86, 48], n1), [196, 104, 62], smooth(0.5, 0.9, n2) * 0.45);
  c = mix3(c, [128, 56, 32], smooth(0.5, 0.8, smoke) * 0.22);               // faint fire clouds
  const k = 0.96 + 0.04 * line;
  return { c: [c[0] * k, c[1] * k, c[2] * k], h: n2 * 0.7 + line * 0.16 + n1 * 0.14, r: 0.8 + 0.15 * n2 };
}, { normal: 1.1 });

const conePBR = () => pbr(256, 256, (u, v) => {
  const a = Math.sin((u * 16 + v * 16) * Math.PI), b = Math.sin((u * 16 - v * 16) * Math.PI);
  const pit = smooth(0.0, 0.7, Math.abs(a * b));                           // 0 in the ridges, 1 in the pockets
  const n = fbm(u * 12, v * 12, 3, 3, 12), brown = smooth(0.4, 0.8, fbm(u * 4, v * 4, 8, 2, 4));
  let c = mix3([231, 184, 112], [196, 134, 66], 1 - pit);
  c = mix3(c, [150, 92, 40], brown * 0.55 * (1 - pit * 0.5));
  return { c: [c[0] * (0.94 + 0.1 * n), c[1] * (0.94 + 0.1 * n), c[2] * (0.94 + 0.1 * n)], h: pit * 0.8 + n * 0.1, r: 0.8 };
}, { normal: 4, repeat: [3, 1.4] });

const stonePBR = () => pbr(256, 256, (u, v) => {
  const n = fbm(u * 8, v * 8, 2, 4, 8), f = fbm(u * 64, v * 64, 6, 2, 64);
  const t = 0.86 + 0.14 * n;
  const fleck = f > 0.78 ? 0.78 : 1;
  return { c: [255 * t * fleck, 255 * t * fleck, 255 * t * fleck], h: n * 0.5 + f * 0.5, r: 0.55 + 0.3 * n };
}, { normal: 1.6, repeat: [3, 3] });

const creamPBR = () => pbr(128, 128, (u, v) => {
  const n = fbm(u * 18, v * 18, 4, 3, 18);
  return { c: [253 - 6 * n, 244 - 8 * n, 228 - 10 * n], h: n, r: 0.5 + 0.2 * n };
}, { normal: 1.2, repeat: [3, 3] });

const barkPBR = () => pbr(128, 256, (u, v) => {
  const n = fbm(u * 10, v * 3, 3, 3, 10), s = Math.sin(u * Math.PI * 18 + n * 6) * 0.5 + 0.5;
  const c = mix3([122, 62, 28], [176, 104, 52], s * 0.7 + n * 0.3);
  return { c, h: s, r: 0.85 };
}, { normal: 3, repeat: [1, 2] });

const podSkin = () => pbr(128, 128, (u, v) => {
  const rib = Math.abs(Math.sin(u * Math.PI * 12)), n = fbm(u * 8, v * 8, 1, 2, 8);
  const c = mix3([150, 168, 96], [186, 198, 132], rib * 0.6 + n * 0.4);
  return { c, h: rib, r: 0.7 };
}, { normal: 2 });

/* Marbled coffee: dark at the foot, milk drifting in toward the top. */
const coffeeMap = () => {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256;
  const g = c.getContext('2d'), im = g.createImageData(128, 256);
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 128; x++) {
      const k = 1 - y / 255, n = fbm(x / 128 * 4, y / 256 * 6, 2, 3, 4);
      const t = clamp((k - 0.4) * 1.9 + (n - 0.5) * 0.7, 0, 1);
      const col = t < 0.5 ? mix3([40, 20, 11], [108, 62, 34], t / 0.5) : mix3([108, 62, 34], [221, 190, 150], (t - 0.5) / 0.5);
      im.data.set([col[0], col[1], col[2], 255], (y * 128 + x) * 4);
    }
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
};
const strawMap = () => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const g = c.getContext('2d'); g.fillStyle = '#f6efe6'; g.fillRect(0, 0, 64, 128);
  g.strokeStyle = '#d33f66'; g.lineWidth = 12;
  for (let i = -128; i < 192; i += 32) { g.beginPath(); g.moveTo(0, i); g.lineTo(64, i + 40); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 6); return t;
};

/* ---- reflections without an HDRI: softboxes baked once ---------------------------- */
function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = new THREE.Scene();
    env.background = new THREE.Color('#1c1719');
    const box = (hex, k, w, h, pos) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m);
    };
    box('#fff2e6', 6, 12, 4, [0, 8, 5]);      // overhead key
    box('#ffe0c8', 4, 3, 8, [8, 2, 4]);       // warm strip, camera right
    box('#ffa8c0', 3, 3, 8, [-8, 2, 3]);      // rose strip, camera left
    box('#d6e6ff', 2.4, 10, 2.4, [0, 3, -9]); // cool back light
    box('#ffffff', 1.1, 10, 2, [0, -2, 9]);   // low fill
    const rt = pm.fromScene(env, 0.03);
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.9;
    return () => { scene.environment = null; rt.dispose(); pm.dispose(); };
  }, [gl, scene]);
  return null;
}

/* Seam normals of a lathe: the first and last ring are the same place. */
function fixSeam(g, segments, count) {
  const n = g.attributes.normal;
  for (let j = 0; j < count; j++) {
    const a = j, b = segments * count + j;
    const x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1;
    n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l);
  }
}
const aoColors = (g, fn) => {
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const k = fn(i, p.getX(i), p.getY(i), p.getZ(i)); c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = k; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
};

/* ---- the kulhad: hand-thrown clay cup of chai ---------------------------------------- */
function Kulhad({ t }) {
  const clay = useMemo(clayPBR, []);
  const geo = useMemo(() => {
    const ctrl = [V(0, -0.8), V(0.36, -0.8), V(0.45, -0.77), V(0.52, -0.66), V(0.69, -0.24), V(0.81, 0.2), V(0.89, 0.55), V(0.915, 0.65),
      V(0.9, 0.7), V(0.86, 0.705), V(0.84, 0.67), V(0.76, 0.3), V(0.67, -0.12), V(0.54, -0.46), V(0.38, -0.64), V(0.15, -0.69), V(0, -0.7)];
    const sp = new THREE.SplineCurve(ctrl).getSpacedPoints(90).map((p) => V(Math.max(0, p.x), p.y));
    let rim = 0; sp.forEach((p, i) => { if (p.y > sp[rim].y) rim = i; });
    const g = new THREE.LatheGeometry(sp, 128), n = sp.length, pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {                                    // out of round, and a wandering rim
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), th = Math.atan2(x, z), r = Math.hypot(x, z);
      const k = 1 + 0.014 * Math.sin(2 * th + 0.7) + 0.009 * Math.sin(3 * th + y * 2.2) + 0.006 * Math.sin(5 * th - 1.1)
        + 0.004 * Math.sin(y * 26 + th * 1.5);
      pos.setXYZ(i, Math.sin(th) * r * k, y + 0.012 * Math.sin(2 * th + 2.1) * smooth(0.5, 0.7, y), Math.cos(th) * r * k);
    }
    aoColors(g, (i, x, y) => {
      const j = i % n;
      return j <= rim ? 0.72 + 0.28 * smooth(-0.8, -0.35, y)               // outside: darker at the foot
        : 0.18 + 0.82 * Math.pow(clamp((y + 0.69) / 1.4, 0, 1), 0.8);      // inside: dark toward the bottom
    });
    return g;
  }, []);
  return (
    <group>
      <mesh geometry={geo}>
        <meshPhysicalMaterial vertexColors {...clay} normalScale={new THREE.Vector2(1.2, 1.2)} metalness={0} roughness={1}
          sheen={0.35} sheenColor="#ffb998" sheenRoughness={0.7} envMapIntensity={0.8} side={THREE.DoubleSide} />
      </mesh>
      <Chai r={0.8} y={0.52} />
      <Steam t={t} y={0.7} scale={1} />
    </group>
  );
}

/* The chai: a glossy surface a little below the rim, a meniscus, and a ring of bubbles. */
function Chai({ r, y }) {
  const foam = useMemo(() => glow([[0, 'rgba(70,38,16,1)'], [0.7, 'rgba(112,66,32,1)'], [0.93, 'rgba(158,104,54,1)'], [1, 'rgba(196,146,92,1)']], 256), []);
  const bubbles = useMemo(() => Array.from({ length: 46 }, (_, i) => {
    const a = hash(i, 1, 11) * 6.283, rr = (0.68 + hash(i, 2, 11) * 0.3) * r, s = r * (0.018 + hash(i, 3, 11) * 0.038);
    return [Math.cos(a) * rr, Math.sin(a) * rr, s];
  }), [r]);
  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[r, 80]} />
        <meshPhysicalMaterial map={foam} roughness={0.3} clearcoat={0.4} clearcoatRoughness={0.2} envMapIntensity={0.22} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[r * 0.995, r * 0.026, 12, 96]} />
        <meshPhysicalMaterial color="#c99a62" roughness={0.3} clearcoat={0.7} />
      </mesh>
      {bubbles.map(([x, z, s], i) => (
        <mesh key={i} position={[x, r * 0.012, z]} scale={[s, s * 0.7, s]}>
          <sphereGeometry args={[1, 14, 10]} />
          <meshPhysicalMaterial color="#e2c79c" roughness={0.18} clearcoat={0.9} />
        </mesh>
      ))}
    </group>
  );
}

/* Steam: a plume of soft sprites that rise, spread and fade. */
function Steam({ t, y, scale }) {
  const wisp = useMemo(() => glow([[0, 'rgba(255,250,245,.95)'], [0.45, 'rgba(255,246,238,.3)'], [1, 'rgba(255,246,238,0)']]), []);
  const N = LITE ? 70 : 130;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    return g;
  }, [N]);
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({ col: i % 4, off: i / N, ph: hash(i, 3, 1) * 6.28 })), [N]);
  useFrame(() => {
    const p = geo.attributes.position;
    for (let i = 0; i < N; i++) {
      const s = seeds[i], life = (t.current * 0.09 + s.off) % 1;
      p.setXYZ(i, ((s.col - 1.5) * 0.15 + Math.sin(life * 6 + s.ph) * 0.26 * life) * scale, y + life * 2.6 * scale, Math.cos(life * 4 + s.ph) * 0.14 * scale);
    }
    p.needsUpdate = true;
  });
  return (
    <points geometry={geo} frustumCulled={false}>
      <pointsMaterial map={wisp} size={1.5 * scale} sizeAttenuation transparent opacity={0.1} depthWrite={false} color="#fff6ee" />
    </points>
  );
}

/* ---- the real thing: a photoscanned terracotta cup (Poly Haven, CC0) ------------------
   Loaded from /media/models, fitted to the podium, with chai poured into it. If the
   file cannot be loaded for any reason, `onFail` brings back the procedural kulhad. */
const MODEL_URL = new URL(['..', 'media', 'models', 'planter_pot_clay', 'planter_pot_clay_1k.gltf'].join('/'), import.meta.url).href;
function RealKulhad({ t, onFail }) {
  const [m, setM] = useState(null);
  useEffect(() => {
    let dead = false;
    new GLTFLoader().loadAsync(MODEL_URL).then((gltf) => {
      if (dead) return;
      const scene = gltf.scene;
      scene.updateMatrixWorld(true);
      let box = new THREE.Box3().setFromObject(scene), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
      const k = 2.6 / Math.max(size.x, size.z);                       // fit: about 2.6 units across, like the old kulhad
      scene.scale.setScalar(k);
      scene.position.set(-c.x * k, -box.min.y * k, -c.z * k);         // centred, standing on y = 0
      scene.updateMatrixWorld(true);
      box = new THREE.Box3().setFromObject(scene);
      const top = box.max.y, h = top - box.min.y, level = top - 0.11 * h;
      /* How wide is the inside at the chai level? The smallest radius among the
         vertices near that height is the inner wall. */
      let inner = Infinity; const v = new THREE.Vector3();
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const p = o.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
          if (Math.abs(v.y - level) < 0.02 * h) inner = Math.min(inner, Math.hypot(v.x, v.z));
        }
        o.castShadow = o.receiveShadow = true;
        const mt = o.material;
        if (mt) { mt.envMapIntensity = 0.85; mt.needsUpdate = true; }
      });
      if (!isFinite(inner) || inner < 0.3) inner = box.getSize(new THREE.Vector3()).x * 0.4;
      setM({ scene, top, level, inner: inner * 0.985 });
    }).catch((e) => { if (!dead) { console.warn('[echo-fx] kulhad model failed:', e?.message || e); onFail(); } });
    return () => { dead = true; };
  }, [onFail]);
  if (!m) return null;
  return (
    <group>
      <primitive object={m.scene} />
      <Chai r={m.inner} y={m.level} />
      <Steam t={t} y={m.top} scale={1.35} />
    </group>
  );
}

/* Real model when it loads, the procedural one if it does not. */
function KulhadSlot({ t }) {
  const [failed, setFailed] = useState(false);
  const fail = useCallback(() => setFailed(true), []);
  return failed
    ? <group position={[0, 0.24, 0]} scale={1.55}><Kulhad t={t} /></group>
    : <group position={[0, -1.0, 0]}><RealKulhad t={t} onFail={fail} /></group>;
}

/* ---- iced coffee in real glass: layered drink, ice, dome lid, paper straw ---------- */
function IcedCup() {
  const r = (y) => 0.35 + ((y + 0.8) * 0.2) / 1.45;
  const shell = useMemo(() => new THREE.LatheGeometry([V(0, -0.8), V(0.3, -0.8), V(0.33, -0.78), V(r(-0.7), -0.7), V(r(0.6), 0.6), V(r(0.6) + 0.035, 0.62)], 96), []);
  const drink = useMemo(() => new THREE.CylinderGeometry(r(0.46) - 0.02, 0.31, 1.28, 72, 1, true), []);
  const dmap = useMemo(coffeeMap, []);
  const straw = useMemo(strawMap, []);
  const ice = useMemo(() => new RoundedBoxGeometry(0.27, 0.27, 0.27, 5, 0.075), []);
  const cubes = useMemo(() => [[-0.13, 0.3, 0.1, 0.4, 1], [0.14, 0.42, -0.06, 1.1, 0.92], [0.02, 0.14, -0.15, 0.2, 1.05], [-0.06, 0.52, -0.1, 0.8, 0.85], [0.16, 0.2, 0.13, 0.6, 0.95]], []);
  const glass = LITE
    ? { transparent: true, opacity: 0.2, roughness: 0.04, clearcoat: 1, envMapIntensity: 1.6 }
    : { transmission: 1, thickness: 0.18, ior: 1.46, roughness: 0.03, clearcoat: 1, envMapIntensity: 1.5, attenuationColor: '#e8f3ff', attenuationDistance: 3 };
  return (
    <group>
      <mesh geometry={drink} position={[0, -0.03, 0]}>
        <meshPhysicalMaterial map={dmap} roughness={0.2} clearcoat={0.5} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[r(0.46) - 0.02, 48]} /><meshPhysicalMaterial color="#d9bd96" roughness={0.3} /></mesh>
      {cubes.map(([x, y, z, ry, s], i) => (
        <mesh key={i} geometry={ice} position={[x, y, z]} rotation={[ry, ry * 1.7, ry * 0.5]} scale={[s, s * 0.92, s * 1.05]} userData={{ noShadow: true }}>
          <meshPhysicalMaterial color="#f0f8ff" roughness={0.14} transparent opacity={0.62} clearcoat={1} envMapIntensity={1.4} depthWrite={false} />
        </mesh>
      ))}
      <mesh geometry={shell} userData={{ noShadow: true }} renderOrder={2}>
        <meshPhysicalMaterial color="#ffffff" metalness={0} side={THREE.DoubleSide} depthWrite={false} {...glass} />
      </mesh>
      <mesh position={[0, 0.6, 0]} userData={{ noShadow: true }} renderOrder={3}>
        <sphereGeometry args={[r(0.6) + 0.04, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2.2]} />
        <meshPhysicalMaterial color="#fbfdff" metalness={0} roughness={0.12} side={THREE.DoubleSide} depthWrite={false}
          {...(LITE ? { transparent: true, opacity: 0.4 } : { transmission: 1, thickness: 0.06, ior: 1.45 })} clearcoat={1} />
      </mesh>
      <mesh position={[0.07, 1.18, 0]} rotation={[0, 0, -0.13]}>
        <cylinderGeometry args={[0.036, 0.036, 1.7, 20]} />
        <meshStandardMaterial map={straw} roughness={0.72} />
      </mesh>
    </group>
  );
}

/* ---- soft-serve on a waffle cone ----------------------------------------------------- */
function Softy() {
  const cone = useMemo(conePBR, []);
  const cream = useMemo(creamPBR, []);
  const swirl = useMemo(() => {
    const prof = [[0.0, 0.0], [0.33, 0.015], [0.405, 0.09], [0.395, 0.2], [0.31, 0.29], [0.345, 0.38], [0.285, 0.47], [0.215, 0.53], [0.245, 0.61],
      [0.165, 0.69], [0.105, 0.77], [0.125, 0.85], [0.065, 0.94], [0.025, 1.02], [0.0, 1.08]];
    const seg = 128, g = new THREE.LatheGeometry(prof.map(([x, y]) => V(x, y)), seg), p = g.attributes.position, ks = new Float32Array(p.count);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i), rad = Math.hypot(x, z);
      if (rad < 1e-4) { ks[i] = 1; continue; }
      const th = Math.atan2(z, x);
      const k = 1 + 0.09 * Math.sin(4 * th - 11 * y) * Math.min(1, rad * 4) + 0.012 * Math.sin(9 * th + 17 * y);
      ks[i] = k;
      p.setXYZ(i, Math.cos(th + y * 1.4) * rad * k, y, Math.sin(th + y * 1.4) * rad * k);
    }
    g.computeVertexNormals(); fixSeam(g, seg, prof.length);
    aoColors(g, (i) => 0.78 + 0.22 * smooth(0.9, 1.08, ks[i]));              // crevices between ridges are darker
    return g;
  }, []);
  return (
    <group>
      <mesh position={[0, 0.55, 0]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.4, 1.1, 96, 1, true]} />
        <meshPhysicalMaterial {...cone} roughness={1} normalScale={new THREE.Vector2(1.5, 1.5)} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.402, 0.03, 16, 96]} /><meshStandardMaterial color="#b98040" roughness={0.78} />
      </mesh>
      <mesh geometry={swirl} position={[0, 1.07, 0]}>
        <meshPhysicalMaterial vertexColors {...cream} roughness={1} normalScale={new THREE.Vector2(0.5, 0.5)} sheen={0.7} sheenColor="#fff4e4" sheenRoughness={0.5}
          clearcoat={0.12} clearcoatRoughness={0.5} emissive="#ffe2bf" emissiveIntensity={0.07} />
      </mesh>
    </group>
  );
}

/* ---- props: cinnamon sticks and cardamom pods lying on the podium -------------------- */
function Props() {
  const bark = useMemo(barkPBR, []);
  const skin = useMemo(podSkin, []);
  const sticks = [[-1.05, -0.94, 2.15, 0.5], [-0.78, -0.94, 2.35, 0.1]];   // podium top is y = -1
  const pods = [[0.95, -0.945, 2.05, 0.3], [1.2, -0.945, 2.3, 1.4], [0.7, -0.945, 2.3, 2.4]];
  return (
    <group>
      {sticks.map(([x, y, z, ry], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, ry, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.06, 1.0, 24, 1]} />
          <meshStandardMaterial {...bark} roughness={1} normalScale={new THREE.Vector2(1.2, 1.2)} />
        </mesh>
      ))}
      {pods.map(([x, y, z, ry], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0, ry, 0]} scale={[0.15, 0.1, 0.1]}>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial {...skin} roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

/* ---- soft contact shadow under a thing: reads as ambient occlusion ------------------- */
function Contact({ x, z, rx, rz = rx, o = 0.55 }) {
  const map = useMemo(() => glow([[0, 'rgba(8,4,6,1)'], [0.5, 'rgba(8,4,6,.55)'], [1, 'rgba(8,4,6,0)']], 128), []);
  return (
    <mesh position={[x, -0.994, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[rx, rz, 1]} renderOrder={1}>
      <planeGeometry args={[2, 2]} />
      <meshBasicMaterial map={map} transparent opacity={o} depthWrite={false} toneMapped={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}

/* ---- the podium: matte stone -------------------------------------------------------------- */
function Podium({ fx }) {
  const stone = useMemo(stonePBR, []);
  const body = useRef();
  useFrame(() => {
    if (body.current) body.current.color.set(fx.dark ? '#2a2326' : '#e9e1dc');
  });
  return (
    <group position={[0, -1.12, 0]}>
      <mesh receiveShadow>
        <cylinderGeometry args={[3.5, 3.58, 0.24, 160]} />
        <meshPhysicalMaterial ref={body} {...stone} roughness={1} normalScale={new THREE.Vector2(0.8, 0.8)} envMapIntensity={0.45} clearcoat={0.12} clearcoatRoughness={0.6} />
      </mesh>
      <mesh position={[0, 0.115, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[3.49, 0.03, 12, 200]} />
        <meshPhysicalMaterial color="#8a7d7a" roughness={0.5} />
      </mesh>
    </group>
  );
}

/* ---- ambient motes, everywhere --------------------------------------------------------- */
function Motes({ fx, t }) {
  const ref = useRef();
  const { geo, speeds } = useMemo(() => {
    const n = 80, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), sp = new Float32Array(n);
    const pal = [new THREE.Color('#d33f66'), new THREE.Color('#f2a07a'), new THREE.Color('#ffffff')];
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 22; pos[i * 3 + 1] = (Math.random() - 0.5) * 12; pos[i * 3 + 2] = -3 - Math.random() * 7;
      const c = pal[i % pal.length]; col.set([c.r, c.g, c.b], i * 3); sp[i] = 0.05 + Math.random() * 0.12;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return { geo: g, speeds: sp };
  }, []);
  const sprite = useMemo(() => glow([[0, 'rgba(255,255,255,1)'], [0.4, 'rgba(255,255,255,.3)'], [1, 'rgba(255,255,255,0)']], 64), []);
  const last = useRef(0);
  useFrame(() => {
    const p = geo.attributes.position, dt = clamp(t.current - last.current, 0, 0.1); last.current = t.current;
    for (let i = 0; i < p.count; i++) { let y = p.getY(i) + speeds[i] * dt * 2; if (y > 6.2) y = -6.2; p.setY(i, y); }
    p.needsUpdate = true;
    if (ref.current) {
      ref.current.rotation.y = fx.px * 0.06; ref.current.rotation.x = fx.py * 0.03;
      ref.current.material.opacity = fx.dark ? 0.6 : 0.4;
      ref.current.material.blending = fx.dark ? THREE.AdditiveBlending : THREE.NormalBlending;
    }
  });
  return (
    <points ref={ref} geometry={geo} frustumCulled={false}>
      <pointsMaterial map={sprite} vertexColors size={0.17} sizeAttenuation transparent opacity={0.45} depthWrite={false} />
    </points>
  );
}

/* ---- the hero set, placed over whichever slot the page is showing ----------------------- */
function Hero({ fx, t }) {
  const g = useRef(), inner = useRef(), key = useRef(), fill = useRef(), rim = useRef();
  const { camera, size, scene } = useThree();
  const cur = useRef({ x: 0, y: 0, s: 0.0001 });
  const ray = useMemo(() => new THREE.Vector3(), []), hit = useMemo(() => new THREE.Vector3(), []);
  const fog = useMemo(() => new THREE.Fog('#0f0d10', 20, 46), []);

  useEffect(() => {
    scene.fog = fog;
    inner.current?.traverse((o) => {
      const m = o.material;
      if (o.isMesh && !o.userData.noShadow && !(m && (m.transparent || m.transmission))) { o.castShadow = true; o.receiveShadow = true; }
    });
    return () => { scene.fog = null; };
  }, [scene, fog]);

  useFrame(() => {
    if (!g.current) return;
    const slot = fx.hero ? document.querySelector('.ee-hero-art') : null;
    let tx = cur.current.x, ty = cur.current.y, ts = 0.0001;
    if (slot) {
      const r = slot.getBoundingClientRect();
      /* Where the slot's centre ray meets the plane the set stands in (z = 0),
         and how many pixels a world unit is there. */
      ray.set(((r.left + r.width / 2) / size.width) * 2 - 1, -((r.top + r.height / 2) / size.height) * 2 + 1, 0.5).unproject(camera);
      ray.sub(camera.position).normalize();
      hit.copy(camera.position).addScaledVector(ray, -camera.position.z / ray.z);
      const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.distanceTo(hit);
      const px = Math.min(r.height / 4.3, r.width / 8.2);
      ts = (px * vh) / size.height;
      tx = hit.x; ty = hit.y;
    }
    const k = fx.reduced ? 1 : 0.14;
    cur.current.x += (tx - cur.current.x) * k;
    cur.current.y += (ty - cur.current.y) * k;
    cur.current.s += (ts - cur.current.s) * k;
    const intro = easeOut(fx.intro);
    const s = cur.current.s * (0.65 + 0.35 * intro);
    g.current.visible = s > 0.02;
    g.current.position.set(cur.current.x, cur.current.y + fx.scroll * 0.5, 0);
    g.current.scale.setScalar(s);
    if (inner.current) {
      inner.current.rotation.y = (1 - intro) * -1.8 + fx.px * 0.16 + fx.scroll * 0.7 + Math.sin(t.current * 0.3) * 0.03;
      inner.current.rotation.x = fx.py * 0.03;
    }
    fog.color.set(fx.dark ? '#0f0d10' : '#f5f1f2');
    if (key.current) key.current.intensity = fx.dark ? 3.2 : 2.8;
    if (fill.current) fill.current.intensity = fx.dark ? 0.7 : 1.1;
    if (rim.current) rim.current.intensity = fx.dark ? 5 : 2.6;
  });

  return (
    <group ref={g} visible={false}>
      <directionalLight ref={key} position={[-4.5, 8, 7]} intensity={3} color="#fff0e0" castShadow
        shadow-mapSize-width={LITE ? 1024 : 2048} shadow-mapSize-height={LITE ? 1024 : 2048}
        shadow-bias={-0.0003} shadow-normalBias={0.03} shadow-radius={LITE ? 4 : 7}
        shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-near={1} shadow-camera-far={26} />
      <directionalLight ref={fill} position={[6, 3, 5]} intensity={0.8} color="#ffd9c4" />
      <pointLight ref={rim} position={[3.5, 3, -6]} intensity={4} color="#ffb4c8" distance={24} />
      <group ref={inner}>
        <Podium fx={fx} />
        <Contact x={0} z={0.45} rx={1.1} rz={1.1} o={0.75} />
        <Contact x={-2.55} z={-0.8} rx={0.8} o={0.65} />
        <Contact x={2.45} z={-0.6} rx={0.62} o={0.65} />
        <Contact x={-0.9} z={2.25} rx={0.7} rz={0.22} o={0.5} />
        <Contact x={0.95} z={2.2} rx={0.5} rz={0.32} o={0.45} />
        <group position={[0, 0, 0.45]}><KulhadSlot t={t} /></group>
        <group position={[-2.55, -0.08, -0.8]} scale={1.15} rotation={[0, 0.6, 0]}><IcedCup /></group>
        <group position={[2.45, -1.0, -0.6]} scale={1.15} rotation={[0, -0.5, 0]}><Softy /></group>
        <Props />
      </group>
    </group>
  );
}

export function Scene({ fx }) {
  const t = useRef(0);
  const { invalidate, clock, gl } = useThree();
  useEffect(() => { gl.toneMappingExposure = 1.05; }, [gl]);

  /* Our own loop, so the cost is chosen rather than always 60 fps:
     hero on screen -> every frame; motes only -> ~30 fps; reduced motion ->
     frozen, redrawn a few times a second so it still follows the page. */
  useEffect(() => {
    let id = 0, last = 0;
    const tick = (now) => {
      id = requestAnimationFrame(tick);
      const gap = fx.reduced ? 220 : fx.hero ? 0 : 33;
      if (now - last >= gap) { last = now; invalidate(); }
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [fx, invalidate]);

  /* The light/dark switch does not redraw the app, so read the theme here. */
  const dark = useMemo(() => matchMedia('(prefers-color-scheme: dark)'), []);
  useFrame(() => {
    t.current = fx.reduced ? 0 : clock.elapsedTime;
    const th = document.documentElement.dataset.theme;
    fx.dark = th ? th === 'dark' : dark.matches;
  });

  return (
    <>
      <Studio />
      <hemisphereLight args={['#ffe9e2', '#2a1a1e', 0.35]} />
      <Motes fx={fx} t={t} />
      <Hero fx={fx} t={t} />
    </>
  );
}
