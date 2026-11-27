const PREFIX = 'mini-game-record:';

/** 저장된 초 단위 기록을 홈·카드 등에 표시할 때 ('초' 접미사 없음, 60초 이상은 m:ss) */
export function formatRecordSeconds(totalSec: number): string {
  const sec = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) {
    return String(s);
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function readRecord(slug: string): string | null {
  try {
    return localStorage.getItem(`${PREFIX}${slug}`);
  } catch {
    return null;
  }
}

export function writeRecord(slug: string, value: string) {
  try {
    localStorage.setItem(`${PREFIX}${slug}`, value);
  } catch {
    /* ignore */
  }
}

export function recordBestMs(slug: string, ms: number) {
  const prev = readRecord(slug);
  const best = prev ? Number(prev) : null;
  if (best === null || ms < best) {
    writeRecord(slug, String(ms));
    return true;
  }
  return false;
}

export function recordBestLow(slug: string, value: number, format: (n: number) => string) {
  const prev = readRecord(slug);
  const best = prev ? Number(prev) : null;
  if (best === null || value < best) {
    writeRecord(slug, String(value));
    return format(value);
  }
  return null;
}

export function recordBestHigh(slug: string, value: number) {
  const prev = readRecord(slug);
  const best = prev ? Number(prev) : null;
  if (best === null || value > best) {
    writeRecord(slug, String(value));
    return true;
  }
  return false;
}

export function recordText(slug: string, text: string) {
  writeRecord(slug, text);
}