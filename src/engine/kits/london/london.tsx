// ENGINE kit "london" (engine v4): 1814 London - the Horse Shoe Brewery street, the brewery floor with the giant vat, a courtroom and
// the Dominion Theatre front. Same language as the other kits (flat toon solids with vertex colours, painted cards, ink outlines).
// Scenes sit 150 m apart along x; stage().fx.scene picks the one drawn.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../look/look';
import {Dome} from '../flight/flight';

export type V3 = [number, number, number];
export const O = {street: 0, inner: 150, court: 300, theatre: 450, hearth: 600, parl: 750, office: 900, lab: 1050, award: 1200, study: 1350, night: 1500, field: 1650, mark2: 1800};
export type Scene = keyof typeof O;
export type LondonFx = {scene: Scene; hoop?: number; burst?: number; note?: number; flood?: number; pool?: number; hats?: number; stamp?: number; blame?: number; gavel?: number; marquee?: number; innerBeer?: number;
  fog?: number; smoke?: number; wind?: number; num?: number; day?: number; noSign?: boolean; dome?: 'overcast' | 'smog' | 'blue' | 'night'; comets?: {x: number; y: number; z: number; s?: number; rot?: number}[]; orbit?: number; flame?: number; fire?: number; act?: number; panel?: number; err?: number;
  tag?: string; board?: string; dish?: number; cards?: {t: string; k: number; x: number; y: number; z: number; w: number; h: number; r?: number}[]};
const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t: number) => { t = cl(t); return t * t * (3 - 2 * t); };
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };
const R = (s: number) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);

const CARDS: Record<string, THREE.Texture> = {};
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  if (CARDS[key]) return CARDS[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return (CARDS[key] = t);
}
const label = (g: CanvasRenderingContext2D, txt: string, x: number, y: number, maxW: number, size: number, col = INK) => { let s = size; do { g.font = `900 ${s}px ${FONT}`; s -= 2; } while (g.measureText(txt).width > maxW && s > 10); g.fillStyle = col; g.fillText(txt, x, y); };

const CONE = new THREE.ConeGeometry(1, 1, 14), BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 20), SPH = new THREE.SphereGeometry(1, 12, 9), SPHL = new THREE.SphereGeometry(1, 9, 6);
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
  geo(k: string) { return mergeGeometries(this.B[k])!; }
}
const useMat = () => useMemo(() => lookToon({vertexColors: true}), []);
const useBuilt = (fn: (b: Build) => void, keys: string[]) => useMemo(() => { const b = new Build(); fn(b); return Object.fromEntries(keys.map((k) => [k, b.geo(k)])) as Record<string, THREE.BufferGeometry>; }, []);   // eslint-disable-line
const Mesh: React.FC<{g: THREE.BufferGeometry; m: THREE.Material; shadow?: boolean; pos?: V3; rot?: V3}> = ({g, m, shadow = true, pos, rot}) => <mesh geometry={g} material={m} castShadow={shadow} receiveShadow position={pos} rotation={rot} frustumCulled={false} />;
const Q: React.FC<{tex: THREE.Texture; pos: V3; size: [number, number]; rot?: V3; sc?: number; lit?: boolean}> = ({tex, pos, size, rot = [0, 0, 0], sc = 1, lit}) =>
  <mesh geometry={PLANE} position={pos} rotation={rot} scale={[size[0] * sc, size[1] * sc, 1]} receiveShadow>{lit ? <meshBasicMaterial map={tex} toneMapped={false} /> : <primitive object={lookToon({map: tex})} attach="material" />}</mesh>;
const Solid: React.FC<{geo: THREE.BufferGeometry; col: string; pos: V3; sc: V3; rot?: V3; shadow?: boolean}> = ({geo, col, pos, sc, rot, shadow = true}) => <mesh geometry={geo} position={pos} scale={sc} rotation={rot} castShadow={shadow} receiveShadow><primitive object={lookToon({color: col})} attach="material" /></mesh>;
const BEER = '#b8741f', FOAM = '#f6e7b8';

