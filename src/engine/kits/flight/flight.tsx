// ENGINE kit "flight" (engine v4): Flight 367 story - airport check-in desk, open sky + clouds, a DC-9 style airliner that
// can split in three, a cutaway cabin with a food trolley, a baggage hold with a bomb, a snowy pine forest with the tail
// wreck, a hospital room and a record stage. Same language as the other kits: flat toon solids with vertex colours,
// painted canvas cards, ink outlines from the ink pass. Scenes sit 150 m apart along x; stage().fx.scene picks the one drawn.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../look/look';

export type V3 = [number, number, number];
export const O = {air: 0, sky: 150, jet: 300, cab: 450, hold: 600, snow: 750, hosp: 900, stage: 1050};
export type Scene = keyof typeof O;
export type FlightFx = {
  scene: Scene; dome?: 'blue' | 'overcast';
  flow?: [number, number];                       // cloud drift (m): x, y  (sky / jet scenes)
  plane?: {split?: number; pitch?: number; only?: 'tail' | 'mid' | 'nose'; spin?: number};
  roster?: number; ticket?: number; mistake?: number; check?: number;   // airport
  suck?: number; cartX?: number; cartTilt?: number; torn?: number;       // cabin
  blast?: number; fuse?: number;                                         // hold
  crash?: number; puff?: number;                                         // snow
  days?: number; beat?: number;                                          // hospital
  cert?: number; trophy?: number;                                        // stage
};
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);

// ---------- painted cards ----------
const CARDS: Record<string, THREE.Texture> = {};
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, rep?: [number, number]) {
  if (CARDS[key]) return CARDS[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return (CARDS[key] = t);
}
const fit = (g: CanvasRenderingContext2D, txt: string, maxW: number, size: number) => { let s = size; do { g.font = `900 ${s}px ${FONT}`; s -= 2; } while (g.measureText(txt).width > maxW && s > 10); return s; };
const label = (g: CanvasRenderingContext2D, txt: string, x: number, y: number, maxW: number, size: number, col = INK) => { fit(g, txt, maxW, size); g.fillStyle = col; g.fillText(txt, x, y); };

// ---------- geometry builder (merged by key, vertex colours) ----------
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), CYLO = new THREE.CylinderGeometry(1, 1, 1, 24, 1, true),
  SPH = new THREE.SphereGeometry(1, 12, 9), SPHL = new THREE.SphereGeometry(1, 9, 6), CONE = new THREE.ConeGeometry(1, 1, 14);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
class Build {
  B: Record<string, THREE.BufferGeometry[]> = {};
  add(k: string, geo: THREE.BufferGeometry, col: string, p: V3, s: V3, r: V3 = [0, 0, 0]) {
    _m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(...r)), new THREE.Vector3(...s));
    const c = geo.index ? geo.toNonIndexed() : geo.clone(); c.applyMatrix4(_m); const n = c.attributes.position.count, A = new Float32Array(n * 3); _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) A.set([_c.r, _c.g, _c.b], i * 3); c.setAttribute('color', new THREE.BufferAttribute(A, 3));
    if (c.attributes.uv1) c.deleteAttribute('uv1'); (this.B[k] ??= []).push(c);
  }
  box(k: string, col: string, p: V3, s: V3, r?: V3) { this.add(k, BOX, col, p, s, r); }
  cylX(k: string, col: string, p: V3, rad: number, len: number, open = false) { this.add(k, open ? CYLO : CYL, col, p, [rad, len, rad], [0, 0, Math.PI / 2]); }
  geo(k: string) { return mergeGeometries(this.B[k])!; }
}
const MAT = () => lookToon({vertexColors: true});
const Mesh: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; shadow?: boolean; pos?: V3; rot?: V3; sc?: number}> = ({g, m, shadow = true, pos, rot, sc}) =>
  <mesh geometry={g} material={m} castShadow={shadow} receiveShadow position={pos} rotation={rot} scale={sc} frustumCulled={false} />;
const Q: React.FC<{tex: THREE.Texture; pos: V3; size: [number, number]; rot?: V3; sc?: number; lit?: boolean}> = ({tex, pos, size, rot = [0, 0, 0], sc = 1, lit}) =>
  <mesh geometry={PLANE} position={pos} rotation={rot} scale={[size[0] * sc, size[1] * sc, 1]} receiveShadow>{lit ? <meshBasicMaterial map={tex} toneMapped={false} /> : <primitive object={lookToon({map: tex})} attach="material" />}</mesh>;
const useMat = () => useMemo(MAT, []);
const useBuilt = (fn: (b: Build) => void, keys: string[]) => useMemo(() => { const b = new Build(); fn(b); return Object.fromEntries(keys.map((k) => [k, b.geo(k)])) as Record<string, THREE.BufferGeometry>; }, []);   // eslint-disable-line

// ---------- sky dome (follows the camera) ----------
const domeTex = (kind: 'blue' | 'overcast' | 'smog' | 'night') => card('dome-' + kind, kind === 'night' ? 1024 : 8, 256, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); const st: [number, string][] = kind === 'night' ? [[0, '#070b1e'], [0.4, '#0d1636'], [0.55, '#1c2a5a'], [0.62, '#2a3a6a'], [1, '#2a3a6a']] : kind === 'smog' ? [[0, '#8f7f48'], [0.5, '#b9a45a'], [0.62, '#cdbb7a'], [1, '#cdbb7a']] : kind === 'blue' ? [[0, '#2f68c8'], [0.32, '#5f9be6'], [0.5, '#a9cdf3'], [0.62, '#e6f1fb'], [1, '#e6f1fb']] : [[0, '#9fb2cc'], [0.5, '#cfd9e8'], [0.62, '#eef2f8'], [1, '#eef2f8']];
  st.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (kind === 'night') { g.fillStyle = '#ffffff'; for (let i = 0; i < 70; i++) { const rx = (i * 2654435761 % 4096) / 4096, ry = (i * 40503 % 1000) / 1000; g.fillRect(rx * w, ry * h * 0.55, 1.6, 6); } }
});
export const Dome: React.FC<{cam: THREE.Vector3; kind?: 'blue' | 'overcast' | 'smog' | 'night'}> = ({cam, kind = 'blue'}) => {
  const geo = useMemo(() => new THREE.SphereGeometry(380, 24, 16), []);
  return <mesh geometry={geo} position={[cam.x, cam.y, cam.z]} renderOrder={-10}><meshBasicMaterial map={domeTex(kind)} side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>;
};

