import { Link } from 'react-router-dom';
import {
  CATEGORY_LABEL,
  CATEGORY_ORDER,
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
                      <h3 className="game-card__title">
                        {game.title}
                        {recent.has(game.slug) ? ' · 최근' : ''}
                      </h3>
                      <p className="game-card__desc">{game.description}</p>
                      <p className="game-card__meta">{game.estimate}</p>
                      {record && (
                        <p className="game-card__record">{record}</p>
                      )}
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