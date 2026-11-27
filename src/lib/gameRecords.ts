const PREFIX = 'mini-game-record:';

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