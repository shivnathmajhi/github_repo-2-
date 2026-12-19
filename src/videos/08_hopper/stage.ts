// STAGE - "Grace Hopper and the Mark II moth" (1947): who / what is where per frame. Identity timeline: frame f = voice time f / 30.
import {TOTAL, shotAt, T, SHOT_REAL as R, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {O, type LondonFx} from '../../engine/kits/london/london';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: LondonFx};
const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const add = (o: V3, p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];

export function stage(f: number): Stage {
  const P: PersonP[] = [], o: V3 = [O.mark2, 0, 0];
  const fx: LondonFx = {scene: 'mark2', cards: []};
  const card = (t: string, a: number, b: number, x: number, y: number, z: number, wd: number, h: number) => { if (f >= a && f < b) fx.cards!.push({t, k: k01(f, a, a + 10), x, y, z, w: wd, h}); };
  fx.err = f >= w('harvard', 'errors') - 4 && f < F(R.opened) ? 1 : 0;
  fx.panel = k01(f, F(R.opened) + 8, F(R.opened) + 30);
  P.push({who: 'eng1', p: add(o, [-1.7, 0, 1.0]), ...seq(f, [[0, 'think', 'neutral'], [F(R.harvard), 'shrug', 'worried'], [F(R.opened), 'idle', 'worried'], [F(R.joke), 'cheer', 'happy']]), gaze: 'cam'});
  P.push({who: 'eng2', p: add(o, [1.9, 0, 1.0]), ...seq(f, [[0, 'talk', 'neutral'], [F(R.harvard), 'point', 'worried'], [F(R.opened) - 2, 'point', 'neutral'], [F(R.moth), 'think', 'surprised'], [F(R.joke), 'cheer', 'happy']]), gaze: 'cam'});
  P.push({who: 'eng3', p: add(o, [3.6, 0, -0.3]), ...seq(f, [[0, 'idle', 'neutral'], [F(R.moth), 'present', 'surprised'], [F(R.taped), 'present', 'happy'], [F(R.wrote), 'point', 'happy'], [F(R.joke), 'shrug', 'smug']]), gaze: 'cam'});
  if (f >= F(R.hopper)) P.push({who: 'hopper', p: add(o, [0.1, 0, 1.7]), ...seq(f, [[F(R.hopper), 'present', 'happy'], [F(R.retell), 'talk', 'happy'], [F(R.famous), 'proud', 'happy']]), gaze: 'cam'});
  card('SEPTEMBER 9|1947', 3, F(R.harvard), 0, 3.2, 0.3, 3.2, 1.3);
  card('ERRORS', w('harvard', 'errors') - 2, F(R.opened), 0, 3.1, 0.3, 2.4, 0.9);
  card('@moth', w('moth', 'moth') - 2, F(R.taped), 0.1, 1.7, -3.2, 2.0, 0.75);
  card('@log', F(R.taped), F(R.joke), 0.2, 2.4, -0.6, 3.6, 2.25);
  card('BUG = FAULT', w('joke', 'faults') - 2, F(R.hopper), 0, 3.2, 0.3, 3.2, 1.0);
  card('GRACE HOPPER', w('hopper', 'Grace') - 2, F(R.famous), 0, 3.3, 0.3, 3.4, 0.95);
  card('DEBUG', w('famous', 'famous') - 4, 9999, 0, 3.3, 0.3, 2.4, 0.95);
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 9, nStoryCars: 0, fx};
}
