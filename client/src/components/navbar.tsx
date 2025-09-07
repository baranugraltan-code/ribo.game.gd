import { useState } from "react";
import { Link, useLocation } from "wouter";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import AuthModal from "@/components/auth-modal";

export default function Navbar() {
  const [location] = useLocation();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const user = auth.getUser();

  const handleAuthClick = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const handleLogout = () => {
    auth.clearAuth();
    window.location.reload();
  };

  return (
    <>
      <nav className="fixed top-0 w-full z-50 nav-blur border-b border-border" data-testid="navbar">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2" data-testid="logo-link">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-lg">R</span>
              </div>
              <span className="text-xl font-bold gradient-text">RoboServers</span>
            </Link>
            
            <div className="hidden md:flex items-center space-x-6">
              <Link 
                href="/games" 
                className={`transition-colors ${location === '/games' ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}
                data-testid="nav-games"
              >
                Games
              </Link>
              {user?.isAdmin && (
                <Link 
                  href="/admin" 
                  className={`transition-colors ${location === '/admin' ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}
                  data-testid="nav-admin"
                >
                  Admin
                </Link>
              )}
            </div>
            
            <div className="flex items-center space-x-3">
              {user ? (
                <div className="flex items-center space-x-3">
                  <span className="text-muted-foreground text-sm" data-testid="user-welcome">
                    Welcome, {user.username}
                  </span>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={handleLogout}
                    data-testid="button-logout"
                  >
                    Logout
                  </Button>
                </div>
              ) : (
                <>
                  <Button 
                    variant="ghost" 
                    onClick={() => handleAuthClick('login')}
                    data-testid="button-login"
                  >
                    Login
                  </Button>
                  <Button 
                    className="btn-gradient text-white" 
                    onClick={() => handleAuthClick('register')}
                    data-testid="button-signup"
                  >
                    Sign Up
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <AuthModal 
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        mode={authMode}
        onModeChange={setAuthMode}
      />
    </>
  );
}
