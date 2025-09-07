import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Search } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-16" data-testid="home-page">
      <div className="text-center max-w-4xl mx-auto">
        <h1 className="text-6xl md:text-8xl font-bold gradient-text mb-8 leading-tight" data-testid="hero-title">
          Discover Private Servers
        </h1>
        <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto" data-testid="hero-description">
          Find and join the best Roblox private servers. Explore exclusive games, custom experiences, and amazing communities.
        </p>
        
        {/* Ad Banner Space */}
        <div className="mb-12">
          <div className="glass-card rounded-xl p-4 border-dashed border-2 border-muted" data-testid="ad-banner-header">
            <p className="text-muted-foreground text-sm">Advertisement Space - Header Banner</p>
          </div>
        </div>

        <Link href="/games">
          <Button className="btn-gradient px-12 py-6 rounded-2xl text-white font-semibold text-xl transform transition-all duration-300 hover:scale-105" data-testid="button-discover">
            <span className="flex items-center gap-3">
              <Search className="w-6 h-6" />
              Discover Games
            </span>
          </Button>
        </Link>
      </div>
    </div>
  );
}