// ---------- clouds (periodic field so a drift offset loops forever) ----------
const CX = 200, CY = 120;
const Clouds: React.FC<{ox: number; flow: [number, number]}> = ({ox, flow}) => {
  const m = useMat();
  const g = useMemo(() => { const b = new Build(), r = R(77);
    for (let i = 0; i < 60; i++) {
      const x = -CX / 2 + r() * CX, y = -CY / 2 + r() * CY, z = r() < 0.85 ? -8 - r() * 70 : 9 + r() * 22, s = 3.2 + r() * 5;
      if (Math.abs(x) < 8 && Math.abs(y) < 5 && z > -12) continue;    // keep the hero lane clear
      for (let j = 0; j < 4; j++) b.add('c', SPHL, j === 0 ? '#e3ebf7' : '#ffffff', [x + (j - 1.5) * s * 0.7, y + (j % 2) * s * 0.25, z + (r() - 0.5) * s], [s * (0.8 + r() * 0.4), s * 0.62, s * 0.8]);
    }
    return b.geo('c'); }, []);
  const dx = ((flow[0] % CX) + CX) % CX, dy = ((flow[1] % CY) + CY) % CY;
  return <>{[0, 1].flatMap((i) => [0, 1].map((j) => <Mesh key={i + '' + j} g={g} m={m} shadow={false} pos={[ox + dx - i * CX, dy - j * CY, 0]} />))}</>;
};

