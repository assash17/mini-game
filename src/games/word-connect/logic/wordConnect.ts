export function canConnect(previousWord: string, nextWord: string): boolean {
  const trimmed = nextWord.trim();
  if (!previousWord || !trimmed) {
    return false;
  }
  const last = previousWord.slice(-1);
  const first = trimmed.slice(0, 1);
  return last === first;
}