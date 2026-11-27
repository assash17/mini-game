export const LOGIC_W = 480;
export const LOGIC_H = 360;

export const PADDLE_W = 72;
export const PADDLE_H = 10;
export const PADDLE_Y = LOGIC_H - 28;
export const BALL_R = 6;
/** px/ms 기준으로 step에서 곱함 */
export const BALL_SPEED = 0.28;
export const BRICK_COLS = 8;
export const BRICK_ROWS = 5;
export const BRICK_GAP = 4;
export const BRICK_TOP = 48;

export type Brick = {
  x: number;
  y: number;
  w: number;
  h: number;
  alive: boolean;
};

export type GameStatus = 'ready' | 'serving' | 'playing' | 'won' | 'lost';

export type BreakerState = {
  paddleX: number;
  ballX: number;
  ballY: number;
  vx: number;
  vy: number;
  bricks: Brick[];
  lives: number;
  score: number;
  status: GameStatus;
};

function brickLayout(): Brick[] {
  const marginX = 12;
  const totalGap = BRICK_GAP * (BRICK_COLS + 1);
  const brickW = (LOGIC_W - marginX * 2 - totalGap + BRICK_GAP) / BRICK_COLS;
  const brickH = 18;
  const bricks: Brick[] = [];
  for (let r = 0; r < BRICK_ROWS; r++) {
    for (let c = 0; c < BRICK_COLS; c++) {
      const x = marginX + BRICK_GAP + c * (brickW + BRICK_GAP);
      const y = BRICK_TOP + r * (brickH + BRICK_GAP);
      bricks.push({ x, y, w: brickW, h: brickH, alive: true });
    }
  }
  return bricks;
}

function speedLen(vx: number, vy: number) {
  return Math.hypot(vx, vy);
}

function withSpeed(vx: number, vy: number, target = BALL_SPEED) {
  const len = speedLen(vx, vy);
  if (len < 0.0001) {
    return { vx: target * 0.55, vy: -target };
  }
  return { vx: (vx / len) * target, vy: (vy / len) * target };
}

export function ballOnPaddleY() {
  return PADDLE_Y - BALL_R - 1;
}

export function attachBallToPaddle(state: BreakerState): BreakerState {
  return {
    ...state,
    ballX: state.paddleX,
    ballY: ballOnPaddleY(),
    vx: 0,
    vy: 0,
  };
}

export function createBreakerState(): BreakerState {
  const base: BreakerState = {
    paddleX: LOGIC_W / 2,
    ballX: LOGIC_W / 2,
    ballY: ballOnPaddleY(),
    vx: 0,
    vy: 0,
    bricks: brickLayout(),
    lives: 3,
    score: 0,
    status: 'ready',
  };
  return attachBallToPaddle(base);
}

export function launchBall(state: BreakerState): BreakerState {
  if (state.status !== 'ready' && state.status !== 'serving') {
    return state;
  }
  const { vx, vy } = withSpeed(0.55, -1);
  return {
    ...state,
    ballX: state.paddleX,
    ballY: ballOnPaddleY(),
    vx,
    vy,
    status: 'playing',
  };
}

export function setPaddleX(state: BreakerState, x: number): BreakerState {
  const half = PADDLE_W / 2;
  const clamped = Math.max(half + 4, Math.min(LOGIC_W - half - 4, x));
  const next = { ...state, paddleX: clamped };
  if (state.status === 'ready' || state.status === 'serving') {
    return attachBallToPaddle(next);
  }
  return next;
}

function circleRectHit(
  cx: number,
  cy: number,
  r: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): { hit: boolean; nx: number; ny: number } {
  const nearX = Math.max(rx, Math.min(cx, rx + rw));
  const nearY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - nearX;
  const dy = cy - nearY;
  const d2 = dx * dx + dy * dy;
  if (d2 > r * r) {
    return { hit: false, nx: 0, ny: 0 };
  }
  const len = Math.hypot(dx, dy) || 1;
  return { hit: true, nx: dx / len, ny: dy / len };
}