// ---------- the airliner (DC-9 style, nose to +x) ----------
const PLANE_X = {noseMid: 9, midTail: -7};
function buildPlane() {
  const b = new Build(), W = '#f4f5f7', G = '#d3d9e2', BL = '#2b5f9e', RD = '#c8432a', DK = '#2a3a50', IN = '#4a3a32';
  b.cylX('mid', W, [1, 0, 0], 1.7, 16, true); b.add('mid', CYL, IN, [PLANE_X.noseMid - 0.03, 0, 0], [1.66, 0.04, 1.66], [0, 0, Math.PI / 2]); b.add('mid', CYL, IN, [PLANE_X.midTail + 0.03, 0, 0], [1.66, 0.04, 1.66], [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) { b.box('mid', BL, [1, -0.1, s * 1.71], [16, 0.22, 0.04]); b.box('mid', RD, [1, -0.33, s * 1.69], [16, 0.07, 0.04]);
    for (let i = 0; i < 14; i++) b.box('mid', DK, [-5.8 + i * 1.0, 0.5, s * 1.65], [0.34, 0.42, 0.06]);
    b.box('mid', G, [-0.6, -0.8, s * 5.6], [3.4, 0.2, 9.4], [0, -s * 0.38, 0]); b.box('mid', BL, [-0.9, -0.8, s * 10.0], [1.6, 0.21, 0.5], [0, -s * 0.38, 0]); }
  b.add('nose', SPH, W, [12.2, 0, 0], [4.8, 1.7, 1.7]); b.add('nose', CYL, IN, [PLANE_X.noseMid + 0.03, 0, 0], [1.66, 0.04, 1.66], [0, 0, Math.PI / 2]);
  for (const s of [-1, 1]) { b.box('nose', BL, [11, -0.1, s * 1.69], [4, 0.22, 0.04]); for (let i = 0; i < 3; i++) b.box('nose', DK, [14.2 + i * 0.0, 0.62, s * (1.0 - i * 0.0) * 0.0 + s * (0.55 + i * 0.4)], [0.6, 0.34, 0.5], [0, s * (0.5 + i * 0.12), 0]); }
  b.box('nose', DK, [14.7, 0.6, 0], [0.5, 0.34, 1.0]);
  b.add('tail', CYL, W, [-12.5, 0.2, 0], [1.7, 11, 1.7], [0, 0, Math.PI / 2]); b.add('tail', CYL, IN, [PLANE_X.midTail - 0.03, 0, 0], [1.66, 0.04, 1.66], [0, 0, Math.PI / 2]);
  b.box('tail', BL, [-12.5, 0.45, 0], [10.6, 0.3, 3.45], [0, 0, 0]); b.add('tail', CYL, W, [-12.5, 0.2, 0], [1.7, 11, 1.7], [0, 0, Math.PI / 2]);
  b.box('tail', BL, [-15.4, 3.6, 0], [3.4, 4.6, 0.3], [0, 0, 0.42]); b.box('tail', RD, [-16.0, 5.5, 0], [2.0, 0.9, 0.32], [0, 0, 0.42]); b.box('tail', G, [-17.0, 5.9, 0], [2.4, 0.16, 7.2]);
  for (const s of [-1, 1]) { b.cylX('tail', G, [-12.4, 0.9, s * 2.5], 0.55, 3.2); b.add('tail', CYL, DK, [-10.7, 0.9, s * 2.5], [0.5, 0.06, 0.5], [0, 0, Math.PI / 2]); b.box('tail', G, [-12.4, 0.75, s * 2.0], [1.6, 0.2, 0.7]); }
  return {nose: b.geo('nose'), mid: b.geo('mid'), tail: b.geo('tail')};
}
let PLANE_G: ReturnType<typeof buildPlane> | null = null;
export const Airliner: React.FC<{plane: NonNullable<FlightFx['plane']>; at?: V3}> = ({plane, at = [0, 0, 0]}) => {
  const m = useMat(), g = (PLANE_G ??= buildPlane()), k = plane.split ?? 0, p = plane.pitch ?? 0, sp = plane.spin ?? 0;
  const only = plane.only;
  if (only === 'tail') return <group position={at} rotation={[sp * 0.3, 0, -0.9 + sp]}><group position={[12.5, 0, 0]}><Mesh g={g.tail} m={m} /></group></group>;
  return (<group position={at} rotation={[0, 0, p]}>
    <group position={[k * 7, -k * 1.2 - k * k * 2.6, 0]} rotation={[k * 0.25, 0, -k * 0.55]}><Mesh g={g.nose} m={m} /></group>
    <group position={[0, -k * k * 1.4, 0]} rotation={[0, 0, -k * 0.06]}><Mesh g={g.mid} m={m} /></group>
    <group position={[-k * 7, -k * 1.5 - k * k * 2.2, 0]} rotation={[k * 0.2, 0, k * 0.7]}><Mesh g={g.tail} m={m} /></group>
  </group>);
};

// ---------- AIRPORT (origin 0) ----------
export const AIR = {desk: [0, 0, -0.6] as V3, clerk: [0.8, 0, -1.25] as V3, vesna: [-0.7, 0, 0.9] as V3, bag: [-1.4, 0, 0.8] as V3};
const rosterTex = (state: number) => card('roster' + state, 1024, 320, (g, w, h) => {
  g.fillStyle = '#12233b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2b234'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
  label(g, 'CREW ROSTER', w / 2, 52, 600, 56, '#f2b234');
  const rows = state === 0 ? [['VESNA', '366'], ['JANA', '367']] : [['VESNA', '367'], ['JANA', '366']];
  rows.forEach(([n, f], i) => { const y = 142 + i * 84; g.textAlign = 'left'; label(g, n, 90, y, 300, 62, '#f4ead6'); g.textAlign = 'center'; g.fillStyle = state && i === 0 ? '#ff5a3c' : '#7fe0a0'; fit(g, 'FLIGHT ' + f, 400, 60); g.textAlign = 'right'; g.fillText('FLIGHT ' + f, w - 90, y); g.textAlign = 'center'; });
});
const Air: React.FC<{fx: FlightFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('f', '#d9d1c3', [0, -0.05, -3], [26, 0.1, 15]); for (let i = -6; i < 6; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) b.box('f', '#bfb6a6', [i * 2 + 1, 0.0, -9 + j * 2.1 + 0.5 - 0.5], [2, 0.02, 2.1]);
    b.box('f', '#efe4cc', [0, 2.6, -5.1], [26, 5.2, 0.3]); b.box('f', '#2b5f9e', [0, 0.55, -4.92], [26, 1.1, 0.08]); b.box('f', '#f2b234', [0, 1.14, -4.9], [26, 0.07, 0.06]);
    for (const s of [-1, 1]) { b.box('f', '#efe4cc', [s * 13, 2.6, -2.5], [0.3, 5.2, 5.2]); b.box('f', '#5a4a3a', [s * 7.2, 2.0, -4.95], [0.3, 4.0, 0.14]); }
    b.box('f', '#12233b', [0, 2.35, -4.96], [12.4, 2.5, 0.06]); b.box('f', '#6a6a72', [0, 3.65, -4.9], [12.6, 0.14, 0.14]); b.box('f', '#6a6a72', [0, 1.05, -4.9], [12.6, 0.14, 0.14]);
    b.box('d', '#8a5a32', [0, 0.5, -0.6], [3.4, 1.0, 0.7]); b.box('d', '#3a2a24', [0, 1.03, -0.6], [3.7, 0.07, 0.9]); b.box('d', '#2b5f9e', [0, 0.5, -0.24], [3.4, 0.5, 0.03]);
    b.box('d', '#6a6a72', [-1.0, 1.12, -0.7], [0.5, 0.1, 0.4]); b.box('d', '#c8432a', [1.3, 1.1, -0.45], [0.2, 0.06, 0.2]);
    b.box('b', '#7a4a2a', [AIR.bag[0], 0.22, AIR.bag[2]], [0.5, 0.36, 0.2]); b.box('b', '#3a2a24', [AIR.bag[0], 0.45, AIR.bag[2]], [0.18, 0.05, 0.05]); b.box('b', '#a8443a', [AIR.bag[0] - 0.9, 0.2, AIR.bag[2] - 0.5], [0.45, 0.32, 0.22]);
    for (const x of [-4.5, -3.2, 3.2, 4.5]) { b.add('d', CYL, '#9a9aa4', [x, 0.5, 1.8], [0.035, 1.0, 0.035]); b.box('d', '#c8432a', [x, 1.0, 1.8], [0.08, 0.08, 0.08]); }
    b.box('d', '#c8432a', [-3.85, 0.95, 1.8], [1.2, 0.04, 0.03]); b.box('d', '#c8432a', [3.85, 0.95, 1.8], [1.2, 0.04, 0.03]);
  }, ['f', 'd', 'b']);
  const view = card('airview', 1024, 400, (g, w, h) => { const sk = g.createLinearGradient(0, 0, 0, h * 0.6); sk.addColorStop(0, '#5f9be6'); sk.addColorStop(1, '#d6e8f8'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
    g.fillStyle = '#7a8a64'; g.fillRect(0, h * 0.6, w, h * 0.4); g.fillStyle = '#6a6e78'; g.fillRect(0, h * 0.7, w, h * 0.16); g.fillStyle = '#f4f4f4'; for (let x = 20; x < w; x += 110) g.fillRect(x, h * 0.77, 60, 6);
    g.fillStyle = '#f4f5f7'; g.beginPath(); g.ellipse(640, h * 0.58, 190, 40, 0, 0, 7); g.fill(); g.fillStyle = '#2b5f9e'; g.fillRect(470, h * 0.575, 340, 9); g.beginPath(); g.moveTo(480, h * 0.57); g.lineTo(430, h * 0.38); g.lineTo(500, h * 0.38); g.lineTo(540, h * 0.57); g.fill();
    g.fillStyle = '#d3d9e2'; g.beginPath(); g.moveTo(600, h * 0.6); g.lineTo(700, h * 0.6); g.lineTo(640, h * 0.76); g.lineTo(580, h * 0.76); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(170, 90, 90, 30, 0, 0, 7); g.ellipse(880, 70, 110, 34, 0, 0, 7); g.fill(); });
  const sign = card('jatdesk', 512, 128, (g, w, h) => { g.fillStyle = '#f4ead6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2b5f9e'; g.fillRect(0, 0, 150, h); label(g, 'JAT', 75, h / 2, 130, 70, '#f4ead6'); label(g, 'CHECK-IN', 330, h / 2, 330, 64); });
  const tk = card('ticket367', 256, 128, (g, w, h) => { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8432a'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8); label(g, 'FLIGHT', w / 2, 36, 180, 36); label(g, '367', w / 2, 88, 190, 70, '#c8432a'); });
  const mis = card('mistake', 512, 192, (g, w, h) => { g.save(); g.translate(w / 2, h / 2); g.rotate(-0.12); g.strokeStyle = '#d02020'; g.fillStyle = '#d02020'; g.lineWidth = 16; g.strokeRect(-230, -70, 460, 140); fit(g, 'MISTAKE', 420, 110); g.fillText('MISTAKE', 0, 6); g.restore(); });
  const ck = card('check', 256, 256, (g, w, h) => { g.strokeStyle = '#2faa5a'; g.lineWidth = 38; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(40, 140); g.lineTo(100, 200); g.lineTo(216, 56); g.stroke(); });
  const st = (fx.roster ?? 0) > 0.5 ? 1 : 0, tp = pop(fx.ticket ?? 0), mp = pop(fx.mistake ?? 0), cp = pop(fx.check ?? 0);
  return (<group position={[O.air, 0, 0]}>
    <Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.d} m={m} /><Mesh g={G.b} m={m} />
    <Q tex={view} pos={[0, 2.35, -4.92]} size={[12.2, 2.4]} />
    <Q tex={sign} pos={[0, 0.5, -0.2]} size={[1.6, 0.4]} rot={[0, 0, 0]} />
    <Q tex={rosterTex(st)} pos={[0, 3.35, -4.8]} size={[4.0, 1.25]} sc={st && (fx.roster ?? 0) < 0.7 ? 1 + 0.05 * Math.sin((fx.roster ?? 0) * 40) : 1} />
    {(fx.ticket ?? 0) > 0 && <Q tex={tk} pos={[-0.3, 1.1, -0.35]} size={[0.5, 0.25]} rot={[-1.2, 0, 0.1]} sc={tp} />}
    {(fx.mistake ?? 0) > 0 && <Q tex={mis} pos={[0, 3.35, -4.74]} size={[3.2, 1.2]} sc={mp} />}
    {(fx.check ?? 0) > 0 && <Q tex={ck} pos={[1.55, 3.3, -4.72]} size={[0.9, 0.9]} sc={cp} lit />}
  </group>);
};

// ---------- CABIN (origin 450): cutaway, far wall + seats, torn open at +x ----------
export const CAB = {seats: [-6.6, -5.1, -3.6, -2.1, -0.6, 0.9, 2.4, 3.9] as number[], seatZ: -0.95, end: 8.2, cart: [6.2, 0, 0.0] as V3};
const Cabin: React.FC<{fx: FlightFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('f', '#7d7068', [0, -0.05, 0], [17.6, 0.1, 3.6]); b.box('f', '#a8443a', [0, 0.012, 0.35], [17.4, 0.02, 1.0]);
    b.box('w', '#efe4cc', [-0.3, 1.3, -1.72], [17.4, 2.6, 0.2]); b.box('w', '#e6dccb', [-0.3, 2.45, -1.5], [17.4, 0.5, 0.7], [0.0, 0, 0]);
    for (let i = 0; i < 12; i++) { b.box('w', '#d8d0c0', [-7.6 + i * 1.4, 1.25, -1.6], [0.62, 0.68, 0.05]); b.box('w', '#9fc4f0', [-7.6 + i * 1.4, 1.25, -1.57], [0.46, 0.52, 0.04]); }
    b.box('w', '#efe4cc', [-9.0, 1.3, 0], [0.2, 2.6, 3.6]); b.box('w', '#a8443a', [-8.85, 1.2, 0.2], [0.05, 2.0, 1.2]); b.box('w', '#2b5f9e', [-8.85, 2.35, 0.2], [0.06, 0.25, 1.3]);
    for (const x of CAB.seats) { b.box('s', '#2b5f9e', [x, 0.4, CAB.seatZ], [0.62, 0.12, 0.55]); b.box('s', '#2b5f9e', [x, 0.9, CAB.seatZ - 0.32], [0.62, 0.95, 0.12]); b.box('s', '#f4ead6', [x, 1.3, CAB.seatZ - 0.24], [0.44, 0.22, 0.05]); b.box('s', '#1f4676', [x, 0.2, CAB.seatZ], [0.14, 0.4, 0.14]); }
    for (let k = 0; k < 6; k++) { const r = R(k * 9 + 3)(); b.box('t', '#4a3a32', [8.3 + r * 0.5, 0.2 + k * 0.42, -1.2 + (k % 3) * 1.1], [0.35 + r * 0.4, 0.12, 0.5], [0, 0, 0.5 + r]); }
    b.box('t', '#efe4cc', [8.2, 1.9, -1.7], [0.9, 1.4, 0.2], [0, 0, 0.3]); b.box('t', '#d8d0c0', [8.4, 2.5, -1.4], [0.7, 0.35, 0.5], [0, 0, 0.7]);
  }, ['f', 'w', 's', 't']);
  const cart = useBuilt((b) => { b.box('c', '#c9ced6', [0, 0.5, 0], [0.5, 0.9, 0.42]); for (let i = 0; i < 4; i++) b.box('c', '#8a919c', [0.26, 0.2 + i * 0.2, 0], [0.02, 0.012, 0.36]); b.box('c', '#e8ecf2', [0, 0.98, 0], [0.54, 0.05, 0.46]); b.box('c', '#c8432a', [0, 1.06, 0.05], [0.18, 0.12, 0.18]);
    b.box('c', '#8a919c', [-0.28, 1.1, 0], [0.04, 0.4, 0.36]); for (const x of [-0.18, 0.18]) for (const z of [-0.17, 0.17]) b.add('c', CYL, '#2a2a30', [x, 0.07, z], [0.07, 0.04, 0.07], [Math.PI / 2, 0, 0]); }, ['c']);
  const junk = useMemo(() => { const b = new Build(), r = R(5); for (let i = 0; i < 16; i++) b.box('j', ['#f4ead6', '#c8432a', '#2b5f9e', '#f2b234', '#8a5a32'][i % 5], [(r() - 0.5) * 3, 0, 0], [0.18 + r() * 0.15, 0.1 + r() * 0.1, 0.2], [r() * 3, r() * 3, r() * 3]); return b.geo('j'); }, []);
  const k = fx.suck ?? 0, ct = fx.cartX ?? CAB.cart[0], tilt = fx.cartTilt ?? 0;
  return (<group position={[O.cab, 0, 0]}>
    <Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.w} m={m} /><Mesh g={G.s} m={m} />{(fx.torn ?? 1) > 0 && <Mesh g={G.t} m={m} />}
    <group position={[ct, 0, 0.0]} rotation={[0, 0, tilt]}><Mesh g={cart.c} m={m} /></group>
    {k > 0 && <Mesh g={junk} m={m} shadow={false} pos={[-3 + k * k * 18, 0.5 + k * 1.2, -0.1 + Math.sin(k * 9) * 0.3]} rot={[k * 8, k * 5, 0]} />}
  </group>);
};

