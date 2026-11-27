import { useCallback, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import { useKeyboard } from '@/games/shared/useKeyboard';
import {
  createGame,
  maxTile,
  moveAndSpawn,
  type Board,
  type Dir,
} from './logic/tile2048';

function Tile2048Game() {
  const [board, setBoard] = useState<Board>(() => createGame());
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const [started, setStarted] = useState(false);

  const doMove = useCallback(
    (dir: Dir) => {
      if (over || !started) {
        return;
      }
      setBoard((b) => {
        const r = moveAndSpawn(b, dir);
        if (r.moved) {
          setScore((s) => s + r.score);
          const mx = maxTile(r.board);
          recordBestHigh('tile-2048', mx);
          setOver(r.over);
          return r.board;
        }
        return b;
      });
    },
    [over, started]
  );

  useKeyboard(started && !over, (code) => {
    const map: Record<string, Dir> = {
      ArrowUp: 'up',
      ArrowDown: 'down',
      ArrowLeft: 'left',
      ArrowRight: 'right',
    };
    if (map[code]) {
      doMove(map[code]);
    }
  });

  const reset = () => {
    setBoard(createGame());
    setScore(0);
    setOver(false);
    setStarted(true);
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">점수 {score} · 최대 타일 {maxTile(board)}</p>
      {!started && (
        <button type="button" onClick={reset}>
          게임 시작
        </button>
      )}
      <div className="tile-2048-grid">
        {board.map((row, ri) =>
          row.map((v, ci) => (
            <div key={`${ri}-${ci}`} className="tile-2048-cell">
              {v || ''}
            </div>
          ))
        )}
      </div>
      <p className="game-record-line">방향키로 타일을 밀어 합치세요.</p>
      {over && (
        <>
          <div className="game-panel__message game-feedback-pop">게임 오버</div>
          <button type="button" onClick={reset}>
            다시 하기
          </button>
        </>
      )}
    </div>
  );
}

export default Tile2048Game;