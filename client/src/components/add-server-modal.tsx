import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { auth } from "@/lib/auth";

const addServerSchema = z.object({
  name: z.string().min(1, "Server name is required"),
  description: z.string().optional(),
  link: z.string().url("Please enter a valid URL"),
  gameId: z.string(),
});

type AddServerData = z.infer<typeof addServerSchema>;

interface AddServerModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameId: string;
}

export default function AddServerModal({ isOpen, onClose, gameId }: AddServerModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const form = useForm<AddServerData>({
    resolver: zodResolver(addServerSchema),
    defaultValues: {
      name: "",
      description: "",
      link: "",
      gameId,
    },
  });

  const addServerMutation = useMutation({
    mutationFn: async (data: AddServerData) => {
      const response = await fetch("/api/servers", {
        method: "POST",
        headers: auth.getAuthHeaders(),
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to add server");
      }
      
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/games", gameId, "servers"] });
      toast({
        title: "Success",
        description: "Server added successfully",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add server",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AddServerData) => {
    if (!auth.isAuthenticated()) {
      toast({
        title: "Error",
        description: "You must be logged in to add servers",
        variant: "destructive",
      });
      return;
    }
    
    addServerMutation.mutate(data);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-card border-border max-w-md" data-testid="add-server-modal">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold gradient-text">Add Server</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="add-server-form">
          <div>
            <Label htmlFor="name">Server Name</Label>
            <Input
              id="name"
              placeholder="Enter server name exactly as it appears on Roblox"
              {...form.register("name")}
              className="bg-muted border-border"
              data-testid="input-server-name"
            />
            {form.formState.errors.name && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Optional description for your server"
              rows={3}
              {...form.register("description")}
              className="bg-muted border-border resize-none"
              data-testid="input-server-description"
            />
          </div>

          <div>
            <Label htmlFor="link">Server Link</Label>
            <Input
              id="link"
              type="url"
              placeholder="https://www.roblox.com/games/..."
              {...form.register("link")}
              className="bg-muted border-border"
              data-testid="input-server-link"
            />
            {form.formState.errors.link && (
              <p className="text-sm text-destructive mt-1">
                {form.formState.errors.link.message}
              </p>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <Button 
              type="submit" 
              className="flex-1 btn-gradient text-white" 
              disabled={addServerMutation.isPending}
              data-testid="button-add-server"
            >
              {addServerMutation.isPending ? "Adding..." : "Add Server"}
            </Button>
            <Button 
              type="button" 
              variant="outline" 
              onClick={onClose}
              data-testid="button-cancel"
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