// ---------- BAGGAGE HOLD (origin 600) ----------
export const HOLD = {bomb: [0.2, 0.95, -0.9] as V3};
const Hold: React.FC<{fx: FlightFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    const r = R(11); b.box('f', '#6e737d', [0, -0.05, -0.5], [11, 0.1, 6]); b.box('w', '#8a8f99', [0, 1.6, -3.1], [11, 3.2, 0.2]); for (let i = -5; i <= 5; i++) b.box('w', '#767b86', [i * 0.95, 1.6, -2.98], [0.12, 3.2, 0.08]);
    b.box('w', '#7a7f89', [-5.5, 1.6, -0.5], [0.2, 3.2, 6]); b.box('w', '#7a7f89', [5.5, 1.6, -0.5], [0.2, 3.2, 6]); b.box('w', '#e0b030', [0, 0.14, -2.9], [11, 0.2, 0.06]);
    const C = ['#a8443a', '#2b5f9e', '#7a4a2a', '#3f7a58', '#c89a3a', '#5a4a6a'];
    for (let i = 0; i < 18; i++) { const col = i % 6, row = Math.floor(i / 6), x = -3.4 + (i % 6) * 1.2 + (r() - 0.5) * 0.2, z = -2.2 + row * 0.15, h = 0.5 + r() * 0.3, y = h / 2; b.box('b', C[(i + row) % 6], [x, y, z], [0.9 + r() * 0.2, h, 0.55]); b.box('b', '#2a2018', [x, h + 0.02, z], [0.22, 0.05, 0.06]); if (r() < 0.5) b.box('b', C[(i + 2) % 6], [x + 0.1, h + 0.28, z], [0.7, 0.45, 0.5]); }
    for (const x of [-1.6, 1.6]) { b.box('b', '#7a4a2a', [x, 0.3, -0.3], [0.9, 0.6, 0.5]); b.box('b', '#2a2018', [x, 0.62, -0.3], [0.2, 0.05, 0.06]); }
    b.box('b', '#2b5f9e', [HOLD.bomb[0], 0.4, HOLD.bomb[2]], [1.1, 0.8, 0.6]);
  }, ['f', 'w', 'b']);
  const k = fx.blast ?? 0, fz = fx.fuse ?? 0, rr = R(21);
  const sparks = useMemo(() => Array.from({length: 10}, () => [rr() * 6.28, 0.4 + rr() * 0.8, rr()] as V3), []);
  return (<group position={[O.hold, 0, 0]}>
    <Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.w} m={m} /><Mesh g={G.b} m={m} />
    {k <= 0 && <group position={HOLD.bomb}>
      <mesh castShadow scale={0.3} geometry={SPH}><primitive object={lookToon({color: '#1c1c24'}, 1)} attach="material" /></mesh>
      <mesh position={[0, 0.34, 0]} scale={[0.07, 0.12, 0.07]} geometry={CYL}><primitive object={lookToon({color: '#6a5a40'})} attach="material" /></mesh>
      <mesh position={[0.04, 0.5, 0]} rotation={[0, 0, -0.5]} scale={[0.02, 0.22, 0.02]} geometry={CYL}><primitive object={lookToon({color: '#c8a050'})} attach="material" /></mesh>
      <mesh position={[0.14, 0.62, 0]} scale={0.07 + 0.03 * Math.sin(fz * 60)} geometry={SPH}><meshBasicMaterial color="#ffb02a" fog={false} /></mesh>
    </group>}
    {k > 0 && <group position={HOLD.bomb}>
      <mesh scale={0.4 + 1.9 * ease(k)} geometry={SPH}><meshBasicMaterial color={k < 0.35 ? '#fff4c8' : '#ff9a2a'} transparent opacity={1 - 0.75 * ease((k - 0.3) / 0.7)} fog={false} /></mesh>
      <mesh scale={0.2 + 1.2 * ease(k)} geometry={SPH}><meshBasicMaterial color="#fff9e0" transparent opacity={1 - ease(k * 1.4)} fog={false} /></mesh>
      {sparks.map((s, i) => <mesh key={i} position={[Math.cos(s[0]) * s[1] * 7 * ease(k), Math.abs(Math.sin(s[0] * 2)) * 4 * ease(k) * s[1] + 0.3, Math.sin(s[0]) * s[1] * 3 * ease(k)]} rotation={[k * 9 + i, k * 7, 0]} scale={[0.3, 0.2, 0.22]} geometry={BOX}><meshBasicMaterial color={['#c8432a', '#f2b234', '#2b5f9e', '#3a2a24'][i % 4]} fog={false} /></mesh>)}
    </group>}
  </group>);
};

