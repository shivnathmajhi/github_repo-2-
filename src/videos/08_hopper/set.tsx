// SET - "Grace Hopper and the Mark II moth": the london kit; stage().fx picks the scene.
import React from 'react';
import * as THREE from 'three';
import type {Tod} from '../../engine/look/look';
import {LondonSet} from '../../engine/kits/london/london';
import type {Stage} from './stage';
export const AUDIO: {voice: string | null; bed: string | null} = {voice: 'hopper/voice.wav', bed: null};
export const useSetData = () => null;
type P = {d: null; f: number; st: Stage; cam: THREE.Vector3; vel: (THREE.Vector3 | null)[]; tod: Tod};
export const SetBefore: React.FC<P> = ({f, st, cam}) => <LondonSet f={f} fx={st.fx} cam={cam} />;
export const SetAfter: React.FC<P> = () => null;
