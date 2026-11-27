export const LOGIC_W = 400;
export const LOGIC_H = 600;
const GRAVITY = 0.35;
const JUMP = -7.5;
const PIPE_W = 52;
const GAP = 140;
const PIPE_SPEED = 2.2;

export type FlappyStatus = 'ready' | 'playing' | 'over';

export type FlappyState = {
  status: FlappyStatus;
  y: number;
  vy: number;
  score: number;
  pipes: { x: number; gapY: number }[];
};

export function createFlappy(): FlappyState {
  return {
    status: 'ready',
    y: LOGIC_H / 2,
    vy: 0,
    score: 0,
    pipes: [{ x: LOGIC_W + 80, gapY: 200 }],
  };
}

export function startFlappy(): FlappyState {
  return { ...createFlappy(), status: 'playing' };
}

export function jump(s: FlappyState): FlappyState {
  if (s.status !== 'playing') {
    return s;
  }
  return { ...s, vy: JUMP };
}

export function stepFlappy(s: FlappyState): FlappyState {
  if (s.status !== 'playing') {
    return s;
  }
  let { y, vy, score, pipes } = s;
  vy += GRAVITY;
  y += vy;

  pipes = pipes.map((p) => ({ ...p, x: p.x - PIPE_SPEED }));
  if (pipes[0].x < -PIPE_W) {
    pipes = pipes.slice(1);
    score++;
    pipes.push({
      x: LOGIC_W + 40,
      gapY: 120 + Math.random() * (LOGIC_H - GAP - 240),
    });
  }
  if (pipes.length === 0) {
    pipes = [{ x: LOGIC_W + 80, gapY: 200 }];
  }

  const birdX = 80;
  const birdR = 14;
  if (y + birdR >= LOGIC_H || y - birdR <= 0) {
    return { ...s, y, vy, score, pipes, status: 'over' };
  }
  for (const p of pipes) {
    const inX = birdX + birdR > p.x && birdX - birdR < p.x + PIPE_W;
    const inGap = y > p.gapY && y < p.gapY + GAP;
    if (inX && !inGap) {
      return { ...s, y, vy, score, pipes, status: 'over' };
    }
  }
  return { ...s, y, vy, score, pipes, status: 'playing' };
}

export function drawFlappy(ctx: CanvasRenderingContext2D, s: FlappyState) {
  ctx.fillStyle = '#87ceeb';
  ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(0, LOGIC_H - 48, LOGIC_W, 48);
  ctx.fillStyle = '#16a34a';
  for (const p of s.pipes) {
    ctx.fillRect(p.x, 0, PIPE_W, p.gapY);
    ctx.fillRect(p.x, p.gapY + GAP, PIPE_W, LOGIC_H - p.gapY - GAP);
  }
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.arc(80, s.y, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(String(s.score), 12, 36);
}