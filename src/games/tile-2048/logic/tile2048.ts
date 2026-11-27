export const SIZE = 4;

export type Dir = 'up' | 'down' | 'left' | 'right';

export type Board = number[][];

export function emptyBoard(): Board {
  return Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
}

function spawn(board: Board): Board {
  const cells: [number, number][] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) {
        cells.push([r, c]);
      }
    }
  }
  if (cells.length === 0) {
    return board;
  }
  const [r, c] = cells[Math.floor(Math.random() * cells.length)];
  const out = board.map((row) => [...row]);
  out[r][c] = Math.random() < 0.9 ? 2 : 4;
  return out;
}

export function createGame(): Board {
  return spawn(spawn(emptyBoard()));
}

function slideLine(line: number[]): { line: number[]; score: number } {
  const filtered = line.filter((x) => x !== 0);
  const out: number[] = [];
  let score = 0;
  for (let i = 0; i < filtered.length; i++) {
    if (filtered[i] === filtered[i + 1]) {
      const v = filtered[i] * 2;
      out.push(v);
      score += v;
      i += 1;
    } else {
      out.push(filtered[i]);
    }
  }
  while (out.length < SIZE) {
    out.push(0);
  }
  return { line: out, score };
}

function rotate(board: Board, times: number): Board {
  let b = board.map((row) => [...row]);
  for (let t = 0; t < times; t++) {
    const n = emptyBoard();
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        n[c][SIZE - 1 - r] = b[r][c];
      }
    }
    b = n;
  }
  return b;
}

export function moveBoard(
  board: Board,
  dir: Dir
): { board: Board; moved: boolean; score: number } {
  const rotations: Record<Dir, number> = {
    left: 0,
    up: 1,
    right: 2,
    down: 3,
  };
  const work = rotate(board, rotations[dir]);
  let moved = false;
  let totalScore = 0;
  const next = emptyBoard();
  for (let r = 0; r < SIZE; r++) {
    const { line, score } = slideLine(work[r]);
    totalScore += score;
    if (line.some((v, i) => v !== work[r][i])) {
      moved = true;
    }
    next[r] = line;
  }
  const result = rotate(next, (4 - rotations[dir]) % 4);
  return { board: moved ? result : board, moved, score: totalScore };
}

export function canMove(board: Board): boolean {
  for (const d of ['up', 'down', 'left', 'right'] as Dir[]) {
    if (moveBoard(board, d).moved) {
      return true;
    }
  }
  return false;
}

export function maxTile(board: Board): number {
  let m = 0;
  for (const row of board) {
    for (const v of row) {
      if (v > m) {
        m = v;
      }
    }
  }
  return m;
}

export function moveAndSpawn(board: Board, dir: Dir) {
  const step = moveBoard(board, dir);
  if (!step.moved) {
    return { ...step, over: !canMove(board) };
  }
  const after = spawn(step.board);
  return {
    board: after,
    moved: true,
    score: step.score,
    over: !canMove(after),
  };
}