// ---------- STREET (origin 0) ----------
export const STREET = {door: [-2.5, 0, -5.4] as V3, sign: [-2.5, 5.6, -4.8] as V3, wall: [-6.4, 0, -3.6] as V3};
const Street: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    const r = R(7);
    b.box('g', '#8a8478', [0, -0.1, 0], [70, 0.2, 40]); for (let i = -14; i < 14; i++) b.box('g', '#6f6a60', [i * 2.5 + 0.7, 0.01, 0.5], [0.06, 0.02, 40]); for (let j = 0; j < 12; j++) b.box('g', '#6f6a60', [0, 0.01, -9 + j * 2.4], [70, 0.02, 0.06]);
    b.box('g', '#a8a296', [0, 0.06, -4.6], [70, 0.12, 2.0]);
    for (let i = 0; i < 9; i++) { const x = -22 + i * 5.5; if (Math.abs(x + 2.5) < 7) continue; const h = 5.5 + r() * 3; b.box('h', ['#a8624a', '#8a5a44', '#b8a07a', '#9a6a54'][i % 4], [x, h / 2, -7.8], [5.2, h, 3.2]); b.box('h', '#4a3a34', [x, h + 0.25, -7.8], [5.5, 0.5, 3.4]);
      for (let k = 0; k < 2; k++) for (let j = 0; j < 2; j++) b.box('h', '#2a3a50', [x - 1.2 + k * 2.4, 1.8 + j * 2.4, -6.18], [0.9, 1.3, 0.08]); b.box('h', '#4a3a34', [x + 1.0, h + 1.0, -7.8], [0.7, 1.6, 0.7]); }
    b.box('b', '#8a4a3a', [-2.5, 4.5, -7.2], [10.5, 9, 3.6]); b.box('b', '#6a3a2e', [-2.5, 9.2, -7.2], [11, 0.6, 4]); b.box('b', '#1c1410', [STREET.door[0], 1.6, -5.35], [2.6, 3.2, 0.2]); b.box('b', '#6a3a2e', [STREET.door[0], 3.35, -5.3], [3.0, 0.3, 0.3]);
    for (const x of [-6.3, -4.4, -0.6, 1.3]) for (const y of [2.0, 5.3, 7.2]) b.box('b', '#2a3a50', [x, y, -5.38], [0.9, 1.3, 0.08]);
    b.box('b', '#7a4a3a', [-8.4, 7, -7.2], [1.3, 14, 1.3]); b.box('b', '#5a3a2e', [-8.4, 14.1, -7.2], [1.7, 0.4, 1.7]);
    for (const x of [-9.5, 5.5]) { b.add('l', CYL, '#2a2a30', [x, 1.8, -3.6], [0.07, 3.6, 0.07]); b.box('l', '#f2b234', [x, 3.8, -3.6], [0.4, 0.5, 0.4]); }
    for (let i = 0; i < 6; i++) { const x = -5.9 + (i % 3) * 0.75, y = 0.35 + Math.floor(i / 3) * 0.7; b.add('l', CYL, '#7a4a2a', [x, y, -4.0], [0.34, 0.66, 0.34]); b.add('l', CYL, '#2a2a30', [x, y + 0.2, -4.0], [0.355, 0.05, 0.355]); b.add('l', CYL, '#2a2a30', [x, y - 0.2, -4.0], [0.355, 0.05, 0.355]); }
  }, ['g', 'h', 'b', 'l']);
  const sign = card('breweryfront', 768, 192, (g, w, h) => { g.fillStyle = '#16233a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2b234'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); label(g, 'MEUX & CO', w / 2, 62, 520, 70, '#f2b234'); label(g, 'HORSE SHOE BREWERY', w / 2, 140, 680, 58, '#f4ead6'); });
  const yr = card('year1814', 512, 160, (g, w, h) => { g.fillStyle = '#f4ead6'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); label(g, 'LONDON, 1814', w / 2, h / 2, 440, 78); });
  const flood = fx.flood ?? 0, pool = fx.pool ?? 0, len = flood * 26, hWave = flood > 0 && flood < 1 ? 1.35 - 0.7 * flood : 0, poolH = 0.18 + 0.32 * pool, show = flood > 0;
  const hr = R(3), hats = useMemo(() => Array.from({length: 8}, (_, i) => [-1.5 + i * 2.0 + hr() * 0.5, 0.6 + hr() * 3.2, hr() * 0.6] as V3), []);
  const hk = fx.hats ?? 0;
  return (<group position={[O.street, 0, 0]}>
    <Mesh g={G.g} m={m} shadow={false} /><Mesh g={G.h} m={m} /><Mesh g={G.b} m={m} /><Mesh g={G.l} m={m} />
    {!fx.noSign && !fx.board && <Q tex={sign} pos={[STREET.sign[0], 4.35, -5.3]} size={[6.2, 1.55]} />}
    {!fx.noSign && !fx.board && !fx.tag && <Q tex={yr} pos={[-9.4, 2.3, -3.9]} size={[3.2, 1.0]} rot={[0, 0.35, 0]} sc={f < 140 ? 1 : 0} />}
    {fx.noSign && !fx.board && <SmogFx fx={fx} f={f} />}
    {fx.board && <Q tex={textCard(fx.board, '#16233a', '#f2b234')} pos={[STREET.sign[0], 4.35, -5.3]} size={[6.2, 1.55]} />}
    {fx.tag && <Q tex={textCard(fx.tag, '#f4ead6', '#241726')} pos={[0.2, 3.5, 0.8]} size={[3.4, 1.1]} />}
    {show && <group>
      <mesh position={[-3.2 + len / 2, (hWave || poolH) / 2, 1.6]} scale={[Math.max(0.01, len), hWave || poolH, 7.8]} geometry={BOX} castShadow receiveShadow><primitive object={lookToon({color: BEER}, 1)} attach="material" /></mesh>
      {Array.from({length: 18}, (_, i) => { const x = -3 + ((i * 7.3) % 1) * 0 + (i / 18) * len, z = -1.8 + ((i * 37) % 11) / 11 * 7.4; return i / 18 * len > 0.4 && <mesh key={'fm' + i} position={[x, (hWave || poolH) + 0.04, z]} scale={[0.34, 0.07, 0.34]} geometry={SPH}><meshBasicMaterial color={FOAM} fog={false} /></mesh>; })}
      {hWave > 0 && [0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[-3.2 + len + 0.1, hWave * 0.65 + Math.sin(f * 0.7 + i) * 0.08, -1.7 + i * 1.5]} scale={[0.9, hWave * 0.8, 0.9]} geometry={SPH}><meshBasicMaterial color={FOAM} fog={false} /></mesh>)}
    </group>}
    {hats.map((h, i) => i < Math.round(hk * 8) && <group key={i} position={[h[0], poolH + 0.05, 1.2 + h[2] + (i % 3) * 1.1]}>
      <mesh position={[0, 0.12, 0]} scale={[0.22, 0.2, 0.22]} geometry={CYL}><primitive object={lookToon({color: i % 2 ? '#2a2a30' : '#5a3a2a'})} attach="material" /></mesh>
      <mesh scale={[0.36, 0.03, 0.36]} geometry={CYL}><primitive object={lookToon({color: i % 2 ? '#2a2a30' : '#5a3a2a'})} attach="material" /></mesh></group>)}
  </group>);
};


