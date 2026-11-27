import {
  COLS,
  COLOR_FILL,
  HIDDEN_ROWS,
  mergeBoardForDraw,
  ROWS,
  TOTAL_ROWS,
  type TetrisState,
} from '../logic/tetris';

export const CELL = 24;
export const LOGIC_W = COLS * CELL;
export const LOGIC_H = ROWS * CELL;

export function drawTetris(ctx: CanvasRenderingContext2D, state: TetrisState) {
  const merged = mergeBoardForDraw(state.board, state.active);
  ctx.fillStyle = '#0f1419';
  ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);

  for (let r = HIDDEN_ROWS; r < TOTAL_ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const val = merged[r][c];
      const y = (r - HIDDEN_ROWS) * CELL;
      const x = c * CELL;
      ctx.strokeStyle = '#2d3a4f';
      ctx.strokeRect(x, y, CELL, CELL);
      if (val) {
        ctx.fillStyle = COLOR_FILL[val] ?? '#718096';
        ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
      }
    }
  }
}