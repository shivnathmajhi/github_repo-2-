// CAMERA - "Grace Hopper and the Mark II moth": one take in the Mark II room, then a hard cut when Hopper steps in.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
import {O} from '../../engine/kits/london/london';
export const PROPS: Props = {
  wall: [[O.mark2, 2.2, -3.7], [3.2, 1.6, 0.5]], panel: [[O.mark2 + 0.1, 1.7, -3.4], [0.9, 0.8, 0.3]], logcard: [[O.mark2 + 0.2, 2.4, -0.6], [1.8, 1.1, 0.1]], namecard: [[O.mark2, 3.3, 0.3], [1.7, 0.5, 0.1]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'date', why: 'the Harvard Mark II room: errors, the panel opens, the moth, the logbook, the joke', keys: [
    K(R.date, 'prop:wall', 'MS', -8, 5, 40, {push: 1.03}),
    K(R.harvard, ['eng1', 'eng2'], 'MS', 8, 4, 40, {move: 'arc', lead: 0.2, dur: 0.9}),
    K(R.opened, ['eng2', 'prop:panel'], 'MS', -10, 4, 38, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.03}),
    K(R.moth, 'prop:panel', 'MCU', 0, 3, 34, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05}),
    K(R.taped, 'prop:logcard', 'MS', 6, 3, 38, {move: 'arc', lead: 0.2, dur: 0.9}),
    K(R.wrote, 'prop:logcard', 'MCU', 0, 3, 34, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.04}),
    K(R.joke, ['eng1', 'eng2'], 'MS', -10, 4, 40, {move: 'arc', lead: 0.2, dur: 0.9})]},
  {name: 'hopper', why: 'cut: Grace Hopper steps in and retells the story', keys: [
    K(R.hopper, ['hopper', 'prop:namecard'], 'MS', 8, 4, 40, {push: 1.03}),
    K(R.retell, 'hopper', 'MCU', -6, 3, 34, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.05}),
    K(R.famous, ['hopper', 'prop:namecard'], 'MS', 6, 4, 40, {move: 'pullpush', bump: 0.1, lead: 0.15, dur: 0.8})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