// ---------- smog effects on the street: chimney smoke, fog layers, flag, number / day cards ----------
const CHIM = [-22, -16.5, -11, 0.5, 6, 11.5, 17];
const SmogFx: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const sm = fx.smoke ?? 0, fg = fx.fog ?? 0, wd = fx.wind ?? 1;
  const num = (v: number) => card('num' + v, 512, 256, (g, w, h) => { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a1f2a'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); label(g, v >= 10000 ? '12,000' : '4,000', w / 2, 108, 400, 120, '#8a1f2a'); label(g, v >= 10000 ? 'LATER STUDIES' : 'FIRST COUNT', w / 2, 200, 400, 46); });
  const day = card('day' + (fx.day ?? 1), 384, 256, (g, w, h) => { g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a1f2a'; g.fillRect(0, 0, w, 70); label(g, 'DAY', w / 2, 36, 200, 50, '#f6f1e4'); label(g, String(fx.day ?? 1), w / 2, 160, 200, 140); });
  const flagRot = -(Math.PI / 2) * (1 - wd) + wd * 0.2 * Math.sin(f * 0.45);
  return (<group>
    {sm > 0 && CHIM.flatMap((x, i) => [0, 1, 2, 3, 4, 5].map((j) => { const t = ((f * 0.045 * (0.4 + 0.6 * wd) + j * 1.15 + i * 0.7) % 6.9) / 6.9; return <mesh key={i + '-' + j} position={[x + 0.6 + t * 2.2 * wd + Math.sin(j + i) * 0.2, 9.6 + t * 7.5, -7.6]} scale={(0.5 + t * 1.8) * sm} geometry={SPH}><meshBasicMaterial color="#6c665e" transparent opacity={0.8 * (1 - t * 0.7)} fog={false} depthWrite={false} /></mesh>; }))}
    <mesh position={[5.2, 1.6, -3.4]} scale={[0.05, 3.2, 0.05]} geometry={CYL}><primitive object={lookToon({color: '#2a2a30'})} attach="material" /></mesh>
    <group position={[5.2, 3.0, -3.4]} rotation={[0, 0, flagRot]}><mesh position={[0.5, 0, 0]} scale={[1.0, 0.6, 0.05]} geometry={BOX} castShadow><primitive object={lookToon({color: '#c8432a'})} attach="material" /></mesh></group>
    {fg > 0 && [9, 6, 3, 0, -3].map((z, i) => <mesh key={i} position={[0, 3.2, z]} scale={[90, 18, 1]} geometry={PLANE}><meshBasicMaterial color="#b5a054" transparent opacity={fg * 0.2} depthWrite={false} fog={false} /></mesh>)}
    {fg > 0.4 && <mesh position={[0.5, 0.45, 1.6]} scale={[40, 0.9, 12]} geometry={BOX}><meshBasicMaterial color="#b5a054" transparent opacity={0.22} depthWrite={false} fog={false} /></mesh>}
    {(fx.num ?? 0) > 0 && <Q tex={num(fx.num ?? 0)} pos={[0.5, 3.4, 2.4]} size={[2.6, 1.3]} sc={pop(1)} />}
    {(fx.day ?? 0) > 0 && <Q tex={day} pos={[0.5, 3.4, 2.4]} size={[1.9, 1.27]} />}
  </group>);
};

// ---------- BREWERY FLOOR (origin 150): the giant vat ----------
export const INNER = {vat: [-2.4, 0, -2.6] as V3, rad: 2.2, high: 6.7, clerk: [2.4, 0, -0.2] as V3, hoopY: 3.3, noteAt: [-0.55, 2.4, -0.45] as V3};
const Inner: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    const r = R(17);
    b.box('f', '#6b4a2e', [0, -0.1, -1.5], [28, 0.2, 14]); for (let i = -8; i < 8; i++) b.box('f', '#5a3e26', [i * 1.8, 0.01, -1.5], [0.05, 0.02, 14]);
    b.box('w', '#9a5a44', [0, 5, -6.2], [28, 10, 0.4]); for (let i = -6; i < 6; i++) for (let j = 0; j < 5; j++) b.box('w', '#8a4a38', [i * 2.4 + (j % 2) * 1.2, 0.6 + j * 2, -5.97], [2.3, 0.1, 0.05]);
    for (const x of [-9, -3, 3, 9]) b.box('w', '#4a3426', [x, 5, -5.9], [0.6, 10, 0.5]); b.box('w', '#4a3426', [0, 9.6, -5.8], [28, 0.5, 0.6]);
    for (const x of [-7.5, 6.5]) b.box('w', '#dfe8f0', [x, 6.2, -5.95], [1.4, 2.4, 0.06]);
    for (let i = 0; i < 5; i++) { const x = 5.2 + (i % 3) * 0.9, y = 0.4 + Math.floor(i / 3) * 0.8; b.add('o', CYL, '#7a4a2a', [x, y, -3.6], [0.4, 0.78, 0.4]); b.add('o', CYL, '#2a2a30', [x, y + 0.24, -3.6], [0.42, 0.05, 0.42]); b.add('o', CYL, '#2a2a30', [x, y - 0.24, -3.6], [0.42, 0.05, 0.42]); }
    b.box('o', '#8a6a44', [7.5, 0.3, -1.4], [1.4, 0.6, 1.0]); b.box('o', '#8a6a44', [-7.6, 0.4, -1.2], [1.2, 0.8, 1.0]);
    b.box('o', '#6a4a2e', [-6.2, 3.0, -2.8], [0.1, 6.0, 0.16], [0, 0, 0.12]); b.box('o', '#6a4a2e', [-5.8, 3.0, -2.8], [0.1, 6.0, 0.16], [0, 0, 0.12]); for (let i = 0; i < 9; i++) b.box('o', '#6a4a2e', [-6.0 + i * 0.012, 0.5 + i * 0.62, -2.8], [0.5, 0.06, 0.1], [0, 0, 0.12]);
  }, ['f', 'w', 'o']);
  const vat = useBuilt((b) => { b.add('v', CYL, '#a8703c', [0, INNER.high / 2, 0], [INNER.rad, INNER.high, INNER.rad]); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; b.box('v', '#8a5a2e', [Math.cos(a) * (INNER.rad + 0.01), INNER.high / 2, Math.sin(a) * (INNER.rad + 0.01)], [0.07, INNER.high, 0.07], [0, -a, 0]); }
    b.add('v', CYL, '#7a5028', [0, INNER.high + 0.05, 0], [INNER.rad * 0.98, 0.12, INNER.rad * 0.98]); }, ['v']);
  const hoops = useMemo(() => [0.8, 2.0, 3.3, 4.5, 5.7].map((y) => y), []);
  const staves = useMemo(() => Array.from({length: 14}, (_, i) => i), []);
  const note = card('fixlater', 256, 192, (g, w, h) => { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8432a'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8); label(g, 'FIX', w / 2, 54, 180, 60, '#c8432a'); label(g, 'LATER', w / 2, 128, 200, 62, '#c8432a'); });
  const hp = ease(fx.hoop ?? 0), bu = fx.burst ?? 0, [vx, , vz] = INNER.vat, np = pop(fx.note ?? 0);
  return (<group position={[O.inner, 0, 0]}>
    <Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.w} m={m} /><Mesh g={G.o} m={m} />
    {bu <= 0 && <group position={[vx, 0, vz]}>
      <Mesh g={vat.v} m={m} />
      {hoops.map((y, i) => i === 2
        ? <mesh key={i} position={[0, y - 0.95 * hp, 0]} rotation={[0.22 * hp, 0, 0.16 * hp]} scale={[INNER.rad + 0.09, 0.16, INNER.rad + 0.09]} geometry={CYL} castShadow><primitive object={lookToon({color: '#2a2a30'})} attach="material" /></mesh>
        : <mesh key={i} position={[0, y, 0]} scale={[INNER.rad + 0.09, 0.16, INNER.rad + 0.09]} geometry={CYL} castShadow><primitive object={lookToon({color: '#2a2a30'})} attach="material" /></mesh>)}
    </group>}
    {bu > 0 && <group position={[vx, 0, vz]}>
      {staves.map((i) => { const a = i / 14 * Math.PI * 2, k = ease(bu); return <mesh key={i} position={[Math.cos(a) * (INNER.rad + 7 * k), INNER.high / 2 * (1 - 0.55 * k) + 0.4 * Math.sin(i * 3) * k, Math.sin(a) * (INNER.rad + 3 * k)]} rotation={[k * 3 * Math.cos(i), -a, k * (1 + Math.sin(i))]} scale={[0.34, INNER.high * 0.8, 0.14]} geometry={BOX} castShadow><primitive object={lookToon({color: '#a8703c'})} attach="material" /></mesh>; })}
      <mesh position={[0, 2.6, 1.0]} scale={[0.6 + 3.4 * ease(bu), 0.6 + 2.0 * ease(bu), 0.6 + 2.4 * ease(bu)]} geometry={SPH}><meshBasicMaterial color={BEER} transparent opacity={1 - 0.45 * ease(bu)} fog={false} /></mesh>
      <mesh position={[0, 0.8, 2.6]} scale={[0.4 + 4.5 * ease(bu), 0.2 + 0.5 * ease(bu), 0.4 + 3 * ease(bu)]} geometry={SPH}><meshBasicMaterial color={FOAM} fog={false} /></mesh>
    </group>}
    {(fx.note ?? 0) > 0 && <Q tex={note} pos={[INNER.vat[0] + 1.2, 3.0, INNER.vat[2] + INNER.rad + 0.6]} size={[0.9, 0.68]} sc={np} rot={[0, 0.2, -0.08]} />}
  </group>);
};

