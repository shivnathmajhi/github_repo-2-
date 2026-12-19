// SOLIDS for the checkers - "Flight 367": cutaway sets with few solids (desk, bed); waivers carry a reason.
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [];
export const LOGIC_SOLIDS: Box[] = [];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