// ---------- SNOW FOREST (origin 750) ----------
export const SNOW = {tail: [0, 0.95, -2.6] as V3, tailRot: -0.2, cut: [5.4, 0, -2.6] as V3, vesna: [4.0, 0, 1.0] as V3, branches: [3.6, 2.6, -2.2] as V3};
const Snow: React.FC<{fx: FlightFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('g', '#f1f5fd', [0, -0.25, 0], [220, 0.5, 220]);
    const r = R(31); for (let i = 0; i < 26; i++) b.add('g', SPH, i % 2 ? '#e4ebf8' : '#f8fbff', [(r() - 0.5) * 60, -0.3, -4 - r() * 40], [3 + r() * 5, 0.5 + r() * 0.8, 2 + r() * 3]);
    for (let i = 0; i < 70; i++) {
      const x = (r() - 0.5) * 90, z = -9 - r() * 45 + (r() < 0.25 ? 50 : 0), h = 4 + r() * 4.5; if (z > -7 && z < 9 && Math.abs(x) < 11) continue;
      b.add('t', CYL, '#5a3a2a', [x, 0.9, z], [0.22, 1.8, 0.22]);
      for (let j = 0; j < 4; j++) { const rad = (1.9 - j * 0.38) * (h / 6), y = 1.5 + j * h * 0.2; b.add('t', CONE, '#2e5a46', [x, y + h * 0.14, z], [rad, h * 0.3, rad]); b.add('t', CONE, '#f4f8ff', [x, y + h * 0.2, z], [rad * 0.78, h * 0.18, rad * 0.78]); }
    }
    for (let i = 0; i < 6; i++) b.add('g', CONE, '#dfe8f6', [-70 + i * 26, 18, -110 - (i % 2) * 20], [26, 38, 26]);
    // broken trees along the crash lane + snapped branches
    for (const [x, z] of [[-3.2, -4.8], [1.2, -5.6], [6.8, -4.4]] as [number, number][]) { b.add('t', CYL, '#5a3a2a', [x, 2.2, z], [0.24, 4.4, 0.24], [0, 0, 0.18]); b.add('t', CONE, '#2e5a46', [x - 0.4, 4.0, z], [1.2, 2.2, 1.2], [0, 0, 0.18]); b.add('t', CONE, '#f4f8ff', [x - 0.4, 4.4, z], [0.95, 1.4, 0.95], [0, 0, 0.18]); }
    for (let i = 0; i < 9; i++) b.box('t', '#2e5a46', [SNOW.branches[0] + (r() - 0.5) * 3, 1.6 + r() * 1.8, SNOW.branches[2] + (r() - 0.5) * 1.4], [1.1, 0.12, 0.5], [r(), r() * 3, r() - 0.5]);
  }, ['g', 't']);
  const flakes = useMemo(() => { const b = new Build(), r = R(41); for (let i = 0; i < 90; i++) b.add('s', SPHL, '#ffffff', [(r() - 0.5) * 26, r() * 9, -8 + r() * 18], [0.045, 0.045, 0.045]); return b.geo('s'); }, []);
  const fm = useMemo(() => new THREE.MeshBasicMaterial({color: '#ffffff', fog: false}), []);
  const tail = (PLANE_G ??= buildPlane()).tail, k = ease(fx.crash ?? 1), kk = cl(fx.crash ?? 1);
  const px = -34 + (SNOW.tail[0] + 34) * k, py = 22 + (SNOW.tail[1] - 22) * (kk < 0.7 ? ease(kk / 0.7) * 0.92 : 0.92 + 0.08 * ease((kk - 0.7) / 0.3)), rz = -0.7 + (SNOW.tailRot + 0.7) * k;
  const pf = fx.puff ?? 0;
  return (<group position={[O.snow, 0, 0]}>
    <Mesh g={G.g} m={m} shadow={false} /><Mesh g={G.t} m={m} />
    <group position={[px, py, SNOW.tail[2]]} rotation={[0, 0, rz]}><group position={[12.5 - 6, 0, 0]}><Mesh g={tail} m={m} /></group></group>
    <Mesh g={flakes} m={fm as any} shadow={false} pos={[0, -((f * 0.045) % 9), 0]} /><Mesh g={flakes} m={fm as any} shadow={false} pos={[0, 9 - ((f * 0.045) % 9), 0]} />
    {pf > 0 && [0, 1, 2, 3, 4, 5, 6].map((i) => <mesh key={i} position={[SNOW.cut[0] - 1.4 + Math.cos(i * 1.9) * 2.4 * ease(pf), 0.6 + ease(pf) * (1 + (i % 3)), SNOW.cut[2] + Math.sin(i * 1.9) * 1.6 * ease(pf)]} scale={(0.5 + (i % 3) * 0.3) * (0.5 + 1.6 * ease(pf))} geometry={SPH}><meshBasicMaterial color="#ffffff" transparent opacity={1 - 0.8 * ease(pf)} fog={false} /></mesh>)}
  </group>);
};

