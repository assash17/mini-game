export type LottoDraw = {
  main: number[];
  bonus: number;
};

/** 아직 고르지 않은 번호 중 하나를 무작위 반환 (6개 찼으면 null) */
export function pickRandomLottoNumber(picks: number[], max = 45): number | null {
  const pool: number[] = [];
  for (let i = 1; i <= max; i++) {
    if (!picks.includes(i)) {
      pool.push(i);
    }
  }
  if (pool.length === 0) {
    return null;
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

export function drawLottoNumbers(): LottoDraw {
  const candidate = Array.from({ length: 45 }, (_, i) => i + 1);
  const picked: number[] = [];
  while (picked.length < 7) {
    const idx = Math.floor(Math.random() * candidate.length);
    picked.push(candidate.splice(idx, 1)[0]);
  }
  const main = picked.slice(0, 6).sort((a, b) => a - b);
  const bonus = picked[6];
  return { main, bonus };
}