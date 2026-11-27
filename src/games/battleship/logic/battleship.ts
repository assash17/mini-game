export const SIZE = 5;

export type Ship = { cells: [number, number][]; hits: number };

export type ShipState = {
  ships: Ship[];
  shots: Set<string>;
};

function key(r: number, c: number) {
  return `${r},${c}`;
}

export function placeShips(): ShipState {
  const occupied = new Set<string>();
  const ships: Ship[] = [];
  const lengths = [3, 2, 1];
  for (const len of lengths) {
    let placed = false;
    for (let tries = 0; tries < 80 && !placed; tries++) {
      const horiz = Math.random() < 0.5;
      const r = Math.floor(Math.random() * SIZE);
      const c = Math.floor(Math.random() * SIZE);
      const cells: [number, number][] = [];
      for (let i = 0; i < len; i++) {
        const rr = horiz ? r : r + i;
        const cc = horiz ? c + i : c;
        if (rr < 0 || rr >= SIZE || cc < 0 || cc >= SIZE) {
          cells.length = 0;
          break;
        }
        if (occupied.has(key(rr, cc))) {
          cells.length = 0;
          break;
        }
        cells.push([rr, cc]);
      }
      if (cells.length === len) {
        for (const [rr, cc] of cells) {
          occupied.add(key(rr, cc));
        }
        ships.push({ cells, hits: 0 });
        placed = true;
      }
    }
  }
  return { ships, shots: new Set() };
}

export function fire(state: ShipState, r: number, c: number): ShipState {
  const shots = new Set(state.shots);
  const k = key(r, c);
  if (shots.has(k)) {
    return state;
  }
  shots.add(k);
  const ships = state.ships.map((s) => {
    const hit = s.cells.some(([rr, cc]) => rr === r && cc === c);
    return hit ? { ...s, hits: s.hits + 1 } : s;
  });
  return { ships, shots };
}

export function allSunk(state: ShipState): boolean {
  return state.ships.every((s) => s.hits >= s.cells.length);
}

export function cellStatus(state: ShipState, r: number, c: number): 'miss' | 'hit' | 'none' {
  const k = key(r, c);
  if (!state.shots.has(k)) {
    return 'none';
  }
  const onShip = state.ships.some((s) => s.cells.some(([rr, cc]) => rr === r && cc === c));
  return onShip ? 'hit' : 'miss';
}

export function cpuShot(state: ShipState): [number, number] | null {
  const options: [number, number][] = [];
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (!state.shots.has(key(r, c))) {
        options.push([r, c]);
      }
    }
  }
  if (!options.length) {
    return null;
  }
  return options[Math.floor(Math.random() * options.length)];
}