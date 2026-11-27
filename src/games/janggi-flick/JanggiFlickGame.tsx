import { useRef, useState } from 'react';
import { readRecord, writeRecord } from '@/lib/gameRecords';
import type { Difficulty } from './logic/types';
import { useJanggiFlickGame } from './useJanggiFlickGame';
import './janggi-flick.css';

const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: 'practice', label: '연습 (약한 CPU)' },
  { id: 'easy', label: '쉬움' },
  { id: 'medium', label: '보통' },
  { id: 'hard', label: '어려움' },
];

function JanggiFlickGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [hanWins, setHanWins] = useState(() =>
    Number(readRecord('janggi-flick') ?? 0)
  );

  const {
    phase,
    turn,
    turnsPlayed,
    hanCount,
    choCount,
    maxTurns,
    resetGame,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  } = useJanggiFlickGame(canvasRef, difficulty, {
    onHanWin: () => {
      setHanWins((w) => {
        const n = w + 1;
        writeRecord('janggi-flick', String(n));
        return n;
      });
    },
  });

  const turnLabel =
    phase === 'CpuThinking'
      ? 'CPU 생각 중…'
      : phase === 'Simulating'
        ? '진행 중…'
        : turn === 'han'
          ? '내 턴 (漢)'
          : 'CPU 턴 (楚)';

  return (
    <div className="janggi-flick game-panel">
      <p className="game-record-line">漢 승리 누적 {hanWins}</p>
      <div className="janggi-flick__hud">
        <span className="janggi-flick__count--cho">楚 {choCount}</span>
        <span className="janggi-flick__turn">{turnLabel}</span>
        <span className="janggi-flick__count--han">漢 {hanCount}</span>
        <span className="janggi-flick__turn">
          턴 {turnsPlayed}/{maxTurns}
        </span>
      </div>

      <div className="janggi-flick__controls">
        <label>
          난이도{' '}
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as Difficulty)}
          >
            {DIFFICULTIES.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={resetGame}>
          다시하기
        </button>
      </div>

      <ol className="janggi-flick__help">
        <li>내 알(漢·아래)을 터치한 채 뒤로 당기면 파워가 올라갑니다.</li>
        <li>좌우로 움직이며 방향을 맞춘 뒤 손을 떼면 발사됩니다.</li>
        <li>楚 알을 모두 판 밖으로 떨어뜨리면 승리합니다.</li>
        <li>내 알이 밖으로 나가면 제거됩니다. 연습 모드는 느슨한 CPU입니다.</li>
      </ol>

      <div className="janggi-flick__board-wrap">
        <canvas
          ref={canvasRef}
          className="janggi-flick__canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />
      </div>
    </div>
  );
}

export default JanggiFlickGame;