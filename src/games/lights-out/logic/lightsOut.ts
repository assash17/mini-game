export const SIZE = 5;

export const LIGHTS_PRESETS: number[][][] = [
  [
    [0, 1, 0, 0, 0],
    [1, 1, 1, 0, 0],
    [0, 1, 0, 0, 0],
    [0, 0, 0, 1, 0],
    [0, 0, 1, 1, 1],
  ],
  [
    [1, 1, 1, 0, 0],
    [1, 0, 1, 0, 0],
    [1, 1, 1, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
  ],
  [
    [0, 0, 0, 0, 1],
    [0, 0, 0, 1, 0],
    [0, 0, 1, 0, 0],
    [0, 1, 0, 0, 0],
    [1, 0, 0, 0, 0],
  ],
];

export function cloneLights(board: number[][]) {
  return board.map((row) => [...row]);
}

export function toggleAt(board: number[][], r: number, c: number): number[][] {
  const next = cloneLights(board);
  const toggle = (rr: number, cc: number) => {
    if (rr >= 0 && rr < SIZE && cc >= 0 && cc < SIZE) {
      next[rr][cc] ^= 1;
    }
  };
  toggle(r, c);
  toggle(r - 1, c);
  toggle(r + 1, c);
  toggle(r, c - 1);
  toggle(r, c + 1);
  return next;
}

export function allOff(board: number[][]): boolean {
  return board.every((row) => row.every((v) => v === 0));
}