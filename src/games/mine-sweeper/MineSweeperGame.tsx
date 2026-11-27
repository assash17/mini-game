import { useCallback, useEffect, useReducer, useState } from 'react';
import { recordBestLow } from '@/lib/gameRecords';
import {
  CODE,
  type CellCode,
  countFlags,
  createEmptyBoard,
  isWin,
  MINE_PRESETS,
  openCellOnBoard,
  parseBoardConfig,
  plantMines,
  revealAllMines,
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
  minesPlaced: boolean;
  preset: string;
};

type Action =
  | { type: 'START'; row: number; col: number; mine: number; preset: string }
  | { type: 'TICK' }
  | { type: 'OPEN'; row: number; col: number }
  | { type: 'MINE' }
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
  minesPlaced: false,
  preset: 'easy',
};

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START':
      return {
        tableData: createEmptyBoard(action.row, action.col),
        timer: 0,
        result: '',
        halted: false,
        openedCount: 0,
        mineCount: action.mine,
        rows: action.row,
        cols: action.col,
        minesPlaced: false,
        preset: action.preset,
      };
    case 'TICK':
      return { ...state, timer: state.timer + 1 };
    case 'OPEN': {
      if (state.halted) {
        return state;
      }
      let board = state.tableData;
      if (!state.minesPlaced) {
        board = plantMines(board, state.mineCount, action.row, action.col);
      }
      const openResult = openCellOnBoard(board, action.row, action.col);
      if (openResult.hitMine) {
        return {
          ...state,
          tableData: revealAllMines(openResult.board),
          minesPlaced: true,
          halted: true,
          result: '지뢰를 밟았습니다.',
        };
      }
      const openedCount = state.openedCount + openResult.openedCells;
      const won = isWin(openedCount, state.rows, state.cols, state.mineCount);
      if (won && state.preset === 'easy') {
        recordBestLow('mine-sweeper', state.timer, String);
      }
      return {
        ...state,
        tableData: openResult.board,
        minesPlaced: true,
        openedCount,
        halted: won,
        result: won ? `승리! (${state.timer}초)` : state.result,
      };
    }
    case 'MINE':
      if (state.halted) {
        return state;
      }
      return {
        ...state,
        tableData: revealAllMines(state.tableData),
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

function cellLabel(code: CellCode, revealed: boolean): string {
  if (code === CODE.MINE && revealed) {
    return '💣';
  }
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

function cellClass(code: CellCode, revealed: boolean): string {
  if (code === CODE.MINE && revealed) {
    return 'mine-cell mine-cell--open mine-cell--mine';
  }
  if (code === CODE.NORMAL || code === CODE.MINE) {
    return 'mine-cell mine-cell--closed';
  }
  if (code === CODE.FLAG || code === CODE.FLAG_MINE) {
    return 'mine-cell mine-cell--flag';
  }
  if (code === CODE.CLICKED_MINE) {
    return 'mine-cell mine-cell--boom';
  }
  if (code >= 0) {
    return 'mine-cell mine-cell--open';
  }
  return 'mine-cell';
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

  const startGame = useCallback(
    (row: number, col: number, mine: number, preset: string) => {
      dispatch({ type: 'START', row, col, mine, preset });
    },
    []
  );

  const startPreset = (id: string) => {
    const p = MINE_PRESETS.find((x) => x.id === id);
    if (!p) {
      return;
    }
    setForm({
      row: String(p.row),
      col: String(p.col),
      mine: String(p.mine),
    });
    setFormError('');
    startGame(p.row, p.col, p.mine, p.id);
  };

  const startCustom = useCallback(() => {
    const config = parseBoardConfig(form.row, form.col, form.mine);
    if (!config) {
      setFormError('세로·가로는 1 이상, 지뢰는 칸 수보다 적어야 합니다.');
      return;
    }
    setFormError('');
    startGame(config.row, config.col, config.mine, 'custom');
  }, [form, startGame]);

  const onCellOpen = (row: number, col: number) => {
    if (state.halted) {
      return;
    }
    const code = state.tableData[row][col];
    if (code >= 0) {
      return;
    }
    if (code === CODE.FLAG || code === CODE.FLAG_MINE) {
      return;
    }
    dispatch({ type: 'OPEN', row, col });
  };

  const onCellContext = (e: React.MouseEvent, row: number, col: number) => {
    e.preventDefault();
    if (state.halted) {
      return;
    }
    dispatch({ type: 'FLAG', row, col });
  };

  const flags =
    state.tableData.length > 0 ? countFlags(state.tableData) : 0;
  const minesLeft = Math.max(0, state.mineCount - flags);
  const boardSpan =
    state.cols > 0 && state.rows > 0
      ? Math.max(state.cols, state.rows)
      : 10;
  const boardWrapStyle = {
    '--mine-cols': state.cols,
    '--mine-rows': state.rows,
    '--mine-span': boardSpan,
  } as React.CSSProperties;

  return (
    <div className="game-panel">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {MINE_PRESETS.map((p) => (
          <button key={p.id} type="button" onClick={() => startPreset(p.id)}>
            {p.label}
          </button>
        ))}
      </div>
      <fieldset className="mine-custom-form">
        <legend>커스텀 보드</legend>
        <p className="game-record-line mine-custom-form__intro">
          세로·가로로 칸 개수를 정하고, 그중 몇 칸에 지뢰를 넣을지 정합니다.
        </p>
        <div className="mine-custom-form__fields">
          <label className="mine-custom-form__field">
            <span className="mine-custom-form__label">세로 (행)</span>
            <span className="mine-custom-form__hint">위에서 아래로 줄 수</span>
            <input
              name="row"
              type="number"
              min={1}
              value={form.row}
              onChange={(e) => setForm((f) => ({ ...f, row: e.target.value }))}
            />
          </label>
          <label className="mine-custom-form__field">
            <span className="mine-custom-form__label">가로 (열)</span>
            <span className="mine-custom-form__hint">왼쪽에서 오른쪽 칸 수</span>
            <input
              name="col"
              type="number"
              min={1}
              value={form.col}
              onChange={(e) => setForm((f) => ({ ...f, col: e.target.value }))}
            />
          </label>
          <label className="mine-custom-form__field">
            <span className="mine-custom-form__label">지뢰 개수</span>
            <span className="mine-custom-form__hint">
              전체 칸(세로×가로)보다 적게
            </span>
            <input
              name="mine"
              type="number"
              min={1}
              value={form.mine}
              onChange={(e) => setForm((f) => ({ ...f, mine: e.target.value }))}
            />
          </label>
        </div>
        <button type="button" onClick={startCustom}>
          커스텀 시작
        </button>
      </fieldset>
      {formError && (
        <div className="game-panel__message game-panel__message--fail">{formError}</div>
      )}
      {!state.halted && state.tableData.length > 0 && (
        <div>
          ⏱ {state.timer}초 · 🚩 {minesLeft}
        </div>
      )}
      {state.tableData.length > 0 && (
        <div className="mine-board-wrap" style={boardWrapStyle}>
          <table className="mine-board">
            <tbody>
              {state.tableData.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((code, colIndex) => (
                    <td
                      key={colIndex}
                      className={cellClass(code, state.halted)}
                      onClick={() => onCellOpen(rowIndex, colIndex)}
                      onContextMenu={(e) =>
                        onCellContext(e, rowIndex, colIndex)
                      }
                    >
                      {cellLabel(code, state.halted)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {state.result && (
        <div className="game-panel__message game-feedback-pop">{state.result}</div>
      )}
      <p className="game-record-line">좌클릭: 열기 · 우클릭: 깃발 · 첫 클릭은 안전</p>
    </div>
  );
}

export default MineSweeperGame;