import { Link } from 'react-router-dom';
import { gameRegistry } from '@/games/registry';

function HomePage() {
  return (
    <div className="home">
      <p className="home__lead">플레이할 미니게임을 선택하세요.</p>
      <ul className="game-grid">
        {gameRegistry.map((game) => (
          <li key={game.slug}>
            <Link to={`/game/${game.slug}`} className="game-card">
              <h2 className="game-card__title">{game.title}</h2>
              <p className="game-card__desc">{game.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default HomePage;