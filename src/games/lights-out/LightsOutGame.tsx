import { useState } from 'react';
import { recordBestLow } from '@/lib/gameRecords';
import { allOff, LIGHTS_PRESETS, toggleAt } from './logic/lightsOut';

function LightsOutGame() {
  const [preset, setPreset] = useState(0);
  const [board, setBoard] = useState(() => LIGHTS_PRESETS[0].map((r) => [...r]));
  const [clicks, setClicks] = useState(0);
  const [started, setStarted] = useState(false);

  const start = (pi: number) => {
    setPreset(pi);
    setBoard(LIGHTS_PRESETS[pi].map((r) => [...r]));
    setClicks(0);
    setStarted(true);
  };

  const tap = (r: number, c: number) => {
    if (!started || allOff(board)) {
      return;
    }
    const next = toggleAt(board, r, c);
    const n = clicks + 1;
    setBoard(next);
    setClicks(n);
    if (allOff(next) && preset === 0) {
      recordBestLow('lights-out', n, String);
    }
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">모든 불을 끄세요. 클릭 {clicks}</p>
      {!started && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {LIGHTS_PRESETS.map((_, i) => (
            <button key={i} type="button" onClick={() => start(i)}>
              퍼즐 {i + 1} 시작
            </button>
          ))}
        </div>
      )}
      <div className="lights-grid">
        {board.map((row, r) =>
          row.map((on, c) => (
            <button
              key={`${r}-${c}`}
              type="button"
              className={`lights-cell${on ? ' lights-cell--on' : ''}`}
              onClick={() => tap(r, c)}
              disabled={!started}
            />
          ))
        )}
      </div>
      {allOff(board) && started && (
        <div className="game-panel__message game-panel__message--success">
          클리어! {clicks}번 클릭
        </div>
      )}
    </div>
  );
}

export default LightsOutGame;