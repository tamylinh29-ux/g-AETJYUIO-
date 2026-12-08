export type Obj = { id: string; type: string; pos: [number, number, number]; color: string; scale: number };
export type Game = { id: string; name: string; author: string; cover: string; players: number; scene: Obj[]; script: string };