// ---------- COURTROOM (origin 300) ----------
export const COURT = {judge: [0, 0, -3.7] as V3, owner: [-2.6, 0, 0.4] as V3, bench: [0, 0.8, -2.9] as V3, wall: [0, 3.9, -5.4] as V3};
const Court: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    for (let i = -8; i < 8; i++) for (let j = 0; j < 8; j++) b.box('f', (i + j) % 2 ? '#d8d0bc' : '#8a7a62', [i * 1.2 + 0.6, -0.04, -6 + j * 1.2 + 0.6], [1.2, 0.08, 1.2]);
    b.box('w', '#6a4a30', [0, 3.2, -5.6], [20, 6.4, 0.4]); for (let i = -8; i < 8; i++) b.box('w', '#58392a', [i * 1.25 + 0.6, 1.5, -5.38], [1.1, 2.5, 0.08]);
    b.box('w', '#4a3020', [0, 3.0, -5.36], [20, 0.18, 0.18]); b.box('w', '#8a1f2a', [0, 4.7, -5.36], [20, 2.4, 0.06]);
    b.box('b', '#6a4a30', [0, 0.6, -2.95], [5.0, 1.2, 0.5]); b.box('b', '#4a3020', [0, 1.25, -2.95], [5.3, 0.1, 0.8]);
    b.box('b', '#6a4a30', [-2.7, 0.45, -0.6], [1.6, 0.9, 1.0]); b.box('b', '#4a3020', [-2.7, 0.95, -0.6], [1.7, 0.1, 1.1]);
    b.box('b', '#6a4a30', [4.6, 0.5, -1.4], [2.2, 1.0, 3.0]); for (const z of [-2.3, -1.4, -0.5]) b.box('b', '#58392a', [4.6, 0.5, z], [2.3, 0.9, 0.7]);
    b.box('b', '#4a3020', [0, 1.35, -2.75], [0.5, 0.1, 0.5]);
  }, ['f', 'w', 'b']);
  const act = card('actofgod', 640, 256, (g, w, h) => { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a1f2a'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); label(g, 'ACT OF GOD', w / 2, h / 2, 520, 110, '#8a1f2a'); });
  const blame = card('noblame', 640, 256, (g, w, h) => { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); label(g, 'NO ONE', w / 2, 84, 460, 90); label(g, 'TO BLAME', w / 2, 178, 520, 90); });
  const gv = fx.gavel ?? 0, gAng = gv > 0 && gv < 1 ? -1.0 + 1.0 * Math.min(1, gv * 5) : -1.0;
  return (<group position={[O.court, 0, 0]}>
    <Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.w} m={m} /><Mesh g={G.b} m={m} />
    <mesh position={[0.0, 1.45, -2.75]} rotation={[0, 0, gAng]} scale={[0.1, 0.1, 0.1]} geometry={BOX}><primitive object={lookToon({color: '#3a2418'})} attach="material" /></mesh>
    <mesh position={[0.35 * Math.sin(gAng + 1.0), 1.58, -2.75]} rotation={[0, 0, Math.PI / 2 + gAng]} scale={[0.07, 0.5, 0.07]} geometry={CYL}><primitive object={lookToon({color: '#6a4a30'})} attach="material" /></mesh>
    {(fx.stamp ?? 0) > 0 && <Q tex={act} pos={[0, 3.9, -5.28]} size={[3.4, 1.36]} sc={pop(fx.stamp ?? 0)} />}
    {(fx.blame ?? 0) > 0 && <Q tex={blame} pos={[0, 3.9, -5.27]} size={[3.0, 1.2]} sc={pop(fx.blame ?? 0)} />}
  </group>);
};

// ---------- THEATRE FRONT (origin 450) ----------
export const THEATRE = {sign: [0, 3.9, -3.9] as V3, door: [0, 1.4, -4.6] as V3};
const Theatre: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('g', '#9a948a', [0, -0.1, 0], [50, 0.2, 30]); b.box('g', '#6f6a60', [0, 0.01, 3.4], [50, 0.03, 0.08]); b.box('g', '#a8a296', [0, 0.06, -3.4], [50, 0.12, 2.0]);
    b.box('t', '#e8dcc0', [0, 5.5, -6.6], [15, 11, 2.6]); for (let i = -6; i <= 6; i++) b.box('t', '#d4c6a2', [i * 1.15, 6.4, -5.25], [0.4, 8.0, 0.2]);
    b.box('t', '#b8a47a', [0, 10.8, -6.2], [16, 0.7, 3.0]); b.box('t', '#2a2a30', [0, 1.5, -5.3], [4.2, 3.0, 0.2]); for (const x of [-1.6, -0.55, 0.55, 1.6]) b.box('t', '#f2b234', [x, 1.5, -5.18], [0.9, 2.6, 0.05]);
    b.box('t', '#16233a', [0, 3.9, -4.4], [9.4, 1.5, 2.0]); b.box('t', '#f2b234', [0, 4.72, -3.38], [9.6, 0.12, 0.1]); b.box('t', '#f2b234', [0, 3.08, -3.38], [9.6, 0.12, 0.1]);
    for (const x of [-6.2, 6.2]) { b.box('t', '#8a2a2a', [x, 2.6, -5.1], [1.8, 2.8, 0.1]); b.box('t', '#f4ead6', [x, 2.6, -5.04], [1.5, 2.4, 0.04]); }
    for (const x of [-8.5, 8.5]) { b.add('l', CYL, '#2a2a30', [x, 1.8, -2.0], [0.07, 3.6, 0.07]); b.box('l', '#f2b234', [x, 3.8, -2.0], [0.4, 0.5, 0.4]); }
  }, ['g', 't', 'l']);
  const sign = card('dominion', 1024, 192, (g, w, h) => { g.fillStyle = '#16233a'; g.fillRect(0, 0, w, h); label(g, 'DOMINION THEATRE', w / 2, h / 2, 920, 120, '#ffe08a'); g.fillStyle = '#ffe08a'; for (let x = 20; x < w; x += 44) { g.beginPath(); g.arc(x, 14, 6, 0, 7); g.arc(x, h - 14, 6, 0, 7); g.fill(); } });
  const pst = card('poster', 256, 384, (g, w, h) => { g.fillStyle = '#8a2a2a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4ead6'; g.fillRect(14, 14, w - 28, h - 28); g.fillStyle = '#16233a'; g.fillRect(24, 24, w - 48, 200); label(g, 'NOW', w / 2, 290, 180, 60); label(g, 'SHOWING', w / 2, 340, 200, 40); });
  const mq = pop(fx.marquee ?? 1);
  return (<group position={[O.theatre, 0, 0]}>
    <Mesh g={G.g} m={m} shadow={false} /><Mesh g={G.t} m={m} /><Mesh g={G.l} m={m} />
    <Q tex={sign} pos={[0, 3.9, -3.36]} size={[9.0, 1.4]} sc={mq} lit />
    {[-6.2, 6.2].map((x) => <Q key={x} tex={pst} pos={[x, 2.6, -5.0]} size={[1.4, 2.1]} />)}
  </group>);
};


