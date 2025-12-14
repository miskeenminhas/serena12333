import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Video, User, Mail, Lock, ArrowRight, Chrome } from 'lucide-react';

interface AuthScreenProps {
  onAuth: (user: { username: string; isAnonymous: boolean }) => void;
}

const AuthScreen = ({ onAuth }: AuthScreenProps) => {
  const [mode, setMode] = useState<'choice' | 'login' | 'signup'>('choice');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleAnonymous = () => {
    const randomName = `Guest${Math.floor(Math.random() * 10000)}`;
    onAuth({ username: randomName, isAnonymous: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAuth({ username: username || email.split('@')[0], isAnonymous: false });
  };

  return (
    <div className="min-h-screen gradient-bg flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10 animate-slide-up">
          <div className="bg-gradient-to-br from-primary to-secondary p-4 rounded-2xl shadow-glow mb-4">
            <Video className="w-10 h-10 text-primary-foreground" strokeWidth={1.5} />
          </div>
          <h1 className="text-3xl font-bold gradient-text">MeetRandom</h1>
          <p className="text-muted-foreground mt-1">Video chat with strangers</p>
        </div>

        {mode === 'choice' && (
          <div className="space-y-4 animate-slide-up stagger-1">
            {/* Anonymous button */}
            <Button 
              variant="hero" 
              size="xl" 
              className="w-full"
              onClick={handleAnonymous}
            >
              <User className="w-5 h-5" />
              Start as Guest
              <ArrowRight className="w-5 h-5 ml-auto" />
            </Button>

            <div className="flex items-center gap-4 my-6">
              <div className="h-px bg-border flex-1" />
              <span className="text-muted-foreground text-sm">or</span>
              <div className="h-px bg-border flex-1" />
            </div>

            {/* Google login */}
            <Button 
              variant="glass" 
              size="lg" 
              className="w-full"
              onClick={() => onAuth({ username: 'GoogleUser', isAnonymous: false })}
            >
              <Chrome className="w-5 h-5" />
              Continue with Google
            </Button>

            {/* Email options */}
            <div className="flex gap-3">
              <Button 
                variant="outline" 
                size="lg" 
                className="flex-1"
                onClick={() => setMode('login')}
              >
                Sign In
              </Button>
              <Button 
                variant="secondary" 
                size="lg" 
                className="flex-1"
                onClick={() => setMode('signup')}
              >
                Sign Up
              </Button>
            </div>
          </div>
        )}

        {(mode === 'login' || mode === 'signup') && (
          <form onSubmit={handleSubmit} className="space-y-4 animate-slide-up">
            <div className="gradient-card rounded-2xl p-6 shadow-soft space-y-4">
              {mode === 'signup' && (
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-12 h-12 bg-background/50"
                  />
                </div>
              )}
              
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-12 h-12 bg-background/50"
                />
              </div>

              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-12 h-12 bg-background/50"
                />
              </div>
            </div>

            <Button type="submit" variant="hero" size="lg" className="w-full">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
              <ArrowRight className="w-5 h-5" />
            </Button>

            <Button 
              type="button"
              variant="ghost" 
              className="w-full"
              onClick={() => setMode('choice')}
            >
              Back to options
            </Button>
          </form>
        )}

        {/* Terms */}
        <p className="text-center text-xs text-muted-foreground mt-8 animate-slide-up stagger-3">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
};

export default AuthScreen;
