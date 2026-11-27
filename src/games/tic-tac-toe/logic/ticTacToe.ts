export type Player = 'O' | 'X';
export type Cell = '' | Player;
export type Board = Cell[][];

export const INITIAL_BOARD: Board = [
  ['', '', ''],
  ['', '', ''],
  ['', '', ''],
];

export type GameOutcome = Player | 'draw' | null;

export function checkGameResult(
  board: Board,
  turn: Player,
  row: number,
  col: number
): GameOutcome {
  if (row < 0) {
    return null;
  }

  const rowWin =
    board[row][0] === turn && board[row][1] === turn && board[row][2] === turn;
  const colWin =
    board[0][col] === turn && board[1][col] === turn && board[2][col] === turn;
  const diagWin =
    (board[0][0] === turn && board[1][1] === turn && board[2][2] === turn) ||
    (board[0][2] === turn && board[1][1] === turn && board[2][0] === turn);

  if (rowWin || colWin || diagWin) {
    return turn;
  }

  const filled = board.every((r) => r.every((c) => c !== ''));
  if (filled) {
    return 'draw';
  }

  return null;
}

export function otherPlayer(turn: Player): Player {
  return turn === 'O' ? 'X' : 'O';
}