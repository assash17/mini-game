export type TypingLang = 'ko' | 'en';

/** 초성 인덱스: ㄲ ㄸ ㅃ ㅆ ㅉ (두벌식에서 동일 자음 두 번) */
const DUBEOLSIK_DOUBLE_CHO = new Set([1, 4, 8, 10, 13]);

/** 중성 인덱스: ㅘ ㅙ ㅚ ㅝ ㅞ ㅟ ㅢ */
const DUBEOLSIK_COMPOUND_JUNG = new Set([9, 10, 11, 14, 15, 16, 19]);

/**
 * 완성형 한글 음절의 두벌식 자소(키) 타수.
 * 초성(쌍자음 2 / 단자음 1) + 중성(복합 2 / 단순 1) + 종성(있으면 1).
 */
export function dubeolsikJamoCountForSyllable(ch: string): number {
  const code = ch.codePointAt(0) ?? 0;
  if (code < 0xac00 || code > 0xd7a3) {
    return 1;
  }
  const index = code - 0xac00;
  const cho = Math.floor(index / (21 * 28));
  const jung = Math.floor((index % (21 * 28)) / 28);
  const jong = index % 28;
  const choStrokes = DUBEOLSIK_DOUBLE_CHO.has(cho) ? 2 : 1;
  const jungStrokes = DUBEOLSIK_COMPOUND_JUNG.has(jung) ? 2 : 1;
  const jongStroke = jong === 0 ? 0 : 1;
  return choStrokes + jungStrokes + jongStroke;
}

export function typingUnitForChar(ch: string, lang: TypingLang): number {
  if (lang === 'en') {
    return 1;
  }
  const code = ch.codePointAt(0) ?? 0;
  if (code >= 0xac00 && code <= 0xd7a3) {
    return dubeolsikJamoCountForSyllable(ch);
  }
  return 1;
}

/** 문장 전체의 두벌식 자소 수 (영어 모드는 글자 수) */
export function typingUnitsForText(text: string, lang: TypingLang): number {
  let sum = 0;
  for (const ch of text) {
    sum += typingUnitForChar(ch, lang);
  }
  return sum;
}

export function typingUnitsForAddedSlice(added: string, lang: TypingLang): number {
  return typingUnitsForText(added, lang);
}

export const TYPING_RECORD_KEY: Record<TypingLang, string> = {
  ko: 'typing-30-ko',
  en: 'typing-30-en',
};