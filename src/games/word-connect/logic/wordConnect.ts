import { KOREAN_WORD_SET } from '@/data/koreanWords';

export type ConnectFailReason =
  | 'empty'
  | 'mismatch'
  | 'unknown'
  | 'duplicate'
  | 'too_short';

export function canConnect(previousWord: string, nextWord: string): boolean {
  return validateConnect(previousWord, nextWord, new Set()).ok;
}

export function validateConnect(
  previousWord: string,
  nextWord: string,
  used: Set<string>
): { ok: true } | { ok: false; reason: ConnectFailReason } {
  const trimmed = nextWord.trim();
  if (!trimmed) {
    return { ok: false, reason: 'empty' };
  }
  if (trimmed.length < 2) {
    return { ok: false, reason: 'too_short' };
  }
  if (!previousWord) {
    return { ok: false, reason: 'empty' };
  }
  if (used.has(trimmed)) {
    return { ok: false, reason: 'duplicate' };
  }
  const last = previousWord.slice(-1);
  const first = trimmed.slice(0, 1);
  if (last !== first) {
    return { ok: false, reason: 'mismatch' };
  }
  if (!KOREAN_WORD_SET.has(trimmed)) {
    return { ok: false, reason: 'unknown' };
  }
  return { ok: true };
}

export function pickCpuWord(
  previousWord: string,
  used: Set<string>
): string | null {
  const last = previousWord.slice(-1);
  const candidates = [...KOREAN_WORD_SET].filter(
    (w) =>
      w.length >= 2 &&
      w.startsWith(last) &&
      !used.has(w) &&
      validateConnect(previousWord, w, used).ok
  );
  if (candidates.length === 0) {
    return null;
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function failMessage(reason: ConnectFailReason): string {
  switch (reason) {
    case 'mismatch':
      return '끝말이 이어지지 않습니다.';
    case 'unknown':
      return '사전에 없는 단어입니다.';
    case 'duplicate':
      return '이미 쓴 단어입니다.';
    case 'too_short':
      return '두 글자 이상 단어를 입력하세요.';
    default:
      return '입력을 확인하세요.';
  }
}