export type Hand = 'R' | 'S' | 'P';

const SCORE: Record<Hand, number> = { R: 1, S: 0, P: -1 };

export const HAND_LABEL: Record<Hand, string> = {
  R: '바위',
  S: '가위',
  P: '보',
};

export const HAND_EMOJI: Record<Hand, string> = {
  R: '✊',
  S: '✌️',
  P: '✋',
};

export const HANDS: Hand[] = ['R', 'S', 'P'];

export function nextHand(current: Hand): Hand {
  const idx = HANDS.indexOf(current);
  return HANDS[(idx + 1) % HANDS.length];
}

export function compareHands(
  player: Hand,
  computer: Hand
): 'win' | 'lose' | 'draw' {
  const diff = SCORE[player] - SCORE[computer];
  if (diff === 0) {
    return 'draw';
  }
  if (diff === 1 || diff === -2) {
    return 'win';
  }
  return 'lose';
}