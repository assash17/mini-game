import { levelFromLines, scoreForLines } from './scoring';

export const COLS = 10;
export const ROWS = 20;
export const HIDDEN_ROWS = 2;
export const TOTAL_ROWS = ROWS + HIDDEN_ROWS;

export type PieceId = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

export type ActivePiece = {
  id: PieceId;
  rot: number;
  x: number;
  y: number;
};

export type GamePhase = 'playing' | 'over';

export type TetrisState = {
  board: number[][];
  active: ActivePiece | null;
  next: PieceId;
  score: number;
  lines: number;
  level: number;
  phase: GamePhase;
};

const IDS: PieceId[] = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];

/** 4 rotation states, each 4x4 grid (1 = block) */
const SHAPES: Record<PieceId, number[][][]> = {
  I: [
    [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]],
    [[0, 0, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]],
  ],
  O: [
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
  ],
  T: [
    [[0, 1, 0, 0], [1, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 1, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [1, 1, 1, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [1, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
  ],
  S: [
    [[0, 1, 1, 0], [1, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [0, 1, 1, 0], [1, 1, 0, 0], [0, 0, 0, 0]],
    [[1, 0, 0, 0], [1, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
  ],
  Z: [
    [[1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 1, 0], [0, 1, 1, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [1, 1, 0, 0], [0, 1, 1, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [1, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0]],
  ],
  J: [
    [[1, 0, 0, 0], [1, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 1, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [1, 1, 1, 0], [0, 0, 1, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 0, 0], [1, 1, 0, 0], [0, 0, 0, 0]],
  ],
  L: [
    [[0, 0, 1, 0], [1, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 1, 0], [0, 0, 0, 0]],
    [[0, 0, 0, 0], [1, 1, 1, 0], [1, 0, 0, 0], [0, 0, 0, 0]],
    [[1, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0]],
  ],
};

export const PIECE_COLOR: Record<PieceId, number> = {
  I: 1,
  O: 2,
  T: 3,
  S: 4,
  Z: 5,
  J: 6,
  L: 7,
};

export const COLOR_FILL: Record<number, string> = {
  1: '#63b3ed',
  2: '#f6e05e',
  3: '#b794f4',
  4: '#68d391',
  5: '#fc8181',
  6: '#4299e1',
  7: '#ed8936',
};

function emptyBoard(): number[][] {
  return Array.from({ length: TOTAL_ROWS }, () => Array(COLS).fill(0));
}

function randomPiece(): PieceId {
  return IDS[Math.floor(Math.random() * IDS.length)];
}

function cellsOf(piece: ActivePiece): [number, number][] {
  const shape = SHAPES[piece.id][piece.rot % 4];
  const out: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (shape[r][c]) {
        out.push([piece.x + c, piece.y + r]);
      }
    }
  }
  return out;
}

function collides(board: number[][], piece: ActivePiece): boolean {
  for (const [x, y] of cellsOf(piece)) {
    if (x < 0 || x >= COLS || y >= TOTAL_ROWS) {
      return true;
    }
    if (y >= 0 && board[y][x]) {
      return true;
    }
  }
  return false;
}

function spawn(id: PieceId): ActivePiece {
  return { id, rot: 0, x: 3, y: 0 };
}

export function createTetrisState(): TetrisState {
  const board = emptyBoard();
  const first = randomPiece();
  const next = randomPiece();
  const active = spawn(first);
  const state: TetrisState = {
    board,
    active,
    next,
    score: 0,
    lines: 0,
    level: 1,
    phase: collides(board, active) ? 'over' : 'playing',
  };
  if (state.phase === 'over') {
    state.active = null;
  }
  return state;
}

function lockPiece(state: TetrisState): TetrisState {
  if (!state.active) {
    return state;
  }
  const board = state.board.map((row) => [...row]);
  const val = PIECE_COLOR[state.active.id];
  for (const [x, y] of cellsOf(state.active)) {
    if (y >= 0) {
      board[y][x] = val;
    }
  }

  let cleared = 0;
  for (let r = TOTAL_ROWS - 1; r >= 0; r--) {
    if (board[r].every((c) => c !== 0)) {
      board.splice(r, 1);
      board.unshift(Array(COLS).fill(0));
      cleared += 1;
      r += 1;
    }
  }

  const lines = state.lines + cleared;
  const level = levelFromLines(lines);
  const score = state.score + scoreForLines(cleared, state.level);

  const active = spawn(state.next);
  const next = randomPiece();
  const nextState: TetrisState = {
    ...state,
    board,
    active,
    next,
    lines,
    level,
    score,
    phase: collides(board, active) ? 'over' : 'playing',
  };
  if (nextState.phase === 'over') {
    nextState.active = null;
  }
  return nextState;
}

function tryMove(state: TetrisState, dx: number, dy: number, drot: number): TetrisState {
  if (!state.active || state.phase !== 'playing') {
    return state;
  }
  let piece: ActivePiece = {
    ...state.active,
    x: state.active.x + dx,
    y: state.active.y + dy,
    rot: (state.active.rot + drot + 4) % 4,
  };
  if (!collides(state.board, piece)) {
    return { ...state, active: piece };
  }
  const kicks = [-1, 1, -2, 2];
  for (const k of kicks) {
    piece = {
      ...state.active,
      x: state.active.x + dx + k,
      y: state.active.y + dy,
      rot: (state.active.rot + drot + 4) % 4,
    };
    if (!collides(state.board, piece)) {
      return { ...state, active: piece };
    }
  }
  return state;
}

export function moveLeft(state: TetrisState): TetrisState {
  return tryMove(state, -1, 0, 0);
}

export function moveRight(state: TetrisState): TetrisState {
  return tryMove(state, 1, 0, 0);
}

export function rotateCW(state: TetrisState): TetrisState {
  return tryMove(state, 0, 0, 1);
}

export function softDrop(state: TetrisState): TetrisState {
  if (!state.active || state.phase !== 'playing') {
    return state;
  }
  const down = tryMove(state, 0, 1, 0);
  if (down.active?.y === state.active.y) {
    return lockPiece(state);
  }
  return { ...down, score: state.score + 1 };
}

export function hardDrop(state: TetrisState): TetrisState {
  if (!state.active || state.phase !== 'playing') {
    return state;
  }
  let s = state;
  let dist = 0;
  while (true) {
    const next = tryMove(s, 0, 1, 0);
    if (next.active?.y === s.active?.y) {
      break;
    }
    s = next;
    dist += 1;
  }
  const locked = lockPiece(s);
  return { ...locked, score: locked.score + dist * 2 };
}

export function gravityStep(state: TetrisState): TetrisState {
  return softDrop(state);
}

export function mergeBoardForDraw(
  board: number[][],
  active: ActivePiece | null
): number[][] {
  const out = board.map((row) => [...row]);
  if (!active) {
    return out;
  }
  const val = PIECE_COLOR[active.id];
  for (const [x, y] of cellsOf(active)) {
    if (y >= HIDDEN_ROWS && y < TOTAL_ROWS && x >= 0 && x < COLS) {
      out[y][x] = val;
    }
  }
  return out;
}

export function pieceCellsForPreview(id: PieceId): [number, number][] {
  const shape = SHAPES[id][0];
  const out: [number, number][] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (shape[r][c]) {
        out.push([c, r]);
      }
    }
  }
  return out;
}