import { DEVELOPMENT_NOTICE } from '@/games/registry';

type Props = {
  title?: string;
};

function GameDevelopmentNotice({ title }: Props) {
  return (
    <div className="game-dev-notice" role="status">
      <span className="game-dev-notice__badge">개발 중</span>
      <p className="game-dev-notice__text">
        {title ? (
          <>
            <strong>{title}</strong> {DEVELOPMENT_NOTICE}
          </>
        ) : (
          DEVELOPMENT_NOTICE
        )}
      </p>
    </div>
  );
}

export default GameDevelopmentNotice;