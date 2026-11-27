import { useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { getGameBySlug } from '@/games/registry';
import { touchRecentPlay } from '@/lib/recentPlay';

function GamePage() {
  const { slug } = useParams<{ slug: string }>();
  const game = slug ? getGameBySlug(slug) : undefined;

  useEffect(() => {
    if (slug) {
      touchRecentPlay(slug);
    }
  }, [slug]);

  if (!game) {
    return <Navigate to="/" replace />;
  }

  const GameComponent = game.component;
  return (
    <div aria-live="polite">
      <GameComponent />
    </div>
  );
}

export default GamePage;