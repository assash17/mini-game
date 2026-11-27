export const COLS = 16;
export const ROWS = 16;

export type Dir = 'up' | 'down' | 'left' | 'right';

export type SnakeState = {
  body: { x: number; y: number }[];
  dir: Dir;
  food: { x: number; y: number };
  score: number;
  over: boolean;
};

function randFood(body: { x: number; y: number }[]) {
  const taken = new Set(body.map((p) => `${p.x}/${p.y}`));
  for (let i = 0; i < 200; i++) {
    const x = Math.floor(Math.random() * COLS);
    const y = Math.floor(Math.random() * ROWS);
    if (!taken.has(`${x}/${y}`)) {
      return { x, y };
    }
  }
  return { x: 0, y: 0 };
}

export function createSnake(): SnakeState {
  const body = [
    { x: Math.floor(COLS / 2), y: Math.floor(ROWS / 2) },
    { x: Math.floor(COLS / 2) - 1, y: Math.floor(ROWS / 2) },
  ];
  return {
    body,
    dir: 'right',
    food: randFood(body),
    score: 0,
    over: false,
  };
}

const opp: Record<Dir, Dir> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export function setDir(state: SnakeState, dir: Dir): SnakeState {
  if (state.over || dir === opp[state.dir]) {
    return state;
  }
  return { ...state, dir };
}

export function stepSnake(state: SnakeState): SnakeState {
  if (state.over) {
    return state;
  }
  const head = state.body[0];
  let nx = head.x;
  let ny = head.y;
  switch (state.dir) {
    case 'up':
      ny -= 1;
      break;
    case 'down':
      ny += 1;
      break;
    case 'left':
      nx -= 1;
      break;
    case 'right':
      nx += 1;
      break;
  }
  if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
    return { ...state, over: true };
  }
  if (state.body.some((p) => p.x === nx && p.y === ny)) {
    return { ...state, over: true };
  }
  const body = [{ x: nx, y: ny }, ...state.body];
  let score = state.score;
  let food = state.food;
  if (nx === food.x && ny === food.y) {
    score += 10;
    food = randFood(body);
  } else {
    body.pop();
  }
  return { body, dir: state.dir, food, score, over: false };
}