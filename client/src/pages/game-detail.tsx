import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { ExternalLink, Plus, RefreshCw, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { auth } from "@/lib/auth";
import ServerCard from "@/components/server-card";
import AddServerModal from "@/components/add-server-modal";
import type { Game, ServerWithRelations } from "@shared/schema";

export default function GameDetail() {
  const [, params] = useRoute("/games/:id");
  const gameId = params?.id;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddServerModal, setShowAddServerModal] = useState(false);
  const user = auth.getUser();

  const { data: game, isLoading: gameLoading } = useQuery<Game>({
    queryKey: ["/api/games", gameId],
    enabled: !!gameId,
  });

  const { data: servers = [], isLoading: serversLoading } = useQuery<ServerWithRelations[]>({
    queryKey: ["/api/games", gameId, "servers"],
    enabled: !!gameId,
  });

  const deleteServerMutation = useMutation({
    mutationFn: async (serverId: string) => {
      const response = await fetch(`/api/servers/${serverId}`, {
        method: "DELETE",
        headers: auth.getAuthHeaders(),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete server");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/games", gameId, "servers"] });
      toast({
        title: "Success",
        description: "Server deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete server",
        variant: "destructive",
      });
    },
  });

  const handleAddServer = () => {
    if (!auth.isAuthenticated()) {
      toast({
        title: "Login Required",
        description: "You must be logged in to add servers",
        variant: "destructive",
      });
      return;
    }
    setShowAddServerModal(true);
  };

  const handleDeleteServer = (serverId: string) => {
    if (window.confirm("Are you sure you want to delete this server?")) {
      deleteServerMutation.mutate(serverId);
    }
  };

  if (gameLoading) {
    return (
      <div className="min-h-screen py-24" data-testid="game-detail-loading">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="glass-card rounded-2xl p-8 mb-8 animate-pulse">
            <div className="flex flex-col lg:flex-row gap-8 items-start">
              <div className="w-full lg:w-80 aspect-square bg-muted rounded-xl"></div>
              <div className="flex-1 space-y-4">
                <div className="h-8 bg-muted rounded w-3/4"></div>
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded w-5/6"></div>
                <div className="h-4 bg-muted rounded w-2/3"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen py-24 flex items-center justify-center" data-testid="game-not-found">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Game Not Found</h1>
          <p className="text-muted-foreground">The game you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-24" data-testid="game-detail-page">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Game Header */}
        <div className="glass-card rounded-2xl p-8 mb-8" data-testid="game-header">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <div className="w-full lg:w-80 aspect-square relative rounded-xl overflow-hidden flex-shrink-0">
              <img 
                src={game.imageUrl} 
                alt={game.name} 
                className="w-full h-full object-cover" 
                data-testid="game-image"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
            </div>
            
            <div className="flex-1">
              <h1 className="text-4xl font-bold gradient-text mb-4" data-testid="game-title">
                {game.name}
              </h1>
              <p className="text-muted-foreground text-lg mb-6 leading-relaxed" data-testid="game-description">
                {game.description}
              </p>
              
              <div className="flex flex-wrap gap-4 mb-6">
                <div className="bg-primary/20 border border-primary/30 rounded-lg px-4 py-2" data-testid="server-count">
                  <span className="text-primary font-medium">{servers.length} Active Servers</span>
                </div>
              </div>

              <div className="flex gap-4">
                <Button className="btn-gradient text-white" data-testid="button-view-roblox">
                  <ExternalLink className="w-5 h-5 mr-2" />
                  View on Roblox
                </Button>
                <Button 
                  variant="outline"
                  onClick={handleAddServer}
                  data-testid="button-add-server"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Add Server
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            {/* Important Message Banner */}
            <div className="server-card rounded-xl p-4 mb-6 border-l-4 border-l-red-500 bg-red-500/10" data-testid="important-message">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-red-400 font-medium">Important Message - {new Date().toLocaleDateString()}</p>
                  <p className="text-muted-foreground text-sm mt-1">
                    Please be cautious of exploiters in private servers autostealing your items.
                  </p>
                </div>
              </div>
            </div>

            {/* Community Servers Header */}
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground" data-testid="servers-title">
                Community Servers
              </h2>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => queryClient.invalidateQueries({ queryKey: ["/api/games", gameId, "servers"] })}
                data-testid="button-refresh"
              >
                <RefreshCw className="w-5 h-5" />
              </Button>
            </div>

            {/* Server Cards */}
            {serversLoading ? (
              <div className="space-y-4" data-testid="servers-loading">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="server-card rounded-xl p-6 animate-pulse">
                    <div className="h-6 bg-muted rounded w-3/4 mb-4"></div>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="h-4 bg-muted rounded"></div>
                      <div className="h-4 bg-muted rounded"></div>
                      <div className="h-4 bg-muted rounded"></div>
                    </div>
                    <div className="h-10 bg-muted rounded"></div>
                  </div>
                ))}
              </div>
            ) : servers.length === 0 ? (
              <div className="text-center py-12" data-testid="no-servers-message">
                <p className="text-muted-foreground text-lg">
                  No servers found for this game. Be the first to add one!
                </p>
              </div>
            ) : (
              <div className="space-y-4" data-testid="servers-list">
                {servers.map((server) => (
                  <ServerCard 
                    key={server.id} 
                    server={server}
                    onDelete={handleDeleteServer}
                    canDelete={user?.id === server.user.id || user?.isAdmin}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              {/* Sidebar Ad */}
              <div className="glass-card rounded-xl p-6 border-dashed border-2 border-muted text-center" data-testid="ad-banner-sidebar">
                <p className="text-muted-foreground text-sm">Advertisement</p>
                <p className="text-muted-foreground text-sm">Sidebar Banner</p>
              </div>

              {/* Quick Stats */}
              <div className="server-card rounded-xl p-6" data-testid="server-stats">
                <h3 className="font-semibold text-white mb-4">Server Statistics</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Servers</span>
                    <span className="text-accent font-medium">{servers.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Active Now</span>
                    <span className="text-green-400 font-medium">
                      {servers.filter(s => s.status >= 80).length}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Updated</span>
                    <span className="text-muted-foreground">2 mins ago</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AddServerModal 
        isOpen={showAddServerModal}
        onClose={() => setShowAddServerModal(false)}
        gameId={gameId!}
      />
    </div>
  );
}
