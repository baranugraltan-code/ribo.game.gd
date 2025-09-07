import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import GameCard from "@/components/game-card";
import type { GameWithServerCount } from "@shared/schema";

export default function Games() {
  const [searchQuery, setSearchQuery] = useState("");

  const { data: games, isLoading } = useQuery<GameWithServerCount[]>({
    queryKey: ["/api/games"],
  });

  const filteredGames = games?.filter(game =>
    game.name.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen py-24" data-testid="games-page">
      <div className="container mx-auto px-4">
        <div className="mb-12">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <h2 className="text-4xl font-bold gradient-text" data-testid="page-title">Popular Games</h2>
            
            {/* Search Bar */}
            <div className="relative max-w-md w-full">
              <Input
                type="text"
                placeholder="Search games..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-muted border border-border rounded-xl px-4 py-3 pl-12 text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                data-testid="input-search"
              />
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            </div>
          </div>
        </div>

        {/* Ad Banner */}
        <div className="mb-8">
          <div className="glass-card rounded-xl p-6 border-dashed border-2 border-muted text-center" data-testid="ad-banner-games">
            <p className="text-muted-foreground">Advertisement Space - Between Header and Games</p>
          </div>
        </div>

        {/* Games Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="glass-card rounded-xl overflow-hidden animate-pulse" data-testid={`skeleton-game-${i}`}>
                <div className="aspect-square bg-muted"></div>
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-muted rounded"></div>
                  <div className="h-3 bg-muted rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredGames.length === 0 ? (
          <div className="text-center py-12" data-testid="no-games-message">
            <p className="text-muted-foreground text-lg">
              {searchQuery ? "No games found matching your search." : "No games available."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6" data-testid="games-grid">
            {filteredGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}

        {/* Ad Banner Between Games */}
        {filteredGames.length > 0 && (
          <div className="mt-12 mb-8">
            <div className="glass-card rounded-xl p-6 border-dashed border-2 border-muted text-center" data-testid="ad-banner-between">
              <p className="text-muted-foreground">Advertisement Space - Between Game Cards</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
