import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { auth } from "@/lib/auth";
import { Edit, Trash2, LogOut, Users, Shield, ShieldCheck } from "lucide-react";
import type { GameWithServerCount, AdConfig, User } from "@shared/schema";

const gameSchema = z.object({
  name: z.string().min(1, "Game name is required"),
  imageUrl: z.string().url("Please enter a valid image URL"),
  description: z.string().min(1, "Description is required"),
});

type GameData = z.infer<typeof gameSchema>;

export default function Admin() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editingGame, setEditingGame] = useState<GameWithServerCount | null>(null);
  const [adType, setAdType] = useState<string>("header");
  const user = auth.getUser();

  // Redirect if not admin
  if (!user?.isAdmin) {
    return (
      <div className="min-h-screen py-24 flex items-center justify-center" data-testid="admin-unauthorized">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">Access Denied</h1>
          <p className="text-muted-foreground">You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  const gameForm = useForm<GameData>({
    resolver: zodResolver(gameSchema),
    defaultValues: {
      name: "",
      imageUrl: "",
      description: "",
    },
  });

  const { data: games = [], isLoading: gamesLoading } = useQuery<GameWithServerCount[]>({
    queryKey: ["/api/games"],
  });

  const { data: ads = [] } = useQuery<AdConfig[]>({
    queryKey: ["/api/ads"],
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const addGameMutation = useMutation({
    mutationFn: async (data: GameData) => {
      const response = await fetch("/api/games", {
        method: "POST",
        headers: auth.getAuthHeaders(),
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to add game");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      toast({
        title: "Success",
        description: "Game added successfully",
      });
      gameForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add game",
        variant: "destructive",
      });
    },
  });

  const updateGameMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: GameData }) => {
      const response = await fetch(`/api/games/${id}`, {
        method: "PUT",
        headers: auth.getAuthHeaders(),
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update game");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      toast({
        title: "Success",
        description: "Game updated successfully",
      });
      setEditingGame(null);
      gameForm.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update game",
        variant: "destructive",
      });
    },
  });

  const deleteGameMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/games/${id}`, {
        method: "DELETE",
        headers: auth.getAuthHeaders(),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete game");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/games"] });
      toast({
        title: "Success",
        description: "Game deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete game",
        variant: "destructive",
      });
    },
  });

  const updateAdMutation = useMutation({
    mutationFn: async ({ type, content }: { type: string; content: string }) => {
      const response = await fetch(`/api/ads/${type}`, {
        method: "PUT",
        headers: auth.getAuthHeaders(),
        body: JSON.stringify({ content }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update ad");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ads"] });
      toast({
        title: "Success",
        description: "Ad updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update ad",
        variant: "destructive",
      });
    },
  });

  const updateUserAdminMutation = useMutation({
    mutationFn: async ({ userId, isAdmin }: { userId: string; isAdmin: boolean }) => {
      const response = await fetch(`/api/users/${userId}/admin`, {
        method: "PUT",
        headers: auth.getAuthHeaders(),
        body: JSON.stringify({ isAdmin }),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update user");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "Success",
        description: "User permissions updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update user permissions",
        variant: "destructive",
      });
    },
  });

  const onGameSubmit = (data: GameData) => {
    if (editingGame) {
      updateGameMutation.mutate({ id: editingGame.id, data });
    } else {
      addGameMutation.mutate(data);
    }
  };

  const handleEditGame = (game: GameWithServerCount) => {
    setEditingGame(game);
    gameForm.reset({
      name: game.name,
      imageUrl: game.imageUrl,
      description: game.description,
    });
  };

  const handleDeleteGame = (id: string) => {
    if (window.confirm("Are you sure you want to delete this game? This will also delete all associated servers.")) {
      deleteGameMutation.mutate(id);
    }
  };

  const handleUpdateAd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const content = formData.get("adContent") as string;
    updateAdMutation.mutate({ type: adType, content });
  };

  const getAdContent = (type: string) => {
    return ads.find(ad => ad.type === type)?.content || "";
  };

  const handleToggleUserAdmin = (userId: string, currentAdmin: boolean) => {
    if (userId === user?.id) {
      toast({
        title: "Error",
        description: "You cannot change your own admin status",
        variant: "destructive",
      });
      return;
    }
    
    updateUserAdminMutation.mutate({ userId, isAdmin: !currentAdmin });
  };

  return (
    <div className="min-h-screen py-24" data-testid="admin-page">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold gradient-text" data-testid="admin-title">Admin Panel</h1>
          <Button variant="outline" onClick={() => auth.clearAuth()} data-testid="button-logout">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add/Edit Game Form */}
          <div className="lg:col-span-2">
            <Card className="glass-card border-border" data-testid="game-form-card">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-foreground">
                  {editingGame ? "Edit Game" : "Add New Game"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={gameForm.handleSubmit(onGameSubmit)} className="space-y-6" data-testid="game-form">
                  <div>
                    <Label htmlFor="name">Game Name</Label>
                    <Input
                      id="name"
                      placeholder="Enter game name"
                      {...gameForm.register("name")}
                      className="bg-muted border-border"
                      data-testid="input-game-name"
                    />
                    {gameForm.formState.errors.name && (
                      <p className="text-sm text-destructive mt-1">
                        {gameForm.formState.errors.name.message}
                      </p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="imageUrl">Game Image URL</Label>
                    <Input
                      id="imageUrl"
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      {...gameForm.register("imageUrl")}
                      className="bg-muted border-border"
                      data-testid="input-game-image"
                    />
                    {gameForm.formState.errors.imageUrl && (
                      <p className="text-sm text-destructive mt-1">
                        {gameForm.formState.errors.imageUrl.message}
                      </p>
                    )}
                  </div>
                  
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Enter game description"
                      rows={4}
                      {...gameForm.register("description")}
                      className="bg-muted border-border resize-none"
                      data-testid="input-game-description"
                    />
                    {gameForm.formState.errors.description && (
                      <p className="text-sm text-destructive mt-1">
                        {gameForm.formState.errors.description.message}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-3">
                    <Button 
                      type="submit" 
                      className="btn-gradient text-white" 
                      disabled={addGameMutation.isPending || updateGameMutation.isPending}
                      data-testid="button-save-game"
                    >
                      {addGameMutation.isPending || updateGameMutation.isPending ? "Saving..." : (editingGame ? "Update Game" : "Add Game")}
                    </Button>
                    {editingGame && (
                      <Button 
                        type="button" 
                        variant="outline"
                        onClick={() => {
                          setEditingGame(null);
                          gameForm.reset();
                        }}
                        data-testid="button-cancel-edit"
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Manage Games */}
            <Card className="glass-card border-border mt-8" data-testid="games-list-card">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-foreground">Manage Games</CardTitle>
              </CardHeader>
              <CardContent>
                {gamesLoading ? (
                  <div className="space-y-4" data-testid="games-loading">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className="server-card rounded-xl p-6 animate-pulse">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-muted rounded-lg"></div>
                          <div className="flex-1 space-y-2">
                            <div className="h-5 bg-muted rounded w-3/4"></div>
                            <div className="h-4 bg-muted rounded w-1/2"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : games.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8" data-testid="no-games-admin">
                    No games added yet. Add your first game above.
                  </p>
                ) : (
                  <div className="space-y-4" data-testid="games-list">
                    {games.map((game) => (
                      <div key={game.id} className="server-card rounded-xl p-6 flex items-center justify-between" data-testid={`game-item-${game.id}`}>
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 rounded-lg overflow-hidden">
                            <img 
                              src={game.imageUrl} 
                              alt={game.name} 
                              className="w-full h-full object-cover" 
                              data-testid={`game-thumbnail-${game.id}`}
                            />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white" data-testid={`game-name-${game.id}`}>
                              {game.name}
                            </h3>
                            <p className="text-sm text-muted-foreground" data-testid={`game-server-count-${game.id}`}>
                              {game.serverCount} servers
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditGame(game)}
                            data-testid={`button-edit-${game.id}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteGame(game.id)}
                            data-testid={`button-delete-${game.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* User Management */}
          <Card className="glass-card border-border mt-8" data-testid="user-management-card">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-foreground flex items-center gap-2">
                <Users className="w-6 h-6" />
                User Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              {users.length === 0 ? (
                <p className="text-muted-foreground text-center py-8" data-testid="no-users">
                  No users found.
                </p>
              ) : (
                <div className="space-y-4" data-testid="users-list">
                  {users.map((userItem) => (
                    <div key={userItem.id} className="server-card rounded-xl p-6 flex items-center justify-between" data-testid={`user-item-${userItem.id}`}>
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                          {userItem.isAdmin ? (
                            <ShieldCheck className="w-6 h-6 text-accent" />
                          ) : (
                            <Shield className="w-6 h-6 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold text-white flex items-center gap-2" data-testid={`user-name-${userItem.id}`}>
                            {userItem.username}
                            {userItem.isAdmin && (
                              <span className="text-xs bg-accent text-accent-foreground px-2 py-1 rounded">
                                Admin
                              </span>
                            )}
                          </h3>
                          <p className="text-sm text-muted-foreground" data-testid={`user-email-${userItem.id}`}>
                            {userItem.email}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Joined: {new Date(userItem.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`admin-${userItem.id}`} className="text-sm text-muted-foreground">
                            Admin
                          </Label>
                          <Switch
                            id={`admin-${userItem.id}`}
                            checked={userItem.isAdmin}
                            onCheckedChange={() => handleToggleUserAdmin(userItem.id, userItem.isAdmin)}
                            disabled={userItem.id === user?.id || updateUserAdminMutation.isPending}
                            data-testid={`switch-admin-${userItem.id}`}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Sidebar */}
          <div className="space-y-6">
            {/* Ad Management */}
            <Card className="glass-card border-border" data-testid="ad-management-card">
              <CardHeader>
                <CardTitle className="text-xl font-bold text-foreground">Ad Management</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUpdateAd} className="space-y-4" data-testid="ad-form">
                  <div>
                    <Label htmlFor="adType">Ad Type</Label>
                    <select
                      id="adType"
                      value={adType}
                      onChange={(e) => setAdType(e.target.value)}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-foreground"
                      data-testid="select-ad-type"
                    >
                      <option value="header">Header Banner</option>
                      <option value="sidebar">Sidebar Ad</option>
                      <option value="in_content">In-Content Ad</option>
                    </select>
                  </div>
                  
                  <div>
                    <Label htmlFor="adContent">Ad Content</Label>
                    <Textarea
                      id="adContent"
                      name="adContent"
                      defaultValue={getAdContent(adType)}
                      key={adType} // Force re-render when ad type changes
                      placeholder="Paste ad code here"
                      rows={6}
                      className="bg-muted border-border resize-none font-mono text-sm"
                      data-testid="input-ad-content"
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
                    disabled={updateAdMutation.isPending}
                    data-testid="button-update-ad"
                  >
                    {updateAdMutation.isPending ? "Updating..." : "Update Ad"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Quick Stats */}
          <div className="space-y-6">
            <Card className="server-card rounded-xl" data-testid="admin-stats">
              <CardContent className="p-6">
                <h3 className="font-semibold text-white mb-4">Quick Stats</h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Games</span>
                    <span className="text-accent font-medium">{games.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Servers</span>
                    <span className="text-primary font-medium">
                      {games.reduce((sum, game) => sum + game.serverCount, 0)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total Users</span>
                    <span className="text-accent font-medium">{users.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Admin Users</span>
                    <span className="text-primary font-medium">
                      {users.filter(u => u.isAdmin).length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
