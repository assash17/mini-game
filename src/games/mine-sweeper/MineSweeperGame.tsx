import { useCallback, useEffect, useReducer, useState } from 'react';
import {
  CODE,
  type CellCode,
  isWin,
  makeGameBoard,
  openCellOnBoard,
  parseBoardConfig,
  toggleFlagOnBoard,
} from './logic/mineSweeper';

type GameState = {
  tableData: CellCode[][];
  timer: number;
  result: string;
  halted: boolean;
  openedCount: number;
  mineCount: number;
  rows: number;
  cols: number;
};

type Action =
  | { type: 'START'; row: number; col: number; mine: number }
  | { type: 'TICK' }
  | { type: 'OPEN'; row: number; col: number }
  | { type: 'MINE'; row: number; col: number }
  | { type: 'FLAG'; row: number; col: number };

const emptyState: GameState = {
  tableData: [],
  timer: 0,
  result: '',
  halted: true,
  openedCount: 0,
  mineCount: 0,
  rows: 0,
  cols: 0,
};

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START':
      return {
        tableData: makeGameBoard(action.row, action.col, action.mine),
        timer: 0,
        result: '',
        halted: false,
        openedCount: 0,
        mineCount: action.mine,
        rows: action.row,
        cols: action.col,
      };
    case 'TICK':
      return { ...state, timer: state.timer + 1 };
    case 'OPEN': {
      if (state.halted) {
        return state;
      }
      const { board, openedCells } = openCellOnBoard(
        state.tableData,
        action.row,
        action.col
      );
      const openedCount = state.openedCount + openedCells;
      const won = isWin(openedCount, state.rows, state.cols, state.mineCount);
      return {
        ...state,
        tableData: board,
        openedCount,
        halted: won,
        result: won ? `승리하셨습니다. (걸린 시간: ${state.timer}초)` : state.result,
      };
    }
    case 'MINE':
      if (state.halted) {
        return state;
      }
      return {
        ...state,
        tableData: state.tableData.map((row, i) =>
          row.map((cell, j) =>
            i === action.row && j === action.col ? CODE.CLICKED_MINE : cell
          )
        ),
        halted: true,
        result: '지뢰를 밟았습니다.',
      };
    case 'FLAG':
      if (state.halted) {
        return state;
      }
      return {
        ...state,
        tableData: toggleFlagOnBoard(state.tableData, action.row, action.col),
      };
    default:
      return state;
  }
}

function cellLabel(code: CellCode): string {
  if (code === CODE.NORMAL || code === CODE.MINE) {
    return '';
  }
  if (code === CODE.CLICKED_MINE) {
    return '펑';
  }
  if (code === CODE.FLAG || code === CODE.FLAG_MINE) {
    return '🚩';
  }
  if (code >= 0) {
    return code === 0 ? '' : String(code);
  }
  return '';
}

function cellStyle(code: CellCode): React.CSSProperties {
  const base: React.CSSProperties = {
    border: '1px solid var(--color-border)',
    width: 32,
    height: 32,
    textAlign: 'center',
    userSelect: 'none',
    fontSize: '0.85rem',
  };
  if (code === CODE.NORMAL || code === CODE.MINE) {
    return { ...base, backgroundColor: '#444' };
  }
  if (code === CODE.FLAG || code === CODE.FLAG_MINE) {
    return { ...base, backgroundColor: '#7f1d1d' };
  }
  if (code === CODE.CLICKED_MINE) {
    return { ...base, backgroundColor: '#dc2626' };
  }
  return { ...base, backgroundColor: '#e7ecf3', color: '#1a2332' };
}

function MineSweeperGame() {
  const [state, dispatch] = useReducer(reducer, emptyState);
  const [form, setForm] = useState({ row: '10', col: '10', mine: '15' });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (state.halted) {
      return;
    }
    const id = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(id);
  }, [state.halted]);

  const startGame = useCallback(() => {
    const config = parseBoardConfig(form.row, form.col, form.mine);
    if (!config) {
      setFormError('세로·가로는 1 이상, 지뢰는 칸 수보다 적어야 합니다.');
      return;
    }
    setFormError('');
    dispatch({
      type: 'START',
      row: config.row,
      col: config.col,
      mine: config.mine,
    });
  }, [form]);

  const onCellClick = (row: number, col: number, code: CellCode) => {
    if (state.halted) {
      return;
    }
    if (code >= 0) {
      return;
    }
    if (code === CODE.FLAG || code === CODE.FLAG_MINE) {
      return;
    }
    if (code === CODE.NORMAL) {
      dispatch({ type: 'OPEN', row, col });
    } else if (code === CODE.MINE) {
      dispatch({ type: 'MINE', row, col });
    }
  };

  const onCellContext = (e: React.MouseEvent, row: number, col: number, code: CellCode) => {
    e.preventDefault();
    if (state.halted) {
      return;
    }
    if (
      code === CODE.NORMAL ||
      code === CODE.MINE ||
      code === CODE.FLAG ||
      code === CODE.FLAG_MINE
    ) {
      dispatch({ type: 'FLAG', row, col });
    }
  };

  return (
    <div className="game-panel">
      <div>
        <input
          name="row"
          type="number"
          min={1}
          placeholder="세로"
          value={form.row}
          onChange={(e) => setForm((f) => ({ ...f, row: e.target.value }))}
        />
        <input
          name="col"
          type="number"
          min={1}
          placeholder="가로"
          value={form.col}
          onChange={(e) => setForm((f) => ({ ...f, col: e.target.value }))}
        />
        <input
          name="mine"
          type="number"
          min={1}
          placeholder="지뢰 개수"
          value={form.mine}
          onChange={(e) => setForm((f) => ({ ...f, mine: e.target.value }))}
        />
        <button type="button" onClick={startGame}>
          시작
        </button>
      </div>
      {formError && (
        <div className="game-panel__message game-panel__message--fail">{formError}</div>
      )}
      {!state.halted && state.tableData.length > 0 && <div>⏱ {state.timer}초</div>}
      {state.tableData.length > 0 && (
        <table>
          <tbody>
            {state.tableData.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((code, colIndex) => (
                  <td
                    key={colIndex}
                    style={cellStyle(code)}
                    onClick={() => onCellClick(rowIndex, colIndex, code)}
                    onContextMenu={(e) =>
                      onCellContext(e, rowIndex, colIndex, code)
                    }
                  >
                    {cellLabel(code)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {state.result && (
        <div className="game-panel__message">{state.result}</div>
      )}
      <p style={{ fontSize: '0.8rem', color: 'var(--color-muted)' }}>
        좌클릭: 열기 · 우클릭: 깃발
      </p>
    </div>
  );
}

export default MineSweeperGame;