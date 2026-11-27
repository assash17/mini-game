import { useCallback, useEffect, useRef, useState } from 'react';
import { STROOP_COLORS } from '@/data/stroopColors';
import { recordBestHigh } from '@/lib/gameRecords';

const ROUND_MS = 30_000;

type Phase = 'ready' | 'playing' | 'done';

function pickRound() {
  const ink = STROOP_COLORS[Math.floor(Math.random() * STROOP_COLORS.length)];
  const word = STROOP_COLORS[Math.floor(Math.random() * STROOP_COLORS.length)];
  const match = ink.name === word.name;
  return { ink, word, match };
}

function StroopGame() {
  const [phase, setPhase] = useState<Phase>('ready');
  const [correct, setCorrect] = useState(0);
  const [leftMs, setLeftMs] = useState(ROUND_MS);
  const [round, setRound] = useState(pickRound);
  const endAt = useRef(0);
  const recorded = useRef(false);

  const start = () => {
    recorded.current = false;
    setCorrect(0);
    setRound(pickRound());
    setPhase('playing');
    endAt.current = Date.now() + ROUND_MS;
    setLeftMs(ROUND_MS);
  };

  useEffect(() => {
    if (phase !== 'playing') {
      return;
    }
    const id = setInterval(() => {
      const left = endAt.current - Date.now();
      if (left <= 0) {
        setPhase('done');
        setLeftMs(0);
        return;
      }
      setLeftMs(left);
    }, 100);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === 'done' && !recorded.current) {
      recorded.current = true;
      recordBestHigh('stroop', correct);
    }
  }, [phase, correct]);

  const answer = useCallback(
    (yes: boolean) => {
      if (phase !== 'playing') {
        return;
      }
      if (yes === round.match) {
        setCorrect((c) => c + 1);
      }
      setRound(pickRound());
    },
    [phase, round.match]
  );

  return (
    <div className="game-panel">
      <p className="game-record-line">
        글자 뜻과 <strong>칠한 색</strong>이 같으면 예, 다르면 아니오
      </p>
      {phase === 'playing' && (
        <p className="game-record-line">
          남은 {Math.ceil(leftMs / 1000)}초 · 정답 {correct}
        </p>
      )}
      {phase === 'ready' && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      {phase !== 'ready' && (
        <>
          <div
            className="stroop-word"
            style={{ color: round.ink.hex }}
          >
            {round.word.name}
          </div>
          {phase === 'playing' && (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button type="button" onClick={() => answer(true)}>
                같음 (O)
              </button>
              <button type="button" onClick={() => answer(false)}>
                다름 (X)
              </button>
            </div>
          )}
        </>
      )}
      {phase === 'done' && (
        <>
          <div className="game-panel__message game-feedback-pop">
            30초 정답 {correct}개
          </div>
          <button type="button" onClick={start}>
            다시 하기
          </button>
        </>
      )}
    </div>
  );
}

export default StroopGame;