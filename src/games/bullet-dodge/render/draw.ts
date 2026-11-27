import {
  BULLET_R,
  type DodgeState,
  LOGIC_H,
  LOGIC_W,
  PLAYER_R,
} from '../logic/bulletDodge';

export function drawDodge(ctx: CanvasRenderingContext2D, state: DodgeState) {
  ctx.fillStyle = '#0f1419';
  ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);

  ctx.strokeStyle = '#2d3a4f';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, LOGIC_W - 2, LOGIC_H - 2);

  for (const b of state.bullets) {
    ctx.fillStyle = '#f56565';
    ctx.beginPath();
    ctx.arc(b.x, b.y, BULLET_R, 0, Math.PI * 2);
    ctx.fill();
  }

  const { playerX: px, playerY: py } = state;
  ctx.fillStyle = '#63b3ed';
  ctx.strokeStyle = '#bee3f8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(px, py - PLAYER_R - 4);
  ctx.lineTo(px - PLAYER_R, py + PLAYER_R);
  ctx.lineTo(px + PLAYER_R, py + PLAYER_R);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#cbd5e0';
  ctx.fillRect(px - 3, py + 2, 6, 8);
}