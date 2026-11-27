import { Navigate, useParams } from 'react-router-dom';
import { getGameBySlug } from '@/games/registry';

function GamePage() {
  const { slug } = useParams<{ slug: string }>();
  const game = slug ? getGameBySlug(slug) : undefined;

  if (!game) {
    return <Navigate to="/" replace />;
  }

  const GameComponent = game.component;
  return <GameComponent />;
}

export default GamePage;