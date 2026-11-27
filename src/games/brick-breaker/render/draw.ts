import {
  BALL_R,
  type BreakerState,
  LOGIC_H,
  LOGIC_W,
  PADDLE_H,
  PADDLE_W,
  PADDLE_Y,
} from '../logic/brickBreaker';

const BRICK_COLORS = [
  '#e53e3e',
  '#dd6b20',
  '#d69e2e',
  '#38a169',
  '#3182ce',
];

export function drawBreaker(ctx: CanvasRenderingContext2D, state: BreakerState) {
  ctx.fillStyle = '#0f1419';
  ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);

  for (let i = 0; i < state.bricks.length; i++) {
    const b = state.bricks[i];
    if (!b.alive) {
      continue;
    }
    const row = Math.floor(i / 8);
    ctx.fillStyle = BRICK_COLORS[row % BRICK_COLORS.length];
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = '#1a2332';
    ctx.strokeRect(b.x, b.y, b.w, b.h);
  }

  ctx.fillStyle = '#63b3ed';
  ctx.fillRect(
    state.paddleX - PADDLE_W / 2,
    PADDLE_Y,
    PADDLE_W,
    PADDLE_H
  );
  ctx.strokeStyle = '#90cdf4';
  ctx.lineWidth = 2;
  ctx.strokeRect(
    state.paddleX - PADDLE_W / 2,
    PADDLE_Y,
    PADDLE_W,
    PADDLE_H
  );

  ctx.fillStyle = '#f7fafc';
  ctx.beginPath();
  ctx.arc(state.ballX, state.ballY, BALL_R, 0, Math.PI * 2);
  ctx.fill();
}