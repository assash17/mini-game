export type CardPreset = {
  id: string;
  label: string;
  cols: number;
  rows: number;
};

export const CARD_PRESETS: CardPreset[] = [
  { id: 'easy', label: '쉬움 4×3', cols: 4, rows: 3 },
  { id: 'medium', label: '보통 4×4', cols: 4, rows: 4 },
  { id: 'hard', label: '어려움 6×4', cols: 6, rows: 4 },
];

const EMOJI_POOL = [
  '🍎', '🍌', '🍇', '🍉', '🍒', '🥝', '🍑', '🍋',
  '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
  '⚽', '🏀', '🎾', '🎱', '🎮', '🎸', '🎺', '🎲',
  '🌸', '🌻', '🌺', '🍀', '🌈', '⭐', '🔥', '💎',
];

export type CardCell = {
  id: string;
  emoji: string;
  matched: boolean;
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createDeck(cols: number, rows: number): CardCell[] {
  const pairs = (cols * rows) / 2;
  if (!Number.isInteger(pairs) || pairs > EMOJI_POOL.length) {
    throw new Error('invalid board size');
  }
  const emojis = EMOJI_POOL.slice(0, pairs);
  const duplicated = emojis.flatMap((emoji, i) => [
    { id: `a-${i}`, emoji, matched: false },
    { id: `b-${i}`, emoji, matched: false },
  ]);
  return shuffle(duplicated);
}

export function allMatched(deck: CardCell[]): boolean {
  return deck.length > 0 && deck.every((c) => c.matched);
}