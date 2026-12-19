// SOUND EFFECTS - "Grace Hopper and the Mark II moth": each cue starts on the exact frame of its on-screen event; whooshes start 0.12 s before the cut.
import {type Sfx, cue, WHOOSH_LEAD as L} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';
const t = T;
export const SFX: Sfx[] = [
  cue(0.2, 'pop', 'the date card pops up', 0.24),
  cue(t('harvard', 'errors') - 0.1, 'buzz_wrong', 'the error lights flash red', 0.22),
  cue(R.opened + 0.3, 'whoosh_soft', 'the relay panel swings open', 0.26),
  cue(t('moth', 'moth') - 0.05, 'pop', 'the moth picture pops up on the relay', 0.26),
  cue(R.taped, 'paper', 'the logbook page slides up', 0.25),
  cue(R.wrote + 0.2, 'stamp', 'the logbook line is written', 0.26),
  cue(t('joke', 'faults') - 0.05, 'pop', 'the BUG = FAULT card pops up', 0.26),
  cue(R.hopper - L, 'whoosh', 'cut to Grace Hopper', 0.28),
  cue(t('hopper', 'Grace') + 0.05, 'pop', 'the GRACE HOPPER name card pops up', 0.26),
  cue(t('famous', 'famous') - 0.15, 'chime_up', 'the DEBUG card pops up', 0.26),
];
