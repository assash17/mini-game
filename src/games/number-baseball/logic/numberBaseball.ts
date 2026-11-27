export const GUESS_LENGTH = 3;

export function generateAnswer(length = GUESS_LENGTH): number[] {
  const result: number[] = [];
  while (result.length < length) {
    const n = Math.floor(Math.random() * 9) + 1;
    if (!result.includes(n)) {
      result.push(n);
    }
  }
  return result;
}

export function isValidGuess(guess: string): boolean {
  if (guess.length !== GUESS_LENGTH) {
    return false;
  }
  const digits = guess.split('').map(Number);
  if (digits.some((d) => !Number.isInteger(d) || d < 1 || d > 9)) {
    return false;
  }
  return new Set(digits).size === GUESS_LENGTH;
}

export function evaluateGuess(
  guess: string,
  answer: number[]
): { strike: number; ball: number } {
  let strike = 0;
  let ball = 0;
  for (let i = 0; i < guess.length; i++) {
    const target = Number(guess[i]);
    const idx = answer.indexOf(target);
    if (idx !== -1) {
      if (idx === i) {
        strike += 1;
      } else {
        ball += 1;
      }
    }
  }
  return { strike, ball };
}