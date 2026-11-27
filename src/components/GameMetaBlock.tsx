import type { GameMeta, GameMetaSurface } from '@/games/registry';
import { listGameMetaRows } from '@/games/registry';

type GameMetaBlockProps = {
  game: GameMeta;
  className?: string;
  surface?: GameMetaSurface;
};

function GameMetaBlock({
  game,
  className = 'game-meta',
  surface = 'play',
}: GameMetaBlockProps) {
  const rows = listGameMetaRows(game, surface);
  if (!rows.length) {
    return null;
  }
  return (
    <dl className={className}>
      {rows.map(({ label, value }) => (
        <div key={label} className="game-meta__row">
          <dt className="game-meta__label">{label}</dt>
          <dd className="game-meta__value">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default GameMetaBlock;