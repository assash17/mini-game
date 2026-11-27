export type LottoDraw = {
  main: number[];
  bonus: number;
};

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