// ---------- HEARTH ROOM (origin 600): 1952 living room with a coal fire ----------
export const HEARTH = {fire: [0, 0.8, -3.6] as V3, woman: [-1.6, 0, -0.4] as V3};
const Hearth: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('f', '#7a5a3a', [0, -0.1, -1.5], [16, 0.2, 10]); b.box('f', '#9a2a2a', [0, 0.01, -1.0], [5.5, 0.02, 4.4]); b.box('f', '#c8a050', [0, 0.02, -1.0], [5.5, 0.01, 0.2]);
    b.box('w', '#d9c9a0', [0, 2.6, -4.6], [16, 5.2, 0.3]); for (let i = -7; i <= 7; i++) b.box('w', '#c8b88a', [i * 1.0, 2.6, -4.42], [0.12, 5.2, 0.04]);
    b.box('w', '#7a5a3a', [0, 0.18, -4.4], [16, 0.36, 0.1]);
    b.box('k', '#7a4a3a', [0, 1.1, -4.0], [3.2, 2.2, 0.8]); b.box('k', '#1c1410', [0, 0.65, -3.58], [1.6, 1.2, 0.06]); b.box('k', '#4a3a34', [0, 2.3, -3.9], [3.8, 0.2, 1.0]); b.box('k', '#2a2a30', [0, 0.18, -3.5], [1.8, 0.3, 0.5]);
    b.add('k', CYL, '#2a2a30', [2.2, 0.35, -2.6], [0.4, 0.7, 0.4]); b.box('k', '#1c1c24', [2.2, 0.72, -2.6], [0.62, 0.12, 0.62]); for (let i = 0; i < 6; i++) b.box('k', '#15151a', [2.1 + (i % 3) * 0.14, 0.78 + (i % 2) * 0.1, -2.6 + (i % 2) * 0.1], [0.22, 0.2, 0.2], [i, i * 2, 0]);
    b.box('k', '#8a6a44', [-3.8, 0.45, -3.8], [1.0, 0.9, 0.7]); b.box('k', '#3a5a7a', [3.9, 0.9, -3.8], [1.0, 1.8, 0.1]);
    b.add('k', CYL, '#f4f0e0', [0.0, 2.75, -3.9], [0.35, 0.05, 0.35], [Math.PI / 2, 0, 0]);
  }, ['f', 'w', 'k']);
  const fl = 0.6 + 0.4 * Math.sin(f * 0.7) * (fx.fire ?? 1);
  return (<group position={[O.hearth, 0, 0]}>
    <Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.w} m={m} /><Mesh g={G.k} m={m} />
    <mesh position={[0, 0.55, -3.5]} scale={[1.3 * fl, 0.7 * fl, 0.1]} geometry={SPH}><meshBasicMaterial color="#ff8a2a" fog={false} /></mesh>
    <mesh position={[0, 0.5, -3.44]} scale={[0.8 * fl, 0.42 * fl, 0.1]} geometry={SPH}><meshBasicMaterial color="#ffe08a" fog={false} /></mesh>
  </group>);
};

// ---------- PARLIAMENT FRONT (origin 750): clock tower + the Clean Air Act ----------
export const PARL = {doc: [0, 2.2, 1.2] as V3, tower: [-4, 8, -6] as V3};
const Parl: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('g', '#9a948a', [0, -0.1, 0], [60, 0.2, 30]); b.box('g', '#a8a296', [0, 0.06, -3.2], [60, 0.12, 2.4]);
    b.box('p', '#c8b48a', [4, 3.8, -8], [14, 7.6, 3.0]); for (let i = 0; i < 7; i++) { b.box('p', '#7a6a4a', [-1.5 + i * 2.0, 4.2, -6.45], [0.8, 2.4, 0.1]); b.box('p', '#2a3a50', [-1.5 + i * 2.0, 4.2, -6.4], [0.5, 2.0, 0.05]); b.box('p', '#b8a47a', [-1.5 + i * 2.0, 7.9, -8], [0.5, 0.8, 0.5]); }
    b.box('p', '#b8a47a', [-4, 8, -8], [3.2, 16, 3.2]); b.box('p', '#d4c6a2', [-4, 16.4, -8], [3.8, 0.8, 3.8]); b.add('p', CONE, '#5a6a6a', [-4, 19, -8], [2.2, 4.6, 2.2]);
    b.box('p', '#9a948a', [4, 0.4, -5.6], [14, 0.8, 1.4]);
  }, ['g', 'p']);
  const face = card('clockface', 256, 256, (g, w, h) => { g.fillStyle = '#f4f0e0'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(184, 150); g.stroke(); });
  const doc = card('cleanair', 640, 400, (g, w, h) => { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2b5f9e'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); label(g, 'CLEAN AIR', w / 2, 120, 520, 100, '#2b5f9e'); label(g, 'ACT', w / 2, 230, 400, 100, '#2b5f9e'); label(g, '1956', w / 2, 330, 300, 70); });
  const k = fx.act ?? 0;
  return (<group position={[O.parl, 0, 0]}>
    <Mesh g={G.g} m={m} shadow={false} /><Mesh g={G.p} m={m} />
    <Q tex={face} pos={[-4, 14.2, -6.35]} size={[2.6, 2.6]} />
    {k > 0 && <Q tex={doc} pos={PARL.doc} size={[2.4, 1.5]} sc={pop(k)} />}
  </group>);
};


// ---------- generic painted cards: text cards and a few special pictures ----------
const textCard = (txt: string, bg: string, fg: string) => card('tc:' + txt + bg, txt === '@log' ? 640 : 512, txt === '@log' ? 400 : 192, (g, w, h) => {
  if (txt === '@bug') { g.fillStyle = '#f7f1e2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3f7a58'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 40; i++) { const x = 90 + i * 8.2, y = 96 + Math.sin(i * 0.9) * 46; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.strokeStyle = '#8a1f2a'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); return; }
  if (txt === '@scope') { g.fillStyle = '#12161c'; g.fillRect(0, 0, w, h); g.fillStyle = '#e89a9a'; g.beginPath(); g.arc(w / 2, h / 2, 84, 0, 7); g.fill(); g.fillStyle = '#c8302a'; g.beginPath(); g.arc(w / 2 + 22, h / 2 - 8, 34, 0, 7); g.fill(); g.fillStyle = '#f4b8b8'; g.beginPath(); g.arc(w / 2 - 34, h / 2 + 22, 18, 0, 7); g.fill(); g.strokeStyle = '#7a8a9a'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, 90, 0, 7); g.stroke(); return; }
  if (txt === '@moth') { g.fillStyle = '#cfd6dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#b87333'; g.fillRect(70, 30, 26, 132); g.fillRect(w - 96, 30, 26, 132); g.save(); g.translate(w / 2, h / 2); g.fillStyle = '#7a5a3a'; g.beginPath(); g.ellipse(-46, -10, 52, 30, -0.5, 0, 7); g.ellipse(46, -10, 52, 30, 0.5, 0, 7); g.fill(); g.fillStyle = '#5a3e26'; g.beginPath(); g.ellipse(0, 6, 14, 42, 0, 0, 7); g.fill(); g.strokeStyle = '#3a2418'; g.lineWidth = 4; g.beginPath(); g.moveTo(-6, -34); g.lineTo(-24, -62); g.moveTo(6, -34); g.lineTo(24, -62); g.stroke(); g.restore(); g.strokeStyle = '#241726'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); return; }
  if (txt === '@log') { g.fillStyle = '#f4ecd0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8c8d8'; g.lineWidth = 2; for (let y = 60; y < h; y += 42) { g.beginPath(); g.moveTo(24, y); g.lineTo(w - 24, y); g.stroke(); } g.strokeStyle = '#c85a5a'; g.beginPath(); g.moveTo(70, 0); g.lineTo(70, h); g.stroke();
    g.fillStyle = '#16204a'; g.textAlign = 'left'; g.font = 'italic bold 42px "Comic Sans MS", "Segoe Script", cursive'; g.fillText('9/9', 84, 44); g.fillText('1545  Relay #70  Panel F', 84, 104); g.fillText('(moth) in relay.', 84, 150); g.fillText('First actual case of', 84, 248); g.fillText('bug being found.', 84, 296);
    g.save(); g.translate(w - 170, 188); g.fillStyle = 'rgba(240,230,170,.85)'; g.fillRect(-70, -52, 140, 22); g.fillRect(-70, 38, 140, 22); g.fillStyle = '#7a5a3a'; g.beginPath(); g.ellipse(-26, 0, 32, 18, -0.4, 0, 7); g.ellipse(26, 0, 32, 18, 0.4, 0, 7); g.fill(); g.fillStyle = '#5a3e26'; g.beginPath(); g.ellipse(0, 6, 9, 26, 0, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#8a6a44'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.textAlign = 'center'; return; }
  if (txt === '@medal') { g.fillStyle = '#16233a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2c840'; g.beginPath(); g.arc(w / 2, h / 2, 76, 0, 7); g.fill(); g.strokeStyle = '#a8801a'; g.lineWidth = 10; g.stroke(); label(g, 'N', w / 2, h / 2 + 4, 90, 90, '#a8801a'); return; }
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 12; g.strokeRect(8, 8, w - 16, h - 16);
  const lines = txt.split('|'); lines.forEach((ln, i) => label(g, ln, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 84, w - 70, lines.length > 1 ? 72 : 96, fg));
});
const Cards: React.FC<{fx: LondonFx}> = ({fx}) => <group position={[O[fx.scene], 0, 0]}>{(fx.cards ?? []).map((c, i) => c.k > 0 && <Q key={i} tex={textCard(c.t, c.t[0] === '@' ? '#fff' : '#f7f1e2', c.t === 'STRESS' || c.t === 'SPICY FOOD' ? '#8a1f2a' : '#241726')} pos={[c.x, c.y, c.z]} size={[c.w, c.h]} rot={[0, 0, c.r ?? 0]} sc={pop(c.k)} />)}</group>;