// ---------- HOSPITAL (origin 900) ----------
export const HOSP = {bed: [0, 0.18, -1.35] as V3, nurse: [-1.9, 0, -0.4] as V3, doctor: [1.9, 0, -0.5] as V3, monitor: [1.25, 1.05, -2.0] as V3};
const calTex = (d: number) => card('cal' + d, 256, 320, (g, w, h) => { g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8432a'; g.fillRect(0, 0, w, 70); label(g, 'DAYS', w / 2, 36, 200, 50, '#f6f1e4'); label(g, String(d), w / 2, 190, 200, 130); });
const ecgTex = () => card('ecg', 512, 256, (g, w, h) => { g.fillStyle = '#06140e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3cff8a'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 150); for (let x = 0; x < w; x += 128) { g.lineTo(x + 30, 150); g.lineTo(x + 45, 130); g.lineTo(x + 58, 170); g.lineTo(x + 70, 40); g.lineTo(x + 84, 200); g.lineTo(x + 98, 150); g.lineTo(x + 128, 150); } g.stroke(); });
const Hosp: React.FC<{fx: FlightFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('f', '#cfe0d4', [0, -0.05, -0.6], [11, 0.1, 6.4]); b.box('w', '#e8f0ec', [0, 1.7, -3.3], [11, 3.4, 0.2]); b.box('w', '#9ec4b8', [0, 0.55, -3.18], [11, 1.1, 0.06]); b.box('w', '#e8f0ec', [-5.4, 1.7, -0.6], [0.2, 3.4, 6.4]); b.box('w', '#e8f0ec', [5.4, 1.7, -0.6], [0.2, 3.4, 6.4]);
    b.box('w', '#f4f8f6', [-2.4, 1.9, -3.14], [2.4, 1.9, 0.08]); b.box('w', '#c8d4cc', [-2.4, 2.9, -3.1], [2.6, 0.12, 0.12]);
    b.box('b', '#e6e9ee', [0, 0.42, -1.5], [1.25, 0.16, 2.5]); b.box('b', '#9a9aa4', [0, 0.28, -1.5], [1.25, 0.1, 2.5]); b.box('b', '#6a7a8a', [0, 0.6, -1.5], [1.1, 0.22, 2.35]);
    b.box('b', '#6a7a8a', [0, 0.9, -2.72], [1.35, 1.1, 0.1]); for (const x of [-0.6, 0.6]) for (const z of [-2.65, -0.4]) b.add('b', CYL, '#7a7a84', [x, 0.12, z], [0.04, 0.24, 0.04]);
    b.box('b', '#f2f6fb', [0, 0.78, -2.32], [0.72, 0.22, 0.38]); b.box('b', '#f2f6fb', [0, 0.84, -0.6], [1.15, 0.2, 0.95]); b.box('b', '#2b5f9e', [0, 0.95, -0.12], [1.15, 0.05, 0.16]);
    b.box('b', '#fbfdff', [-0.28, 0.97, -0.2], [0.24, 0.2, 0.62], [0.12, 0, 0]);
    b.add('b', CYL, '#9a9aa4', [-0.95, 0.9, -2.2], [0.03, 1.8, 0.03]); b.box('b', '#9ec4f0', [-0.95, 1.55, -2.18], [0.14, 0.34, 0.07]); b.box('b', '#9a9aa4', [-0.95, 0.04, -2.2], [0.5, 0.05, 0.5]);
    b.box('b', '#4a4a54', [HOSP.monitor[0], 0.5, HOSP.monitor[2]], [0.6, 1.0, 0.5]); b.box('b', '#2a2a30', [HOSP.monitor[0], HOSP.monitor[1] + 0.25, HOSP.monitor[2] + 0.02], [0.66, 0.5, 0.14]);
    b.box('b', '#e0d8c0', [3.8, 0.5, -2.6], [1.3, 1.0, 0.6]); b.box('b', '#8aa8c0', [-4.2, 0.55, -2.6], [0.9, 1.1, 0.5]);
  }, ['f', 'w', 'b']);
  const snowV = card('winsnow', 512, 384, (g, w, h) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#bcd0e8'); s.addColorStop(1, '#f4f8ff'); g.fillStyle = s; g.fillRect(0, 0, w, h); g.fillStyle = '#2e5a46'; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(30 + i * 56, h); g.lineTo(60 + i * 56, 150 + (i % 3) * 30); g.lineTo(90 + i * 56, h); g.fill(); } g.fillStyle = '#fff'; for (let i = 0; i < 70; i++) g.fillRect((i * 83) % w, (i * 47) % h, 4, 4); });
  const days = Math.min(4, Math.floor((fx.days ?? 0) * 5)), dayN = [1, 3, 6, 9, 12][days], bp = ((fx.beat ?? 0) * 1.1) % 1;
  return (<group position={[O.hosp, 0, 0]}>
    <Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.w} m={m} /><Mesh g={G.b} m={m} />
    <Q tex={snowV} pos={[-2.4, 1.9, -3.08]} size={[2.2, 1.7]} />
    <Q tex={calTex(dayN)} pos={[-4.0, 1.9, -3.18]} size={[0.62, 0.78]} />
    <Q tex={ecgTex()} pos={[HOSP.monitor[0], HOSP.monitor[1] + 0.25, HOSP.monitor[2] + 0.1]} size={[0.56, 0.4]} lit />
    <mesh position={[HOSP.monitor[0] - 0.28 + bp * 0.56, HOSP.monitor[1] + 0.2, HOSP.monitor[2] + 0.11]} scale={[0.035, 0.4, 0.01]} geometry={BOX}><meshBasicMaterial color="#d8ffe6" fog={false} /></mesh>
  </group>);
};

