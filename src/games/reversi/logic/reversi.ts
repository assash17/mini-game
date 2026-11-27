export const SIZE = 6;
export type Cell = 'B' | 'W' | '';
export type Board = Cell[][];

const dirs = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

export function initialBoard(): Board {
  const b = Array.from({ length: SIZE }, () => Array<Cell>(SIZE).fill(''));
  const m = SIZE / 2;
  b[m - 1][m - 1] = 'W';
  b[m - 1][m] = 'B';
  b[m][m - 1] = 'B';
  b[m][m] = 'W';
  return b;
}

function inBounds(r: number, c: number) {
  return r >= 0 && r < SIZE && c >= 0 && c < SIZE;
}

export function flipsIfMove(board: Board, r: number, c: number, player: Cell): [number, number][] {
  if (board[r][c] !== '') {
    return [];
  }
  const opp = player === 'B' ? 'W' : 'B';
  const out: [number, number][] = [];
  for (const [dr, dc] of dirs) {
    const line: [number, number][] = [];
    let rr = r + dr;
    let cc = c + dc;
    while (inBounds(rr, cc) && board[rr][cc] === opp) {
      line.push([rr, cc]);
      rr += dr;
      cc += dc;
    }
    if (line.length && inBounds(rr, cc) && board[rr][cc] === player) {
      out.push(...line);
    }
  }
  return out;
}

export function validMoves(board: Board, player: Cell): [number, number][] {
  const moves: [number, number][] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (flipsIfMove(board, r, c, player).length) {
        moves.push([r, c]);
      }
    }
  }
  return moves;
}

export function applyMove(board: Board, r: number, c: number, player: Cell): Board {
  const flips = flipsIfMove(board, r, c, player);
  const next = board.map((row) => [...row]);
  next[r][c] = player;
  for (const [fr, fc] of flips) {
    next[fr][fc] = player;
  }
  return next;
}

export function count(board: Board): { b: number; w: number } {
  let b = 0;
  let w = 0;
  for (const row of board) {
    for (const cell of row) {
      if (cell === 'B') {
        b++;
      } else if (cell === 'W') {
        w++;
      }
    }
  }
  return { b, w };
}

export function gameOver(board: Board): boolean {
  return validMoves(board, 'B').length === 0 && validMoves(board, 'W').length === 0;
}

export function pickCpuMove(board: Board): [number, number] | null {
  const moves = validMoves(board, 'W');
  if (!moves.length) {
    return null;
  }
  let best: [number, number] | null = null;
  let bestScore = -Infinity;
  for (const [r, c] of moves) {
    let score = flipsIfMove(board, r, c, 'W').length;
    if (r === 0 || r === SIZE - 1) {
      score += 2;
    }
    if (c === 0 || c === SIZE - 1) {
      score += 2;
    }
    if ((r === 0 || r === SIZE - 1) && (c === 0 || c === SIZE - 1)) {
      score += 5;
    }
    if (score > bestScore) {
      bestScore = score;
      best = [r, c];
    }
  }
  return best;
}