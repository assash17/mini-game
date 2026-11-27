import { useEffect, useRef, useState } from 'react';
import { readRecord, writeRecord } from '@/lib/gameRecords';
import {
  boardFull,
  checkWinner,
  COLS,
  dropInColumn,
  emptyBoard,
  pickCpuColumn,
  type Board,
  type Player,
} from './logic/connectFour';

type Result = '' | 'win' | 'lose' | 'draw';

function ConnectFourGame() {
  const [board, setBoard] = useState<Board>(emptyBoard);
  const [started, setStarted] = useState(false);
  const [turn, setTurn] = useState<Player>('R');
  const [result, setResult] = useState<Result>('');
  const [wins, setWins] = useState(() => Number(readRecord('connect-four') ?? 0));
  const counted = useRef(false);

  const human: Player = 'R';
  const cpu: Player = 'Y';

  const start = () => {
    setBoard(emptyBoard());
    setTurn(human);
    setResult('');
    setStarted(true);
    counted.current = false;
  };

  useEffect(() => {
    if (!started || result || turn !== cpu) {
      return;
    }
    const t = window.setTimeout(() => {
      const col = pickCpuColumn(board, cpu, human);
      const next = dropInColumn(board, col, cpu);
      if (!next) {
        return;
      }
      setBoard(next);
      if (checkWinner(next, cpu)) {
        setResult('lose');
      } else if (boardFull(next)) {
        setResult('draw');
      } else {
        setTurn(human);
      }
    }, 350);
    return () => clearTimeout(t);
  }, [board, turn, result, started, cpu, human]);

  useEffect(() => {
    if (result === 'win' && !counted.current) {
      counted.current = true;
      setWins((w) => {
        const n = w + 1;
        writeRecord('connect-four', String(n));
        return n;
      });
    }
  }, [result]);

  const onCol = (col: number) => {
    if (!started || result || turn !== human) {
      return;
    }
    const next = dropInColumn(board, col, human);
    if (!next) {
      return;
    }
    setBoard(next);
    if (checkWinner(next, human)) {
      setResult('win');
    } else if (boardFull(next)) {
      setResult('draw');
    } else {
      setTurn(cpu);
    }
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">누적 승리 {wins} · 내 빨강(R) · CPU 노랑(Y)</p>
      {!started && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      <table className="connect-four-board">
        <tbody>
          {board.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td
                  key={c}
                  className={
                    cell === 'R'
                      ? 'connect-four--r'
                      : cell === 'Y'
                        ? 'connect-four--y'
                        : ''
                  }
                />
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {started && !result && (
        <div className="connect-four-cols">
          {Array.from({ length: COLS }, (_, c) => (
            <button key={c} type="button" onClick={() => onCol(c)}>
              ↓{c + 1}
            </button>
          ))}
        </div>
      )}
      {result && (
        <>
          <div className="game-panel__message game-feedback-pop">
            {result === 'win' ? '승리!' : result === 'lose' ? '패배' : '무승부'}
          </div>
          <button type="button" onClick={start}>
            다시 하기
          </button>
        </>
      )}
    </div>
  );
}

export default ConnectFourGame;