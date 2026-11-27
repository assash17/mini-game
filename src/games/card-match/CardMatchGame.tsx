import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { recordBestLow } from '@/lib/gameRecords';
import {
  allMatched,
  CARD_PRESETS,
  createDeck,
  type CardCell,
  type CardPreset,
} from './logic/cardMatch';

const FLIP_BACK_MS = 700;

type Phase = 'playing' | 'won';

type State = {
  deck: CardCell[];
  flipped: number[];
  phase: Phase;
  presetId: string;
  cols: number;
  rows: number;
};

type Action =
  | { type: 'START'; preset: CardPreset }
  | { type: 'FLIP'; index: number }
  | { type: 'MATCH'; a: number; b: number }
  | { type: 'UNFLIP' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'START':
      return {
        deck: createDeck(action.preset.cols, action.preset.rows),
        flipped: [],
        phase: 'playing',
        presetId: action.preset.id,
        cols: action.preset.cols,
        rows: action.preset.rows,
      };
    case 'FLIP': {
      if (state.phase !== 'playing') {
        return state;
      }
      if (state.flipped.length >= 2) {
        return state;
      }
      const cell = state.deck[action.index];
      if (!cell || cell.matched || state.flipped.includes(action.index)) {
        return state;
      }
      return { ...state, flipped: [...state.flipped, action.index] };
    }
    case 'MATCH': {
      const deck = state.deck.map((c, i) =>
        i === action.a || i === action.b ? { ...c, matched: true } : c
      );
      const won = allMatched(deck);
      return {
        ...state,
        deck,
        flipped: [],
        phase: won ? 'won' : 'playing',
      };
    }
    case 'UNFLIP':
      return { ...state, flipped: [] };
    default:
      return state;
  }
}

const initialPreset = CARD_PRESETS[0];
const initialState: State = {
  deck: [],
  flipped: [],
  phase: 'playing',
  presetId: initialPreset.id,
  cols: initialPreset.cols,
  rows: initialPreset.rows,
};

function CardMatchGame() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const [started, setStarted] = useState(false);
  const startMs = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const unflipTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startGame = useCallback((preset: CardPreset) => {
    if (unflipTimer.current) {
      clearTimeout(unflipTimer.current);
      unflipTimer.current = null;
    }
    dispatch({ type: 'START', preset });
    startMs.current = Date.now();
    setElapsed(0);
    setStarted(true);
  }, []);

  useEffect(() => {
    if (!started || state.phase === 'won') {
      return;
    }
    const id = setInterval(() => {
      if (startMs.current !== null) {
        setElapsed(Math.floor((Date.now() - startMs.current) / 1000));
      }
    }, 500);
    return () => clearInterval(id);
  }, [started, state.phase]);

  useEffect(() => {
    if (state.flipped.length !== 2) {
      return;
    }
    const [a, b] = state.flipped;
    const ca = state.deck[a];
    const cb = state.deck[b];
    if (ca.emoji === cb.emoji) {
      dispatch({ type: 'MATCH', a, b });
    } else {
      unflipTimer.current = setTimeout(() => {
        dispatch({ type: 'UNFLIP' });
        unflipTimer.current = null;
      }, FLIP_BACK_MS);
    }
    return () => {
      if (unflipTimer.current) {
        clearTimeout(unflipTimer.current);
      }
    };
  }, [state.flipped, state.deck]);

  useEffect(() => {
    if (state.phase !== 'won' || startMs.current === null) {
      return;
    }
    const sec = Math.max(1, Math.floor((Date.now() - startMs.current) / 1000));
    if (state.presetId === 'easy') {
      recordBestLow('card-match', sec, String);
    }
    setElapsed(sec);
  }, [state.phase, state.presetId]);

  const onCard = (index: number) => {
    dispatch({ type: 'FLIP', index });
  };

  const gridStyle = {
    '--card-cols': state.cols,
    '--card-rows': state.rows,
  } as React.CSSProperties;

  return (
    <div className="game-panel card-match">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {CARD_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => startGame(p)}
          >
            {p.label}
          </button>
        ))}
      </div>
      {started && (
        <p className="game-record-line">
          경과 {elapsed}초
          {state.phase === 'won' ? ' · 완료!' : ''}
        </p>
      )}
      {!started && (
        <p className="game-record-line">난이도를 골라 시작하세요.</p>
      )}
      {state.deck.length > 0 && (
        <div className="card-grid" style={gridStyle}>
          {state.deck.map((card, index) => {
            const faceUp =
              card.matched || state.flipped.includes(index);
            return (
              <button
                key={card.id}
                type="button"
                className={`card${card.matched ? ' card--matched' : ''}${
                  faceUp ? ' card--face-up' : ''
                }`}
                onClick={() => onCard(index)}
                disabled={
                  state.phase !== 'playing' ||
                  card.matched ||
                  state.flipped.length >= 2 ||
                  state.flipped.includes(index)
                }
                aria-label={faceUp ? card.emoji : '뒷면'}
              >
                <span className="card__back">?</span>
                <span className="card__front" aria-hidden={!faceUp}>
                  {card.emoji}
                </span>
              </button>
            );
          })}
        </div>
      )}
      {state.phase === 'won' && (
        <div className="game-panel__message game-panel__message--success game-feedback-pop">
          모든 짝을 맞췄습니다! ({elapsed}초)
        </div>
      )}
    </div>
  );
}

export default CardMatchGame;