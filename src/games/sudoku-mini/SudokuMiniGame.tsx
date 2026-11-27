import { useRef, useState } from 'react';
import { recordBestLow } from '@/lib/gameRecords';
import { SUDOKU_MINI_PUZZLES } from '@/data/sudokuMiniPuzzles';

const PUZZLE = SUDOKU_MINI_PUZZLES[0];

function SudokuMiniGame() {
  const fixed = PUZZLE.puzzle;
  const [grid, setGrid] = useState(() => fixed.map((row) => [...row]));
  const [started, setStarted] = useState(false);
  const startMs = useRef(0);
  const [done, setDone] = useState(false);

  const start = () => {
    setGrid(fixed.map((row) => [...row]));
    setStarted(true);
    setDone(false);
    startMs.current = Date.now();
  };

  const setCell = (r: number, c: number, v: number) => {
    if (!started || fixed[r][c] !== 0 || done) {
      return;
    }
    const next = grid.map((row) => [...row]);
    next[r][c] = v;
    setGrid(next);
    const ok = next.every((row, rr) =>
      row.every((cell, cc) => cell === PUZZLE.solution[rr][cc])
    );
    if (ok) {
      const sec = Math.max(1, Math.floor((Date.now() - startMs.current) / 1000));
      recordBestLow('sudoku-mini', sec, String);
      setDone(true);
    }
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">6×6 미니 스도쿠 (쉬움)</p>
      {!started && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      <div className="sudoku-grid">
        {grid.map((row, r) =>
          row.map((v, c) => (
            <div key={`${r}-${c}`} className="sudoku-cell">
              {fixed[r][c] !== 0 ? (
                <span>{fixed[r][c]}</span>
              ) : started ? (
                <select
                  value={v || 0}
                  onChange={(e) => setCell(r, c, Number(e.target.value))}
                >
                  <option value={0}> </option>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              ) : (
                <span> </span>
              )}
            </div>
          ))
        )}
      </div>
      {done && (
        <div className="game-panel__message game-panel__message--success">
          완성!
        </div>
      )}
    </div>
  );
}

export default SudokuMiniGame;