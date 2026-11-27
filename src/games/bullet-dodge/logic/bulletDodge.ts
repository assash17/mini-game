export const LOGIC_W = 480;
export const LOGIC_H = 480;

export const PLAYER_R = 11;
export const BULLET_R = 4;
export const PLAYER_SPEED = 0.22;
export const BULLET_SPEED_MIN = 0.06;
export const BULLET_SPEED_MAX = 0.13;
export const MAX_BULLETS = 160;
export const SPAWN_MARGIN = 18;

export type DodgeStatus = 'ready' | 'playing' | 'over';

export type Bullet = {
  x: number;
  y: number;
  vx: number;
  vy: number;
};

export type InputState = {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
};

export type DodgeState = {
  status: DodgeStatus;
  playerX: number;
  playerY: number;
  bullets: Bullet[];
  elapsedMs: number;
  spawnAccMs: number;
  survivedSec: number;
};

function elapsedSec(state: DodgeState) {
  return Math.floor(state.elapsedMs / 1000);
}

export function spawnIntervalMs(tSec: number): number {
  return Math.max(120, 900 - tSec * 35);
}

/** 처음 3발(기존 1발의 3배); 15초마다 +1·한 번에 최대 4발(기존과 동일) */
export function spawnCount(tSec: number): number {
  const ramp = Math.floor(tSec / 15);
  return Math.min(4, 3 + ramp);
}

function randomBetween(a: number, b: number) {
  return a + Math.random() * (b - a);
}

function spawnBullet(): Bullet {
  const edge = Math.floor(Math.random() * 4);
  let x = 0;
  let y = 0;
  switch (edge) {
    case 0:
      x = randomBetween(-SPAWN_MARGIN, LOGIC_W + SPAWN_MARGIN);
      y = -SPAWN_MARGIN;
      break;
    case 1:
      x = LOGIC_W + SPAWN_MARGIN;
      y = randomBetween(-SPAWN_MARGIN, LOGIC_H + SPAWN_MARGIN);
      break;
    case 2:
      x = randomBetween(-SPAWN_MARGIN, LOGIC_W + SPAWN_MARGIN);
      y = LOGIC_H + SPAWN_MARGIN;
      break;
    default:
      x = -SPAWN_MARGIN;
      y = randomBetween(-SPAWN_MARGIN, LOGIC_H + SPAWN_MARGIN);
      break;
  }
  const angle = Math.random() * Math.PI * 2;
  const speed = randomBetween(BULLET_SPEED_MIN, BULLET_SPEED_MAX);
  return {
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
  };
}

function spawnBatch(state: DodgeState): Bullet[] {
  const t = elapsedSec(state);
  const count = spawnCount(t);
  const room = MAX_BULLETS - state.bullets.length;
  const n = Math.min(count, Math.max(0, room));
  const added: Bullet[] = [];
  for (let i = 0; i < n; i++) {
    added.push(spawnBullet());
  }
  return added;
}

function clampPlayer(x: number, y: number) {
  return {
    x: Math.max(PLAYER_R, Math.min(LOGIC_W - PLAYER_R, x)),
    y: Math.max(PLAYER_R, Math.min(LOGIC_H - PLAYER_R, y)),
  };
}

function movePlayer(state: DodgeState, input: InputState, dt: number) {
  let dx = 0;
  let dy = 0;
  if (input.left) {
    dx -= 1;
  }
  if (input.right) {
    dx += 1;
  }
  if (input.up) {
    dy -= 1;
  }
  if (input.down) {
    dy += 1;
  }
  if (dx === 0 && dy === 0) {
    return { x: state.playerX, y: state.playerY };
  }
  const len = Math.hypot(dx, dy) || 1;
  const nx = state.playerX + (dx / len) * PLAYER_SPEED * dt;
  const ny = state.playerY + (dy / len) * PLAYER_SPEED * dt;
  return clampPlayer(nx, ny);
}

function bulletOnScreen(b: Bullet) {
  const pad = SPAWN_MARGIN + 40;
  return (
    b.x >= -pad &&
    b.x <= LOGIC_W + pad &&
    b.y >= -pad &&
    b.y <= LOGIC_H + pad
  );
}

function hitPlayer(state: DodgeState, b: Bullet) {
  const d = Math.hypot(state.playerX - b.x, state.playerY - b.y);
  return d < PLAYER_R + BULLET_R;
}

export function createDodgeState(): DodgeState {
  return {
    status: 'ready',
    playerX: LOGIC_W / 2,
    playerY: LOGIC_H / 2,
    bullets: [],
    elapsedMs: 0,
    spawnAccMs: 0,
    survivedSec: 0,
  };
}

export function startDodgeGame(): DodgeState {
  return {
    ...createDodgeState(),
    status: 'playing',
  };
}

export function stepDodge(
  state: DodgeState,
  dt: number,
  input: InputState
): DodgeState {
  if (state.status !== 'playing' || dt <= 0) {
    return state;
  }

  const pos = movePlayer(state, input, dt);
  const elapsedMs = state.elapsedMs + dt;
  let spawnAccMs = state.spawnAccMs + dt;

  let bullets = state.bullets.map((b) => ({
    x: b.x + b.vx * dt,
    y: b.y + b.vy * dt,
    vx: b.vx,
    vy: b.vy,
  }));

  const tSec = Math.floor(elapsedMs / 1000);
  const interval = spawnIntervalMs(tSec);
  while (spawnAccMs >= interval) {
    spawnAccMs -= interval;
    const batch = spawnBatch({ ...state, bullets, elapsedMs });
    bullets = bullets.concat(batch);
  }

  bullets = bullets.filter(bulletOnScreen);

  for (const b of bullets) {
    if (hitPlayer({ ...state, playerX: pos.x, playerY: pos.y }, b)) {
      return {
        ...state,
        playerX: pos.x,
        playerY: pos.y,
        bullets,
        elapsedMs,
        spawnAccMs,
        survivedSec: tSec,
        status: 'over',
      };
    }
  }

  return {
    ...state,
    playerX: pos.x,
    playerY: pos.y,
    bullets,
    elapsedMs,
    spawnAccMs,
    survivedSec: tSec,
  };
}