// ---------- DOCTORS' OFFICE (origin 900) ----------
export const OFFICE = {table: [0, 0.4, -1.1] as V3, docs: [[-2.5, 0, -2.1], [0, 0, -2.3], [2.5, 0, -2.1]] as V3[], hero: [0, 0, 1.0] as V3};
const Office: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('f', '#7a5a3a', [0, -0.1, -1.5], [16, 0.2, 10]); b.box('f', '#6a7a64', [0, 2.6, -4.6], [16, 5.2, 0.3]); b.box('f', '#4a3a2e', [0, 0.5, -4.4], [16, 1.0, 0.1]); b.box('f', '#dfe8f0', [4.8, 2.9, -4.4], [2.4, 2.0, 0.06]); b.box('f', '#4a3a2e', [4.8, 2.9, -4.37], [2.6, 2.2, 0.04]);
    b.box('t', '#8a5a32', [0, 0.38, -1.1], [6.2, 0.76, 1.5]); b.box('t', '#6a4424', [0, 0.78, -1.1], [6.4, 0.06, 1.7]); b.box('t', '#f4f0e0', [-1.4, 0.83, -1.1], [0.5, 0.02, 0.7], [0, 0.2, 0]); b.box('t', '#f4f0e0', [1.6, 0.83, -0.9], [0.5, 0.02, 0.7], [0, -0.3, 0]);
    b.box('t', '#f6f6ee', [-2.0, 2.6, -4.4], [4.8, 2.4, 0.06]); b.box('t', '#8a8a92', [-2.0, 3.84, -4.38], [5.0, 0.1, 0.08]);
  }, ['f', 't']);
  return (<group position={[O.office, 0, 0]}><Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.t} m={m} /></group>);
};

// ---------- LAB BENCH (origin 1050) ----------
export const LAB = {hero: [0, 0, -0.6] as V3, dishFrom: [0.9, 0.98, -1.7] as V3, dishTo: [0.0, 1.02, -0.25] as V3, screen: [1.9, 1.7, -2.2] as V3};
const Lab: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('f', '#cfd8d4', [0, -0.1, -1.5], [16, 0.2, 10]); b.box('w', '#e6eeea', [0, 2.6, -4.6], [16, 5.2, 0.3]); b.box('w', '#7aa89a', [0, 0.8, -4.4], [16, 1.6, 0.1]);
    b.box('b', '#6a7a82', [0, 0.45, -2.0], [7.6, 0.9, 1.3]); b.box('b', '#2a3a42', [0, 0.93, -2.0], [7.8, 0.06, 1.5]);
    for (let i = 0; i < 3; i++) { b.box('w', '#8a6a44', [-4.2 + i * 2.8, 3.1, -4.3], [2.4, 0.08, 0.5]); for (let j = 0; j < 4; j++) { b.add('w', CYL, ['#3f7a58', '#c8432a', '#2b5f9e', '#f2b234'][(i + j) % 4], [-5.1 + i * 2.8 + j * 0.55, 3.4, -4.3], [0.16, 0.5, 0.16]); } }
    b.box('b', '#2a2a30', [-1.4, 1.2, -2.0], [0.5, 0.5, 0.45]); b.add('b', CYL, '#2a2a30', [-1.4, 1.6, -1.9], [0.08, 0.5, 0.08], [0.5, 0, 0]); b.box('b', '#c8ccd2', [-1.4, 1.0, -1.9], [0.7, 0.1, 0.6]);
    for (let i = 0; i < 4; i++) b.add('b', CYL, '#9ec4f0', [-3.0 + i * 0.4, 1.2, -2.0], [0.12, 0.5, 0.12]);
    b.box('b', '#2a2a30', [HOSPSCREEN[0], HOSPSCREEN[1], HOSPSCREEN[2]], [1.5, 1.1, 0.1]); b.box('b', '#4a4a54', [HOSPSCREEN[0], 1.15, HOSPSCREEN[2]], [0.2, 0.5, 0.2]);
  }, ['f', 'w', 'b']);
  const k = ease(Math.max(0, fx.dish ?? 0)), [fx0, fy0, fz0] = LAB.dishFrom, [tx, ty, tz] = LAB.dishTo, sc = (fx.cards ?? []).find((c) => c.t === '@scope');
  return (<group position={[O.lab, 0, 0]}>
    <Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.w} m={m} /><Mesh g={G.b} m={m} />
    {(fx.dish ?? 0) >= 0 && <group position={[fx0 + (tx - fx0) * k, fy0 + (ty - fy0) * k, fz0 + (tz - fz0) * k]} rotation={[-0.5 * k, 0, 0]}>
      <mesh scale={[0.2, 0.05, 0.2]} geometry={CYL} castShadow><primitive object={lookToon({color: '#e8f4f0'}, 1)} attach="material" /></mesh>
      <mesh position={[0, 0.03, 0]} scale={[0.17, 0.02, 0.17]} geometry={CYL}><meshBasicMaterial color="#9fe08a" fog={false} /></mesh>
    </group>}
    {sc && null}
  </group>);
};
const HOSPSCREEN: V3 = [1.9, 1.7, -2.2];

