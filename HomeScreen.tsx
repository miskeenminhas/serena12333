import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Video, Settings, LogOut, Users, Globe, Sparkles, Filter } from 'lucide-react';

interface HomeScreenProps {
  user: { username: string; isAnonymous: boolean };
  onStartChat: () => void;
  onSettings: () => void;
  onLogout: () => void;
}

const HomeScreen = ({ user, onStartChat, onSettings, onLogout }: HomeScreenProps) => {
  const [showFilters, setShowFilters] = useState(false);
  const [onlineCount] = useState(Math.floor(Math.random() * 5000) + 2000);

  return (
    <div className="min-h-screen gradient-bg flex flex-col relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 -left-20 w-80 h-80 bg-primary/15 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 -right-20 w-96 h-96 bg-secondary/15 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-r from-primary/5 to-secondary/5 rounded-full blur-3xl animate-spin-slow" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-br from-primary to-secondary p-2 rounded-xl">
            <Video className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <p className="font-semibold text-foreground">{user.username}</p>
            <p className="text-xs text-muted-foreground">{user.isAnonymous ? 'Guest' : 'Member'}</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={onSettings}>
            <Settings className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={onLogout}>
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
        {/* Online indicator */}
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-card/80 shadow-soft mb-8 animate-slide-up">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <Users className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium">{onlineCount.toLocaleString()} online now</span>
        </div>

        {/* Main CTA */}
        <div className="text-center mb-8 animate-slide-up stagger-1">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="gradient-text">Meet Someone</span>
            <br />
            <span className="text-foreground">New Today</span>
          </h1>
          <p className="text-muted-foreground max-w-md">
            Start a random video chat with people from around the world. 
            It's instant, anonymous, and exciting!
          </p>
        </div>

        {/* Start button */}
        <div className="relative animate-slide-up stagger-2">
          <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl animate-pulse" />
          <Button 
            variant="hero" 
            size="xl" 
            className="relative px-16 py-8 text-xl rounded-full"
            onClick={onStartChat}
          >
            <Sparkles className="w-6 h-6" />
            Start Chat
          </Button>
        </div>

        {/* Filter toggle */}
        <Button 
          variant="glass" 
          size="sm" 
          className="mt-6 animate-slide-up stagger-3"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter className="w-4 h-4" />
          {showFilters ? 'Hide Filters' : 'Show Filters'}
        </Button>

        {/* Filters panel */}
        {showFilters && (
          <div className="mt-4 p-4 rounded-2xl gradient-card shadow-soft w-full max-w-sm animate-slide-up">
            <h3 className="font-semibold mb-3 flex items-center gap-2">
              <Globe className="w-4 h-4" />
              Preferences
            </h3>
            <div className="space-y-3">
              <div>
                <label className="text-sm text-muted-foreground">Region</label>
                <select className="w-full mt-1 p-2 rounded-lg bg-background border border-border">
                  <option>Worldwide</option>
                  <option>North America</option>
                  <option>Europe</option>
                  <option>Asia</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">Language</label>
                <select className="w-full mt-1 p-2 rounded-lg bg-background border border-border">
                  <option>Any Language</option>
                  <option>English</option>
                  <option>Spanish</option>
                  <option>French</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 p-4 text-center">
        <p className="text-xs text-muted-foreground">
          Be respectful and follow community guidelines
        </p>
      </footer>
    </div>
  );
};

export default HomeScreen;
