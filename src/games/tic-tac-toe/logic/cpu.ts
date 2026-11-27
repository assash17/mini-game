import type { Board, Player } from './ticTacToe';
import { checkGameResult } from './ticTacToe';

export type CpuLevel = 'easy' | 'medium' | 'hard';

function emptyCells(board: Board): [number, number][] {
  const out: [number, number][] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      if (board[r][c] === '') {
        out.push([r, c]);
      }
    }
  }
  return out;
}

function tryMove(board: Board, r: number, c: number, p: Player): Player | 'draw' | null {
  const copy = board.map((row) => [...row]) as Board;
  copy[r][c] = p;
  return checkGameResult(copy, p, r, c);
}

export function pickCpuMove(
  board: Board,
  cpu: Player,
  human: Player,
  level: CpuLevel
): [number, number] | null {
  const cells = emptyCells(board);
  if (cells.length === 0) {
    return null;
  }

  if (level === 'easy' && Math.random() < 0.55) {
    return cells[Math.floor(Math.random() * cells.length)];
  }

  for (const [r, c] of cells) {
    if (tryMove(board, r, c, cpu) === cpu) {
      return [r, c];
    }
  }
  for (const [r, c] of cells) {
    if (tryMove(board, r, c, human) === human) {
      return [r, c];
    }
  }

  if (level === 'medium' && Math.random() < 0.18) {
    return cells[Math.floor(Math.random() * cells.length)];
  }

  if (board[1][1] === '') {
    return [1, 1];
  }
  const corners = cells.filter(([r, c]) => (r + c) % 2 === 0);
  if (corners.length > 0) {
    return corners[0];
  }
  return cells[Math.floor(Math.random() * cells.length)];
}

export function winningLine(
  board: Board,
  winner: Player
): [number, number][] | null {
  const lines: [number, number][][] = [
    [
      [0, 0],
      [0, 1],
      [0, 2],
    ],
    [
      [1, 0],
      [1, 1],
      [1, 2],
    ],
    [
      [2, 0],
      [2, 1],
      [2, 2],
    ],
    [
      [0, 0],
      [1, 0],
      [2, 0],
    ],
    [
      [0, 1],
      [1, 1],
      [2, 1],
    ],
    [
      [0, 2],
      [1, 2],
      [2, 2],
    ],
    [
      [0, 0],
      [1, 1],
      [2, 2],
    ],
    [
      [0, 2],
      [1, 1],
      [2, 0],
    ],
  ];
  for (const line of lines) {
    if (line.every(([r, c]) => board[r][c] === winner)) {
      return line;
    }
  }
  return null;
}