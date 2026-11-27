import { useMemo, useState } from 'react';
import { recordBestHigh, readRecord } from '@/lib/gameRecords';
import { HANGUL_QUIZ_ITEMS } from '@/data/hangulQuiz';

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function HangulQuizGame() {
  const deck = useMemo(() => shuffle(HANGUL_QUIZ_ITEMS), []);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(() => Number(readRecord('hangul-quiz') ?? 0));
  const [started, setStarted] = useState(false);

  const item = deck[idx % deck.length];

  const start = () => {
    setIdx(0);
    setInput('');
    setStreak(0);
    setStarted(true);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      check(input.trim());
    }
  };

  const check = (ans: string) => {
    if (!started) {
      return;
    }
    if (ans === item.answer) {
      const s = streak + 1;
      setStreak(s);
      if (s > best) {
        setBest(s);
        recordBestHigh('hangul-quiz', s);
      }
      setIdx((i) => i + 1);
      setInput('');
    } else if (ans.length > 0) {
      setStreak(0);
    }
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">
        초성 퀴즈 · 연속 {streak} · 최고 {best}
      </p>
      {!started && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      {started && (
        <>
          <p className="hangul-chosung">{item.chosung}</p>
          <p className="hangul-hint">{item.hint}</p>
          <input
            className="typing-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            autoComplete="off"
            placeholder="정답 입력 후 Enter"
          />
        </>
      )}
    </div>
  );
}

export default HangulQuizGame;