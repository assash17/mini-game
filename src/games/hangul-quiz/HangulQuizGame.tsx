import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { recordBestHigh, readRecord } from '@/lib/gameRecords';
import { HANGUL_QUIZ_ITEMS } from '@/data/hangulQuiz';
import { extractChosung } from '@/lib/hangulChosung';

const ROUND_MS = 30_000;
const HINT_STAGES = 3;
const DEFAULT_HINT_LEVEL = 1;

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function HangulQuizGame() {
  const [deck, setDeck] = useState(() => shuffle(HANGUL_QUIZ_ITEMS));
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState('');
  const [solved, setSolved] = useState(0);
  const [best, setBest] = useState(() => Number(readRecord('hangul-quiz') ?? 0));
  const solvedRef = useRef(0);
  const [phase, setPhase] = useState<'idle' | 'playing' | 'ended'>('idle');
  const playing = phase === 'playing';
  const [left, setLeft] = useState(30);
  const [hintLevel, setHintLevel] = useState(DEFAULT_HINT_LEVEL);
  const startMs = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  solvedRef.current = solved;

  const item = deck[idx % deck.length];
  const chosung = useMemo(() => extractChosung(item.answer), [item.answer]);

  const showHint = useCallback(() => {
    setHintLevel((h) => Math.min(HINT_STAGES, h + 1));
  }, []);

  const start = () => {
    setDeck(shuffle(HANGUL_QUIZ_ITEMS));
    setIdx(0);
    setInput('');
    setSolved(0);
    setHintLevel(DEFAULT_HINT_LEVEL);
    setLeft(30);
    setPhase('playing');
    startMs.current = Date.now();
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const nextQuestion = () => {
    setIdx((i) => i + 1);
    setInput('');
    setHintLevel(DEFAULT_HINT_LEVEL);
  };

  useEffect(() => {
    if (!playing) {
      return;
    }
    const id = setInterval(() => {
      const elapsed = Date.now() - startMs.current;
      const remain = Math.max(0, ROUND_MS - elapsed);
      setLeft(Math.ceil(remain / 1000));
      if (remain <= 0) {
        clearInterval(id);
        const count = solvedRef.current;
        setBest((b) => {
          if (count > b) {
            recordBestHigh('hangul-quiz', count);
            return count;
          }
          return b;
        });
        setPhase('ended');
      }
    }, 200);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (!playing) {
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || e.repeat) {
        return;
      }
      e.preventDefault();
      showHint();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playing, showHint]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      check(input.trim());
    }
  };

  const check = (ans: string) => {
    if (!playing) {
      return;
    }
    if (ans === item.answer) {
      setSolved((n) => n + 1);
      nextQuestion();
    } else if (ans.length > 0) {
      setInput('');
    }
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">
        {playing
          ? `초성 퀴즈 · 남은 ${left}초 · 맞힘 ${solved} · 최고 ${best}`
          : phase === 'ended'
            ? `30초 종료 · 맞힘 ${solved}개 · 최고 ${best}개`
            : `초성 퀴즈 · 문항 ${HANGUL_QUIZ_ITEMS.length} · 최고 ${best}개`}
      </p>
      {phase !== 'playing' && (
        <button type="button" onClick={start}>
          {phase === 'ended' ? '다시 하기' : '게임 시작'}
        </button>
      )}
      {playing && (
        <>
          <p className="hangul-chosung" aria-label="초성">
            {chosung}
          </p>
          <div className="hangul-hint-block">
            <ol className="hangul-hint-list">
              {item.hints.slice(0, hintLevel).map((text, i) => (
                <li key={i} className="hangul-hint-list__item">
                  <span className="hangul-hint-list__stage">{i + 1}단계</span>
                  {text}
                </li>
              ))}
            </ol>
          </div>
          <button
            type="button"
            onClick={showHint}
            disabled={hintLevel >= HINT_STAGES}
            className="hangul-hint-btn"
          >
            {hintLevel < HINT_STAGES
              ? `힌트 보기 · Space (${hintLevel}/${HINT_STAGES})`
              : '힌트 모두 표시됨'}
          </button>
          <input
            ref={inputRef}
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