// ---------- AWARD STAGE (origin 1200) ----------
export const AWARD = {a: [-1.0, 0, 0.8] as V3, b: [1.0, 0, 0.8] as V3, podium: [0, 0, -1.6] as V3};
const Award: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('f', '#2a2a3a', [0, -0.1, -1.0], [14, 0.2, 8]); b.box('f', '#8a6a24', [0, 0.01, 0.6], [6.0, 0.02, 4.0]);
    b.box('w', '#16233a', [0, 3.2, -4.0], [14, 6.4, 0.3]); for (let i = -6; i <= 6; i++) b.box('w', '#1e3050', [i * 1.1, 3.2, -3.82], [0.3, 6.4, 0.08]);
    b.box('w', '#f2b234', [0, 6.1, -3.7], [14, 0.4, 0.2]); b.box('p', '#3a2a24', [0, 0.55, -1.6], [1.2, 1.1, 0.8]); b.box('p', '#f2b234', [0, 0.7, -1.18], [0.8, 0.3, 0.02]);
  }, ['f', 'w', 'p']);
  return (<group position={[O.award, 0, 0]}><Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.w} m={m} /><Mesh g={G.p} m={m} />
    {(fx.dish ?? 0) > 0 && <group position={[0, 1.35, -1.6]} scale={pop(fx.dish ?? 0)}><mesh rotation={[Math.PI / 2, 0, 0]} scale={[0.3, 0.05, 0.3]} geometry={CYL} castShadow><primitive object={lookToon({color: '#f2c840'}, 1.5)} attach="material" /></mesh></group>}
  </group>);
};

// ---------- comets, orbit ring, study, night field ----------
const Comet: React.FC<{x: number; y: number; z: number; s?: number; rot?: number}> = ({x, y, z, s = 1, rot = 0}) => (
  <group position={[x, y, z]} rotation={[0, 0, rot]}>
    <mesh scale={0.28 * s} geometry={SPH}><meshBasicMaterial color="#fffbe0" fog={false} /></mesh>
    <mesh scale={0.5 * s} geometry={SPH}><meshBasicMaterial color="#cfe6ff" transparent opacity={0.45} fog={false} depthWrite={false} /></mesh>
    <mesh position={[0, -1.9 * s, 0]} rotation={[0, 0, Math.PI]} scale={[0.46 * s, 3.8 * s, 0.46 * s]} geometry={CONE}><meshBasicMaterial color="#bcd8ff" transparent opacity={0.55} fog={false} depthWrite={false} /></mesh>
    <mesh position={[0, -2.3 * s, 0]} rotation={[0, 0, Math.PI]} scale={[0.9 * s, 4.6 * s, 0.9 * s]} geometry={CONE}><meshBasicMaterial color="#8fb4ff" transparent opacity={0.22} fog={false} depthWrite={false} /></mesh>
  </group>);
const OrbitRing: React.FC<{k: number}> = ({k}) => (<group>{Array.from({length: 46}, (_, i) => { const a = i / 46 * Math.PI * 2; return i / 46 < k && <mesh key={i} position={[Math.cos(a) * 3.3, 3.6 + Math.sin(a) * 1.9, -4.6]} scale={0.07} geometry={SPH}><meshBasicMaterial color="#9fc4ff" fog={false} /></mesh>; })}</group>);
const Night: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => { b.box('g', '#0b1224', [0, -0.5, -9], [60, 1.0, 12]); for (let i = 0; i < 7; i++) b.add('g', CONE, '#0e1830', [-16 + i * 5.5, 1.5, -11], [4.5, 3 + (i % 3), 4.5]); }, ['g']);
  return (<group position={[O.night, 0, 0]}><Mesh g={G.g} m={m} shadow={false} /><OrbitRing k={fx.orbit ?? 0} />{(fx.comets ?? []).map((c, i) => <Comet key={i} {...c} />)}</group>);
};
export const STUDY = {hero: [0.4, 0, 0.7] as V3, chart: [1.6, 2.7, -3.9] as V3};
const Study: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('f', '#5a3e26', [0, -0.1, -1.4], [14, 0.2, 9]); b.box('f', '#2a3a50', [0, 2.5, -4.3], [14, 5.0, 0.3]); b.box('f', '#3a2a24', [0, 0.45, -4.1], [14, 0.9, 0.1]);
    b.box('d', '#6a4424', [-2.4, 0.42, -2.6], [3.2, 0.84, 1.3]); b.box('d', '#4a2e18', [-2.4, 0.86, -2.6], [3.4, 0.07, 1.5]);
    b.box('d', '#e8e0c8', [-3.1, 0.92, -2.5], [0.9, 0.05, 0.6], [0, 0.2, 0]); b.box('d', '#8a1f2a', [-1.6, 0.96, -2.7], [0.55, 0.12, 0.7]); b.box('d', '#2b5f9e', [-1.55, 1.07, -2.7], [0.5, 0.1, 0.65]);
    b.add('d', CYL, '#f4ead6', [-2.4, 1.1, -2.4], [0.09, 0.3, 0.09]);
    b.box('s', '#4a2e18', [4.4, 2.3, -3.9], [2.2, 4.6, 0.6]); for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) b.box('s', ['#8a1f2a', '#2b5f9e', '#3f7a58', '#c89a3a', '#5a4a6a'][(i + r) % 5], [3.6 + i * 0.32, 0.9 + r * 1.05, -3.6], [0.22, 0.8, 0.4]);
    for (let r = 0; r < 4; r++) b.box('s', '#3a2210', [4.4, 0.45 + r * 1.05, -3.7], [2.2, 0.08, 0.7]);
    b.add('d', CYL, '#c89a3a', [-5.0, 1.0, -2.2], [0.14, 2.0, 0.14], [0.0, 0, -0.5]); b.add('d', CYL, '#6a4424', [-5.8, 0.15, -2.2], [0.08, 0.5, 0.08]);
    b.box('f', '#1a2238', [-5.4, 3.0, -4.12], [1.5, 1.7, 0.05]); b.box('f', '#6a4424', [-5.4, 3.0, -4.1], [1.8, 2.0, 0.05]);
  }, ['f', 'd', 's']);
  const chart = card('starchart', 640, 400, (g, w, h) => { g.fillStyle = '#10183a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a4424'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) g.fillRect(((i * 97) % (w - 60)) + 30, ((i * 53) % (h - 60)) + 30, 4, 4); g.strokeStyle = '#9fc4ff'; g.lineWidth = 6; g.setLineDash([14, 12]); g.beginPath(); g.ellipse(w / 2, h / 2, 230, 110, 0.25, 0, 7); g.stroke(); g.fillStyle = '#ffd86a'; g.beginPath(); g.arc(w / 2, h / 2, 16, 0, 7); g.fill(); });
  const fl = 0.8 + 0.2 * Math.sin(f * 0.9);
  return (<group position={[O.study, 0, 0]}>
    <Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.d} m={m} /><Mesh g={G.s} m={m} />
    <Q tex={chart} pos={STUDY.chart} size={[3.0, 1.9]} />
    <mesh position={[-2.4, 1.38, -2.4]} scale={[0.1 * fl, 0.18 * fl, 0.1 * fl]} geometry={SPH}><meshBasicMaterial color="#ffc84a" fog={false} /></mesh>
  </group>);
};
export const FIELD = {farmer: [-0.8, 0, 1.0] as V3, scope: [1.5, 0, 0.6] as V3};
const Field: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('g', '#27343d', [0, -0.25, -3], [60, 0.5, 30]); for (let i = 0; i < 8; i++) b.add('g', SPH, '#dfe8f6', [-9 + i * 2.6, -0.1, -2 - (i % 3) * 3], [1.8, 0.35, 1.3]);
    b.box('h', '#6a4a3a', [-6.5, 1.3, -7.5], [4.0, 2.6, 3.0]); b.box('h', '#3a2a24', [-6.5, 3.0, -7.5], [4.6, 1.0, 3.4], [0, 0, 0]); b.box('h', '#ffd86a', [-6.5, 1.4, -5.95], [0.8, 0.9, 0.05]);
    for (let i = 0; i < 9; i++) { b.box('h', '#5a4030', [-8 + i * 1.8, 0.5, -4.4], [0.12, 1.0, 0.12]); } b.box('h', '#5a4030', [0, 0.8, -4.4], [16, 0.08, 0.08]);
    b.add('t', CYL, '#6a4424', [1.5, 0.7, 0.6], [0.05, 1.4, 0.05], [0.25, 0, 0.2]); b.add('t', CYL, '#6a4424', [1.5, 0.7, 0.6], [0.05, 1.4, 0.05], [-0.25, 0, 0.2]); b.add('t', CYL, '#6a4424', [1.5, 0.7, 0.6], [0.05, 1.4, 0.05], [0.0, 0, -0.35]);
    b.add('t', CYL, '#c89a3a', [1.9, 1.7, 0.6], [0.14, 1.3, 0.14], [0, 0, -0.9]);
  }, ['g', 'h', 't']);
  return (<group position={[O.field, 0, 0]}><Mesh g={G.g} m={m} shadow={false} /><Mesh g={G.h} m={m} /><Mesh g={G.t} m={m} />{(fx.comets ?? []).map((c, i) => <Comet key={i} {...c} />)}</group>);
};

