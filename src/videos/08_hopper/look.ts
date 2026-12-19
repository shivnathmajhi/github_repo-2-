// LOOK - "Grace Hopper and the Mark II moth": overcast-day look, sun target follows the active scene.
import type {Tod} from '../../engine/look/look';
import {lightAt} from './scenes';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const STORE_FX = false;
export const LIGHT_AT = (f: number): [number, number] => lightAt(f);
export const BRAND = 'Plot Twist History';   // channel mark (YouTube icon + name, top right, no background)