// ---------- RECORD STAGE (origin 1050) ----------
export const STAGE = {podium: [1.7, 0, -0.5] as V3, vesna: [-0.4, 0, 0.8] as V3, board: [-2.2, 2.0, -2.9] as V3};
const Stage: React.FC<{fx: FlightFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('f', '#4a3226', [0, -0.05, -0.5], [14, 0.1, 8]); b.box('f', '#c8432a', [0, 0.012, 0.8], [6.4, 0.02, 5]);
    b.box('w', '#8a1f2a', [0, 3, -3.5], [14, 6, 0.3]); for (let x = -6.8; x < 7; x += 0.7) b.box('w', '#6a1620', [x, 3, -3.3], [0.2, 6, 0.1]);
    b.box('w', '#f2b234', [0, 5.6, -3.2], [14, 0.4, 0.2]);
    const [px, , pz] = STAGE.podium; b.box('p', '#3a2a24', [px, 0.55, pz], [0.8, 1.1, 0.55]); b.box('p', '#3e2418', [px, 1.12, pz], [0.9, 0.07, 0.65]); b.box('p', '#f2b234', [px, 0.7, pz + 0.28], [0.55, 0.3, 0.02]);
    for (const s of [-1, 1]) b.add('p', CYL, '#6a5a40', [STAGE.board[0] + s * 1.0, 0.9, STAGE.board[2] - 0.1], [0.04, 1.8, 0.04]);
  }, ['f', 'w', 'p']);
  const cert = card('cert', 768, 512, (g, w, h) => { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2b234'; g.lineWidth = 22; g.strokeRect(16, 16, w - 32, h - 32); g.strokeStyle = INK; g.lineWidth = 5; g.strokeRect(40, 40, w - 80, h - 80);
    label(g, 'WORLD RECORD', w / 2, 120, 560, 96, '#7a1620'); label(g, 'SURVIVING A FALL', w / 2, 230, 560, 62); label(g, 'WITHOUT A PARACHUTE', w / 2, 300, 600, 62); label(g, 'VESNA VULOVIC', w / 2, 410, 520, 64, '#2b5f9e'); });
  const tp = pop(fx.trophy ?? 0), cp = pop(fx.cert ?? 0), [px, , pz] = STAGE.podium;
  return (<group position={[O.stage, 0, 0]}>
    <Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.w} m={m} /><Mesh g={G.p} m={m} />
    <Q tex={cert} pos={STAGE.board} size={[2.4, 1.6]} sc={cp} />
    {(fx.trophy ?? 0) > 0 && <group position={[px, 1.16, pz]} scale={tp}>
      <mesh position={[0, 0.06, 0]} scale={[0.16, 0.06, 0.16]} geometry={CYL} castShadow><primitive object={lookToon({color: '#3e2418'})} attach="material" /></mesh>
      <mesh position={[0, 0.17, 0]} scale={[0.04, 0.18, 0.04]} geometry={CYL} castShadow><primitive object={lookToon({color: '#e8b830'}, 1)} attach="material" /></mesh>
      <mesh position={[0, 0.4, 0]} scale={[0.17, 0.26, 0.17]} geometry={SPH} castShadow><primitive object={lookToon({color: '#f2c840'}, 1.5)} attach="material" /></mesh>
    </group>}
  </group>);
};

// ---------- the whole flight set ----------
export const FlightSet: React.FC<{f: number; fx: FlightFx; cam: THREE.Vector3}> = ({f, fx, cam}) => {
  const flow = fx.flow ?? [0, 0];
  return (<>
    <Dome cam={cam} kind={fx.dome ?? 'blue'} />
    {fx.scene === 'air' && <Air fx={fx} f={f} />}
    {(fx.scene === 'sky' || fx.scene === 'jet') && <Clouds ox={O[fx.scene]} flow={flow} />}
    {fx.scene === 'jet' && fx.plane && <Airliner plane={fx.plane} at={[O.jet, 0, 0]} />}
    {fx.scene === 'cab' && <Cabin fx={fx} f={f} />}
    {fx.scene === 'hold' && <Hold fx={fx} f={f} />}
    {fx.scene === 'snow' && <Snow fx={fx} f={f} />}
    {fx.scene === 'hosp' && <Hosp fx={fx} f={f} />}
    {fx.scene === 'stage' && <Stage fx={fx} f={f} />}
  </>);
};
