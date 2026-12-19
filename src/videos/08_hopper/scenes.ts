// SCENES - the whole video happens in the Mark II room (pure data; no engine imports that loop back to @story/look).
import {shotAt} from '../../engine/core/clock';
import {O, type Scene} from '../../engine/kits/london/london';
export const sceneOf = (_f: number): Scene => 'mark2';
export const lightAt = (_f: number): [number, number] => [O.mark2, 0];
void shotAt;
