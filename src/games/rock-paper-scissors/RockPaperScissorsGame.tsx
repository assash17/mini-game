import { useEffect, useReducer, useRef, useState } from 'react';
import { recordBestHigh } from '@/lib/gameRecords';
import {
  compareHands,
  HAND_EMOJI,
  HAND_LABEL,
  type Hand,
  HANDS,
  nextHand,
} from './logic/rsp';

const ROUNDS_TO_WIN = 2;

type Speed = 'slow' | 'normal' | 'fast';
const SPEED_MS: Record<Speed, number> = { slow: 140, normal: 100, fast: 65 };

type State = {
  computerHand: Hand;
  result: string;
  score: number;
  streak: number;
  bestStreak: number;
  running: boolean;
  playerPick: Hand | null;
  roundWins: number;
  roundLosses: number;
  matchMessage: string;
};

type Action =
  | { type: 'TICK' }
  | { type: 'START' }
  | { type: 'STOP' }
  | { type: 'OUTCOME'; player: Hand; outcome: 'win' | 'lose' | 'draw' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'TICK':
      return { ...state, computerHand: nextHand(state.computerHand) };
    case 'START':
      return {
        ...state,
        running: true,
        playerPick: null,
        result: '',
        roundWins: 0,
        roundLosses: 0,
        matchMessage: '3판 2선승',
      };
    case 'STOP':
      return { ...state, running: false };
    case 'OUTCOME': {
      const messages = {
        win: '이겼습니다.',
        lose: '졌습니다.',
        draw: '비겼습니다.',
      };
      let roundWins = state.roundWins;
      let roundLosses = state.roundLosses;
      let streak = state.streak;
      let bestStreak = state.bestStreak;
      let score = state.score;
      let matchMessage = state.matchMessage;

      if (action.outcome === 'win') {
        roundWins += 1;
        streak += 1;
        score += 1;
        if (streak > bestStreak) {
          bestStreak = streak;
          recordBestHigh('rock-paper-scissors', streak);
        }
      } else if (action.outcome === 'lose') {
        roundLosses += 1;
        streak = 0;
        score -= 1;
      } else {
        matchMessage = '비겼습니다. 계속 진행';
      }

      if (roundWins >= ROUNDS_TO_WIN) {
        matchMessage = '매치 승리!';
      } else if (roundLosses >= ROUNDS_TO_WIN) {
        matchMessage = '매치 패배…';
      }

      return {
        ...state,
        running: roundWins < ROUNDS_TO_WIN && roundLosses < ROUNDS_TO_WIN,
        playerPick: action.player,
        result: messages[action.outcome],
        roundWins,
        roundLosses,
        streak,
        bestStreak,
        score,
        matchMessage,
      };
    }
    default:
      return state;
  }
}

const initialState: State = {
  computerHand: 'R',
  result: '',
  score: 0,
  streak: 0,
  bestStreak: 0,
  running: false,
  playerPick: null,
  roundWins: 0,
  roundLosses: 0,
  matchMessage: '',
};

function RockPaperScissorsGame() {
  const [speed, setSpeed] = useState<Speed>('normal');
  const [state, dispatch] = useReducer(reducer, initialState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!state.running) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = setInterval(
      () => dispatch({ type: 'TICK' }),
      SPEED_MS[speed]
    );
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [state.running, speed]);

  const handleStart = () => dispatch({ type: 'START' });

  const handlePick = (player: Hand) => {
    if (!state.running) {
      return;
    }
    dispatch({ type: 'STOP' });
    const outcome = compareHands(player, state.computerHand);
    dispatch({ type: 'OUTCOME', player, outcome });
  };

  return (
    <div className="game-panel">
      <label>
        속도{' '}
        <select value={speed} onChange={(e) => setSpeed(e.target.value as Speed)}>
          <option value="slow">느림</option>
          <option value="normal">보통</option>
          <option value="fast">빠름</option>
        </select>
      </label>
      <p className="game-record-line">
        매치 {state.roundWins} : {state.roundLosses} · 연승 {state.streak} (최고{' '}
        {state.bestStreak})
      </p>
      <div>컴퓨터 선택</div>
      <div className="rsp-emoji" aria-label={HAND_LABEL[state.computerHand]}>
        {HAND_EMOJI[state.computerHand]}
      </div>
      {state.playerPick && (
        <div>
          내 선택: {HAND_LABEL[state.playerPick]} {HAND_EMOJI[state.playerPick]}
        </div>
      )}
      <div>내 선택</div>
      {HANDS.map((hand) => (
        <button
          key={hand}
          type="button"
          onClick={() => handlePick(hand)}
          disabled={!state.running}
        >
          {HAND_LABEL[hand]}
        </button>
      ))}
      <button type="button" onClick={handleStart}>
        {state.running ? '진행 중…' : '시작 / 재시작'}
      </button>
      {state.result && (
        <div className="game-feedback-pop">{state.result}</div>
      )}
      {state.matchMessage && <div>{state.matchMessage}</div>}
      <div>점수: {state.score}</div>
    </div>
  );
}

export default RockPaperScissorsGame;