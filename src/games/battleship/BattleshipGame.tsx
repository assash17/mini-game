import { useMemo, useState } from 'react';
import { recordBestLow } from '@/lib/gameRecords';
import {
  allSunk,
  cellStatus,
  cpuShot,
  fire,
  placeShips,
  SIZE,
  type ShipState,
} from './logic/battleship';

function BattleshipGame() {
  const enemy = useMemo(() => placeShips(), []);
  const playerShips = useMemo(() => placeShips(), []);
  const [enemyView, setEnemyView] = useState<ShipState>(() => ({
    ships: enemy.ships,
    shots: new Set(),
  }));
  const [playerView, setPlayerView] = useState<ShipState>(() => ({
    ships: playerShips.ships,
    shots: new Set(),
  }));
  const [started, setStarted] = useState(false);
  const [turns, setTurns] = useState(0);
  const [phase, setPhase] = useState<'play' | 'win' | 'lose'>('play');

  const start = () => {
    const e = placeShips();
    const p = placeShips();
    setEnemyView({ ships: e.ships, shots: new Set() });
    setPlayerView({ ships: p.ships, shots: new Set() });
    setStarted(true);
    setTurns(0);
    setPhase('play');
  };

  const shootEnemy = (r: number, c: number) => {
    if (!started || phase !== 'play') {
      return;
    }
    const next = fire(enemyView, r, c);
    if (next.shots.size === enemyView.shots.size) {
      return;
    }
    const t = turns + 1;
    setEnemyView(next);
    setTurns(t);
    if (allSunk(next)) {
      recordBestLow('battleship', t, String);
      setPhase('win');
      return;
    }
    const shot = cpuShot(playerView);
    if (shot) {
      const after = fire(playerView, shot[0], shot[1]);
      setPlayerView(after);
      if (allSunk(after)) {
        setPhase('lose');
      }
    }
  };

  return (
    <div className="game-panel">
      <p className="game-record-line">5×5 함선전 · 턴 {turns} · 적 격판을 클릭</p>
      {!started && (
        <button type="button" onClick={start}>
          게임 시작
        </button>
      )}
      <div className="ship-grid">
        {Array.from({ length: SIZE * SIZE }, (_, i) => {
          const r = Math.floor(i / SIZE);
          const c = i % SIZE;
          const st = cellStatus(enemyView, r, c);
          return (
            <button
              key={i}
              type="button"
              className={`ship-cell ship-cell--${st}`}
              onClick={() => shootEnemy(r, c)}
              disabled={!started || phase !== 'play' || st !== 'none'}
            />
          );
        })}
      </div>
      {phase === 'win' && (
        <div className="game-panel__message game-panel__message--success">
          승리! {turns}턴
        </div>
      )}
      {phase === 'lose' && (
        <div className="game-panel__message">패배 · 다시 도전하세요</div>
      )}
    </div>
  );
}

export default BattleshipGame;