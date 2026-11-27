export const LOGIC_W = 480;
export const LOGIC_H = 360;
const PADDLE_W = 8;
const PADDLE_H = 56;
const BALL_R = 6;
const WIN_SCORE = 5;

export type PongStatus = 'ready' | 'playing' | 'over';

export type PongState = {
  status: PongStatus;
  playerY: number;
  cpuY: number;
  ballX: number;
  ballY: number;
  ballVx: number;
  ballVy: number;
  playerScore: number;
  cpuScore: number;
};

export function createPong(): PongState {
  return {
    status: 'ready',
    playerY: LOGIC_H / 2 - PADDLE_H / 2,
    cpuY: LOGIC_H / 2 - PADDLE_H / 2,
    ballX: LOGIC_W / 2,
    ballY: LOGIC_H / 2,
    ballVx: 180,
    ballVy: 100,
    playerScore: 0,
    cpuScore: 0,
  };
}

export function startPong(): PongState {
  return { ...createPong(), status: 'playing' };
}

export function stepPong(s: PongState, dt: number, up: boolean, down: boolean): PongState {
  if (s.status !== 'playing') {
    return s;
  }
  const speed = 220;
  let playerY = s.playerY;
  if (up) {
    playerY -= speed * (dt / 1000);
  }
  if (down) {
    playerY += speed * (dt / 1000);
  }
  playerY = Math.max(0, Math.min(LOGIC_H - PADDLE_H, playerY));

  let cpuY = s.cpuY + (s.ballY - (s.cpuY + PADDLE_H / 2)) * 0.04;
  cpuY = Math.max(0, Math.min(LOGIC_H - PADDLE_H, cpuY));

  let { ballX, ballY, ballVx, ballVy, playerScore, cpuScore } = s;
  let status: PongStatus = s.status;
  ballX += ballVx * (dt / 1000);
  ballY += ballVy * (dt / 1000);

  if (ballY - BALL_R <= 0) {
    ballY = BALL_R;
    ballVy = Math.abs(ballVy);
  }
  if (ballY + BALL_R >= LOGIC_H) {
    ballY = LOGIC_H - BALL_R;
    ballVy = -Math.abs(ballVy);
  }

  const playerX = 16;
  const cpuX = LOGIC_W - 16 - PADDLE_W;
  if (
    ballVx < 0 &&
    ballX - BALL_R <= playerX + PADDLE_W &&
    ballY >= playerY &&
    ballY <= playerY + PADDLE_H
  ) {
    ballX = playerX + PADDLE_W + BALL_R;
    ballVx = Math.abs(ballVx);
    ballVy += (ballY - (playerY + PADDLE_H / 2)) * 2;
  }
  if (
    ballVx > 0 &&
    ballX + BALL_R >= cpuX &&
    ballY >= cpuY &&
    ballY <= cpuY + PADDLE_H
  ) {
    ballX = cpuX - BALL_R;
    ballVx = -Math.abs(ballVx);
    ballVy += (ballY - (cpuY + PADDLE_H / 2)) * 2;
  }

  if (ballX < -20) {
    cpuScore++;
    ({ ballX, ballY, ballVx, ballVy } = resetBall(1));
  } else if (ballX > LOGIC_W + 20) {
    playerScore++;
    ({ ballX, ballY, ballVx, ballVy } = resetBall(-1));
  }

  if (playerScore >= WIN_SCORE || cpuScore >= WIN_SCORE) {
    status = 'over';
  }

  return {
    ...s,
    status,
    playerY,
    cpuY,
    ballX,
    ballY,
    ballVx,
    ballVy,
    playerScore,
    cpuScore,
  };
}

function resetBall(dir: number) {
  return {
    ballX: LOGIC_W / 2,
    ballY: LOGIC_H / 2,
    ballVx: 180 * dir,
    ballVy: (Math.random() - 0.5) * 160,
  };
}

export function drawPong(
  ctx: CanvasRenderingContext2D,
  s: PongState,
  playerX = 16,
  cpuX = LOGIC_W - 16 - PADDLE_W
) {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);
  ctx.strokeStyle = '#334155';
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(LOGIC_W / 2, 0);
  ctx.lineTo(LOGIC_W / 2, LOGIC_H);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(playerX, s.playerY, 8, 56);
  ctx.fillRect(cpuX, s.cpuY, 8, 56);
  ctx.beginPath();
  ctx.arc(s.ballX, s.ballY, BALL_R, 0, Math.PI * 2);
  ctx.fill();
}