function bouncePaddle(
  ballX: number,
  ballY: number,
  vx: number,
  vy: number,
  paddleX: number,
  paddleVx: number
): { ballX: number; ballY: number; vx: number; vy: number } | null {
  if (vy <= 0) {
    return null;
  }
  const half = PADDLE_W / 2;
  const left = paddleX - half;
  const right = paddleX + half;
  const bottom = ballY + BALL_R;
  if (bottom < PADDLE_Y || bottom > PADDLE_Y + PADDLE_H + BALL_R) {
    return null;
  }
  if (ballX < left - BALL_R || ballX > right + BALL_R) {
    return null;
  }

  const outY = PADDLE_Y - BALL_R;
  const offset = Math.max(-1, Math.min(1, (ballX - paddleX) / half));
  const speed = Math.max(speedLen(vx, vy), BALL_SPEED);
  const newVx = offset * speed * 0.95 + paddleVx * 0.12;
  const newVy = -Math.abs(speed * Math.sqrt(Math.max(0.15, 1 - offset * offset * 0.85)));
  const tuned = withSpeed(newVx, newVy, speed);
  return { ballX, ballY: outY, vx: tuned.vx, vy: tuned.vy };
}

export function stepBreaker(
  state: BreakerState,
  dt: number,
  paddleVx = 0
): BreakerState {
  if (state.status !== 'playing') {
    return state;
  }
  if (dt <= 0) {
    return state;
  }

  const paddleX = state.paddleX;
  let { ballX, ballY, vx, vy, score, lives, bricks } = state;
  const maxStep = 12;
  let remaining = Math.min(dt, 50);
  let substeps = 0;

  while (remaining > 0 && substeps < maxStep) {
    substeps += 1;
    const step = Math.min(remaining, maxStep);
    remaining -= step;
    const prevY = ballY;

    ballX += vx * step;
    ballY += vy * step;

    if (ballX - BALL_R <= 0) {
      ballX = BALL_R;
      vx = Math.abs(vx);
      ({ vx, vy } = withSpeed(vx, vy));
    } else if (ballX + BALL_R >= LOGIC_W) {
      ballX = LOGIC_W - BALL_R;
      vx = -Math.abs(vx);
      ({ vx, vy } = withSpeed(vx, vy));
    }

    if (ballY - BALL_R <= 0) {
      ballY = BALL_R;
      vy = Math.abs(vy);
      ({ vx, vy } = withSpeed(vx, vy));
    }

    const paddleHit = bouncePaddle(ballX, ballY, vx, vy, paddleX, paddleVx);
    if (paddleHit) {
      ballX = paddleHit.ballX;
      ballY = paddleHit.ballY;
      vx = paddleHit.vx;
      vy = paddleHit.vy;
    }

    if (ballY - BALL_R > LOGIC_H) {
      lives -= 1;
      if (lives <= 0) {
        return attachBallToPaddle({
          ...state,
          lives: 0,
          status: 'lost',
          ballX,
          ballY,
          vx: 0,
          vy: 0,
          bricks,
          score,
        });
      }
      return attachBallToPaddle({
        ...state,
        lives,
        bricks,
        score,
        status: 'serving',
      });
    }

    const newBricks = [...bricks];
    for (let i = 0; i < newBricks.length; i++) {
      const b = newBricks[i];
      if (!b.alive) {
        continue;
      }
      const hit = circleRectHit(ballX, ballY, BALL_R, b.x, b.y, b.w, b.h);
      if (hit.hit) {
        newBricks[i] = { ...b, alive: false };
        score += 10;
        const dot = vx * hit.nx + vy * hit.ny;
        vx -= 2 * dot * hit.nx;
        vy -= 2 * dot * hit.ny;
        ({ vx, vy } = withSpeed(vx, vy));
        if (Math.abs(hit.ny) >= Math.abs(hit.nx)) {
          ballY = prevY;
          ballY += hit.ny * (BALL_R + 1);
        } else {
          ballX += hit.nx * (BALL_R + 1);
        }
        break;
      }
    }
    bricks = newBricks;
  }

  const aliveBricks = bricks.some((b) => b.alive);
  const status: GameStatus = !aliveBricks ? 'won' : 'playing';

  return {
    ...state,
    ballX,
    ballY,
    vx,
    vy,
    bricks,
    score,
    status,
  };
}