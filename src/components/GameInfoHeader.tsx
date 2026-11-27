import type { GameMeta } from '@/games/registry';
import { getRecordDisplay } from '@/games/registry';
import GameMetaBlock from './GameMetaBlock';

type GameInfoHeaderProps = {
  game: GameMeta;
};

function GameInfoHeader({ game }: GameInfoHeaderProps) {
  const record = getRecordDisplay(game.slug);

  return (
    <header className="game-info">
      <h2 className="game-info__title">{game.title}</h2>
      <p className="game-info__desc">{game.description}</p>
      <GameMetaBlock
        game={game}
        surface="play"
        className="game-meta game-meta--play"
      />
      <p
        className={
          record
            ? 'game-info__record'
            : 'game-info__record game-info__record--empty'
        }
      >
        {record ? `최고 기록 · ${record}` : '최고 기록 없음'}
      </p>
    </header>
  );
}

export default GameInfoHeader;