// ---------- HARVARD MARK II ROOM (origin 1800): a wall of relay cabinets ----------
export const MARK2 = {panel: [0.1, 1.7, -3.55] as V3, desk: [3.4, 0, -1.6] as V3};
const Mark2: React.FC<{fx: LondonFx; f: number}> = ({fx, f}) => {
  const m = useMat(), G = useBuilt((b) => {
    b.box('f', '#4a4f58', [0, -0.1, -1.6], [18, 0.2, 10]); b.box('f', '#6f7a86', [0, 2.6, -4.5], [18, 5.2, 0.3]); b.box('f', '#3a424c', [0, 0.35, -4.3], [18, 0.7, 0.1]);
    for (const cx of [-3.8, 0, 3.8]) { b.box('c', '#58626e', [cx, 1.85, -3.95], [3.3, 3.7, 0.7]); b.box('c', '#3a424c', [cx, 3.78, -3.95], [3.5, 0.14, 0.8]);
      for (let r = 0; r < 7; r++) for (let i = 0; i < 11; i++) { const x = cx - 1.35 + i * 0.27, y = 0.6 + r * 0.46; if (Math.abs(cx) < 0.1 && Math.abs(x - MARK2.panel[0]) < 0.75 && Math.abs(y - MARK2.panel[1]) < 0.75) continue; b.box('c', '#2a3038', [x, y, -3.58], [0.22, 0.34, 0.06]);
        const k = (r * 11 + i) % 3; b.box(k === 0 ? 'la' : k === 1 ? 'lb' : 'lc', k === 0 ? '#ffb02a' : k === 1 ? '#6fe08a' : '#ff6a5a', [x, y + 0.1, -3.54], [0.07, 0.07, 0.04]); } }
    b.box('c', '#2a2a30', [MARK2.panel[0], MARK2.panel[1], -3.62], [1.5, 1.5, 0.04]);
    b.box('d', '#6a4424', [3.4, 0.4, -1.6], [3.4, 0.8, 1.3]); b.box('d', '#4a2e18', [3.4, 0.84, -1.6], [3.6, 0.07, 1.5]); b.box('d', '#6a3a2a', [3.2, 0.92, -1.6], [1.0, 0.07, 0.7]); b.box('d', '#f4ecd0', [3.0, 0.97, -1.6], [0.44, 0.02, 0.6]); b.box('d', '#f4ecd0', [3.46, 0.97, -1.6], [0.44, 0.02, 0.6]);
    b.add('d', CYL, '#c8ccd2', [4.2, 1.0, -1.5], [0.04, 0.5, 0.04], [0, 0, 1.2]);
    for (const x of [-6.6, 6.6]) b.box('c', '#58626e', [x, 1.7, -3.95], [1.6, 3.4, 0.7]);
  }, ['f', 'c', 'la', 'lb', 'lc', 'd']);
  const sign = card('mark2sign', 640, 160, (g, w, h) => { g.fillStyle = '#1f2f55'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2b234'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); label(g, 'HARVARD MARK II', w / 2, h / 2, 560, 84, '#f4ead6'); });
  const clock = card('clock1545', 256, 256, (g, w, h) => { g.fillStyle = '#f4f0e0'; g.beginPath(); g.arc(128, 128, 118, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(100, 52); g.moveTo(128, 128); g.lineTo(204, 128); g.stroke(); });
  const tick = Math.floor(f / 5), er = fx.err ?? 0, pn = fx.panel ?? 0;
  const lightsOn = (i: number) => ((tick + i) % 3 === 0) || (er > 0 && (tick + i) % 2 === 0);
  return (<group position={[O.mark2, 0, 0]}>
    <Mesh g={G.f} m={m} shadow={false} /><Mesh g={G.c} m={m} /><Mesh g={G.d} m={m} />
    {['la', 'lb', 'lc'].map((k, i) => lightsOn(i) && <mesh key={k} geometry={G[k]} frustumCulled={false}><meshBasicMaterial color={er > 0 ? '#ff4a3a' : '#fff0b0'} vertexColors fog={false} /></mesh>)}
    <group position={[MARK2.panel[0] - 0.75, MARK2.panel[1], -3.52]} rotation={[0, -1.9 * ease(pn), 0]}><mesh position={[0.75, 0, 0]} scale={[1.5, 1.5, 0.06]} geometry={BOX} castShadow><primitive object={lookToon({color: '#7a8590'})} attach="material" /></mesh></group>
    <Q tex={sign} pos={[0, 4.55, -3.5]} size={[4.8, 1.2]} /><Q tex={clock} pos={[-6.6, 3.3, -3.55]} size={[1.0, 1.0]} />
  </group>);
};

export const LondonSet: React.FC<{f: number; fx: LondonFx; cam: THREE.Vector3}> = ({f, fx, cam}) => (<>
  <Dome cam={cam} kind={fx.dome ?? 'overcast'} />
  {fx.scene === 'street' && <Street fx={fx} f={f} />}
  {fx.scene === 'inner' && <Inner fx={fx} f={f} />}
  {fx.scene === 'court' && <Court fx={fx} f={f} />}
  {fx.scene === 'theatre' && <Theatre fx={fx} f={f} />}
  {fx.scene === 'hearth' && <Hearth fx={fx} f={f} />}
  {fx.scene === 'parl' && <Parl fx={fx} f={f} />}
  {fx.scene === 'office' && <Office fx={fx} f={f} />}
  {fx.scene === 'lab' && <Lab fx={fx} f={f} />}
  {fx.scene === 'award' && <Award fx={fx} f={f} />}
  {fx.scene === 'study' && <Study fx={fx} f={f} />}
  {fx.scene === 'night' && <Night fx={fx} f={f} />}
  {fx.scene === 'field' && <Field fx={fx} f={f} />}
  {fx.scene === 'mark2' && <Mark2 fx={fx} f={f} />}
  <Cards fx={fx} />
</>);
