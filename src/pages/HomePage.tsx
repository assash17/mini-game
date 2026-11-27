import { Link } from 'react-router-dom';
import GameMetaBlock from '@/components/GameMetaBlock';
import {
  CATEGORY_LABEL,
  CATEGORY_ORDER,
  DEVELOPMENT_BADGE_LABEL,
  getRecordDisplay,
  listGamesByCategory,
} from '@/games/registry';
import { getRecentPlays } from '@/lib/recentPlay';

function HomePage() {
  const recent = new Set(getRecentPlays());
  const byCategory = listGamesByCategory();

  return (
    <div className="home">
      <p className="home__lead">플레이할 미니게임을 선택하세요. (총 30종)</p>
      {CATEGORY_ORDER.map((cat) => {
        const games = byCategory[cat];
        if (!games?.length) {
          return null;
        }
        return (
          <section key={cat} className="home__section">
            <h2 className="home__category">{CATEGORY_LABEL[cat]}</h2>
            <ul className="game-grid">
              {games.map((game) => {
                const record = getRecordDisplay(game.slug);
                return (
                  <li key={game.slug}>
                    <Link to={`/game/${game.slug}`} className="game-card">
                      <div className="game-card__head">
                        <h3 className="game-card__title">{game.title}</h3>
                        <div className="game-card__badges">
                          {game.inDevelopment && (
                            <span className="game-card__badge game-card__badge--dev">
                              {DEVELOPMENT_BADGE_LABEL}
                            </span>
                          )}
                          {recent.has(game.slug) && (
                            <span className="game-card__badge game-card__badge--recent">
                              최근
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="game-card__desc">{game.description}</p>
                      <div className="game-card__footer">
                        <GameMetaBlock
                          game={game}
                          surface="card"
                          className="game-meta game-meta--card"
                        />
                        <p
                          className={
                            record
                              ? 'game-card__record'
                              : 'game-card__record game-card__record--empty'
                          }
                        >
                          {record ?? '최고 기록 없음'}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export default HomePage;