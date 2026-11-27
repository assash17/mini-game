import { useEffect, useState } from 'react';
import { readRecord, writeRecord } from '@/lib/gameRecords';
import {
  applyMove,
  count,
  gameOver,
  initialBoard,
  pickCpuMove,
  validMoves,
  type Board,
} from './logic/reversi';

function ReversiGame() {
  const [board, setBoard] = useState<Board>(() => initialBoard());
  const [turn, setTurn] = useState<'B' | 'W'>('B');
  const [started, setStarted] = useState(false);
  const [wins, setWins] = useState(() => Number(readRecord('reversi') ?? 0));
  const counts = count(board);
  const ended = gameOver(board);

  const start = () => {
    setBoard(initialBoard());
    setTurn('B');
    setStarted(true);
  };

  const click = (r: number, c: number) => {
    if (!started || turn !== 'B' || ended) {
      return;
    }
    if (!validMoves(board, 'B').some(([rr, cc]) => rr === r && cc === c)) {
      return;
    }
    const next = applyMove(board, r, c, 'B');
    let nextTurn: 'B' | 'W' = 'W';
    if (validMoves(next, 'W').length === 0) {
      if (validMoves(next, 'B').length === 0) {
        setBoard(next);
        finish(next);
        return;
      }
      nextTurn = 'B';
    }
    setBoard(next);
    setTurn(nextTurn);
  };

  const finish = (b: Board) => {
    const { b: black, w: white } = count(b);
    if (black > white) {
      setWins((w) => {
        const n = w + 1;
        writeRecord('reversi', String(n));
        return n;
      });
    }
  };

  useEffect(() => {
    if (!started || ended || turn !== 'W') {
      return;
    }
    const id = window.setTimeout(() => {
      const move = pickCpuMove(board);
      if (!move) {
        if (validMoves(board, 'B').length === 0) {
          finish(board);
        } else {
          setTurn('B');
        }
        return;
      }
      const next = applyMove(board, move[0], move[1], 'W');
      let nextTurn: 'B' | 'W' = 'B';
      if (validMoves(next, 'B').length === 0) {
        if (validMoves(next, 'W').length === 0) {
          setBoard(next);
          finish(next);
          return;
        }
        nextTurn = 'W';
      }
      setBoard(next);
      setTurn(nextTurn);
    }, 400);
    return () => clearTimeout(id);
  }, [started, ended, turn, board]);

  const validB = new Set(validMoves(board, 'B').map(([r, c]) => `${r},${c}`));

  return (
    <div className="game-panel">
      <p className="game-record-line">
        6×6 오델로 · 흑(나) · 누적 승리 {wins} · B {counts.b} W {counts.w}
      </p>
      {!started && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      <table className="reversi-board">
        <tbody>
          {board.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c}>
                  <button
                    type="button"
                    className={`reversi-cell reversi-cell--${cell || 'empty'}${
                      validB.has(`${r},${c}`) && turn === 'B' ? ' reversi-cell--hint' : ''
                    }`}
                    onClick={() => click(r, c)}
                    disabled={!started || turn !== 'B' || ended}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {ended && (
        <div className="game-panel__message">
          종료 · {counts.b > counts.w ? '승리' : counts.b < counts.w ? '패배' : '무승부'}
        </div>
      )}
    </div>
  );
}

export default ReversiGame;