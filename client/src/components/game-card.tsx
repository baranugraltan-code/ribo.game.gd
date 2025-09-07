import { Link } from "wouter";
import type { GameWithServerCount } from "@shared/schema";

interface GameCardProps {
  game: GameWithServerCount;
}

export default function GameCard({ game }: GameCardProps) {
  return (
    <Link href={`/games/${game.id}`}>
      <div className="game-card glass-card rounded-xl overflow-hidden cursor-pointer" data-testid={`card-game-${game.id}`}>
        <div className="aspect-square relative">
          <img 
            src={game.imageUrl} 
            alt={game.name} 
            className="w-full h-full object-cover" 
            data-testid={`img-game-${game.id}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-white mb-1 truncate" data-testid={`text-game-name-${game.id}`}>
            {game.name}
          </h3>
          <p className="text-sm text-muted-foreground" data-testid={`text-server-count-${game.id}`}>
            {game.serverCount} servers
          </p>
        </div>
      </div>
    </Link>
  );
}
