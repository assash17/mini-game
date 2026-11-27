import { useEffect, useRef, useState } from 'react';
import { recordBestLow } from '@/lib/gameRecords';
import { isSolved, shuffleBoard, tryMove } from './logic/slide15';

function Slide15Game() {
  const [board, setBoard] = useState<number[][] | null>(null);
  const [started, setStarted] = useState(false);
  const startMs = useRef(0);
  const [sec, setSec] = useState(0);

  const start = () => {
    setBoard(shuffleBoard());
    setStarted(true);
    startMs.current = Date.now();
    setSec(0);
  };

  useEffect(() => {
    if (!started || !board || isSolved(board)) {
      return;
    }
    const id = setInterval(() => {
      setSec(Math.floor((Date.now() - startMs.current) / 1000));
    }, 500);
    return () => clearInterval(id);
  }, [started, board]);

  const onCell = (r: number, c: number) => {
    if (!board) {
      return;
    }
    const next = tryMove(board, r, c);
    if (!next) {
      return;
    }
    setBoard(next);
    if (isSolved(next)) {
      const elapsed = Math.max(1, Math.floor((Date.now() - startMs.current) / 1000));
      recordBestLow('slide-15', elapsed, String);
      setSec(elapsed);
    }
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">
        {started ? `경과 ${sec}초` : '1~15을 순서대로 맞추세요.'}
      </p>
      {!started && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      {board && (
        <div className="slide-grid">
          {board.flatMap((row, r) =>
            row.map((v, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                className={`slide-tile${v === 0 ? ' slide-tile--empty' : ''}`}
                onClick={() => onCell(r, c)}
                disabled={!started}
              >
                {v || ''}
              </button>
            ))
          )}
        </div>
      )}
      {board && isSolved(board) && (
        <div className="game-panel__message game-panel__message--success">
          완료 {sec}초
        </div>
      )}
    </div>
  );
}

export default Slide15Game;