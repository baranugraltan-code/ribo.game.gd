import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import type { ServerWithRelations } from "@shared/schema";

interface ServerCardProps {
  server: ServerWithRelations;
  onDelete?: (serverId: string) => void;
  canDelete?: boolean;
}

export default function ServerCard({ server, onDelete, canDelete }: ServerCardProps) {
  const getStatusColor = (status: number) => {
    if (status >= 80) return "text-green-400";
    if (status >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  const getStatusIcon = (status: number) => {
    return "●";
  };

  const handleJoinServer = () => {
    window.open(server.link, '_blank');
  };

  return (
    <div className="server-card rounded-xl p-6" data-testid={`card-server-${server.id}`}>
      <div className="flex items-start justify-between mb-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2" data-testid={`text-server-name-${server.id}`}>
          <span className={getStatusColor(server.status)}>{getStatusIcon(server.status)}</span>
          {server.name}
        </h3>
        {server.status >= 80 && (
          <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded" data-testid={`status-featured-${server.id}`}>
            Featured
          </span>
        )}
      </div>
      
      {server.description && (
        <p className="text-muted-foreground text-sm mb-4" data-testid={`text-server-description-${server.id}`}>
          {server.description}
        </p>
      )}
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm text-muted-foreground mb-4">
        <div data-testid={`text-server-status-${server.id}`}>
          <span className={getStatusColor(server.status)}>{getStatusIcon(server.status)}</span> {server.status}% Last checked: {formatDistanceToNow(new Date(server.lastChecked))} ago
        </div>
        <div data-testid={`text-server-uploaded-${server.id}`}>
          Uploaded: {new Date(server.createdAt).toLocaleDateString()}
        </div>
        <div className="md:text-right" data-testid={`text-server-user-${server.id}`}>
          Added by: <span className="text-primary">{server.user.username}</span>
        </div>
      </div>
      
      <div className="flex gap-2">
        <Button 
          onClick={handleJoinServer}
          className={`flex-1 ${server.status >= 80 ? 'bg-accent text-accent-foreground hover:bg-accent/90' : 'bg-muted hover:bg-primary text-white'} transition-colors`}
          data-testid={`button-join-${server.id}`}
        >
          {server.status >= 80 ? 'Quick Launch ►' : 'Join Server'}
        </Button>
        
        {canDelete && onDelete && (
          <Button 
            variant="destructive" 
            size="sm"
            onClick={() => onDelete(server.id)}
            data-testid={`button-delete-${server.id}`}
          >
            Delete
          </Button>
        )}
      </div>
    </div>
  );
}
