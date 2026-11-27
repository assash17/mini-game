export const LOGIC_W = 480;
export const LOGIC_H = 400;
const COLS = 8;
const ROWS = 4;

export type InvadersStatus = 'ready' | 'playing' | 'over';

export type Invader = { x: number; y: number; alive: boolean };
export type Bullet = { x: number; y: number; vy: number; friendly: boolean };

export type InvadersState = {
  status: InvadersStatus;
  playerX: number;
  invaders: Invader[];
  bullets: Bullet[];
  dir: number;
  score: number;
  wave: number;
  cooldown: number;
};

export function createInvaders(): InvadersState {
  return {
    status: 'ready',
    playerX: LOGIC_W / 2,
    invaders: makeWave(),
    bullets: [],
    dir: 1,
    score: 0,
    wave: 1,
    cooldown: 0,
  };
}

function makeWave(): Invader[] {
  const list: Invader[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      list.push({ x: 40 + c * 48, y: 40 + r * 36, alive: true });
    }
  }
  return list;
}

export function startInvaders(): InvadersState {
  return { ...createInvaders(), status: 'playing' };
}

export function stepInvaders(
  s: InvadersState,
  dt: number,
  left: boolean,
  right: boolean,
  fire: boolean
): InvadersState {
  if (s.status !== 'playing') {
    return s;
  }
  let playerX = s.playerX;
  if (left) {
    playerX -= 200 * (dt / 1000);
  }
  if (right) {
    playerX += 200 * (dt / 1000);
  }
  playerX = Math.max(24, Math.min(LOGIC_W - 24, playerX));

  let { invaders, bullets, dir, score, wave, cooldown } = s;
  const speed = 30 + wave * 4;
  const living = invaders.filter((i) => i.alive);
  if (living.length === 0) {
    wave++;
    invaders = makeWave();
    return { ...s, playerX, invaders, bullets: [], wave, dir: 1 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let maxY = 0;
  for (const i of living) {
    minX = Math.min(minX, i.x);
    maxX = Math.max(maxX, i.x);
    maxY = Math.max(maxY, i.y);
  }
  if ((dir > 0 && maxX > LOGIC_W - 30) || (dir < 0 && minX < 30)) {
    dir *= -1;
    invaders = invaders.map((i) => (i.alive ? { ...i, y: i.y + 16 } : i));
  } else {
    invaders = invaders.map((i) =>
      i.alive ? { ...i, x: i.x + dir * speed * (dt / 1000) } : i
    );
  }
  if (maxY > LOGIC_H - 80) {
    return { ...s, playerX, invaders, bullets, dir, score, wave, status: 'over' };
  }

  cooldown = Math.max(0, cooldown - dt);
  if (fire && cooldown <= 0) {
    bullets.push({ x: playerX, y: LOGIC_H - 50, vy: -280, friendly: true });
    cooldown = 220;
  }
  if (Math.random() < 0.012 * living.length) {
    const shooter = living[Math.floor(Math.random() * living.length)];
    bullets.push({ x: shooter.x, y: shooter.y + 12, vy: 120, friendly: false });
  }

  bullets = bullets
    .map((b) => ({ ...b, y: b.y + b.vy * (dt / 1000) }))
    .filter((b) => b.y > -10 && b.y < LOGIC_H + 10);

  for (const b of bullets.filter((x) => x.friendly)) {
    for (const inv of invaders) {
      if (inv.alive && Math.hypot(b.x - inv.x, b.y - inv.y) < 18) {
        inv.alive = false;
        score += 10;
        b.y = -999;
      }
    }
  }
  bullets = bullets.filter((b) => b.y > -500);

  const px = playerX;
  const py = LOGIC_H - 40;
  for (const b of bullets.filter((x) => !x.friendly)) {
    if (Math.hypot(b.x - px, b.y - py) < 20) {
      return {
        ...s,
        playerX,
        invaders,
        bullets: [],
        dir,
        score,
        wave,
        status: 'over',
      };
    }
  }

  return {
    ...s,
    playerX,
    invaders,
    bullets,
    dir,
    score,
    wave,
    cooldown,
    status: 'playing',
  };
}

export function drawInvaders(ctx: CanvasRenderingContext2D, s: InvadersState) {
  ctx.fillStyle = '#020617';
  ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);
  ctx.fillStyle = '#a78bfa';
  for (const i of s.invaders) {
    if (i.alive) {
      ctx.fillRect(i.x - 12, i.y - 10, 24, 16);
    }
  }
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(s.playerX - 18, LOGIC_H - 52, 36, 12);
  ctx.fillStyle = '#f8fafc';
  for (const b of s.bullets) {
    ctx.fillRect(b.x - 2, b.y - 6, 4, 10);
  }
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '14px sans-serif';
  ctx.fillText(`점수 ${s.score} · 웨이브 ${s.wave}`, 8, 20);
}