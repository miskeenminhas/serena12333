import { useEffect, useState } from 'react';
import { Video } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

const SplashScreen = ({ onComplete }: SplashScreenProps) => {
  const [phase, setPhase] = useState<'logo' | 'text' | 'exit'>('logo');

  useEffect(() => {
    const timer1 = setTimeout(() => setPhase('text'), 800);
    const timer2 = setTimeout(() => setPhase('exit'), 2000);
    const timer3 = setTimeout(onComplete, 2500);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [onComplete]);

  return (
    <div 
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center gradient-bg transition-opacity duration-500 ${
        phase === 'exit' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-primary/20 rounded-full blur-3xl animate-float" />
        <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-secondary/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '3s' }} />
      </div>

      {/* Logo */}
      <div className={`relative transition-all duration-700 ${phase !== 'logo' ? 'scale-100' : 'scale-110'}`}>
        <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl animate-pulse-ring" />
        <div className="relative bg-gradient-to-br from-primary to-secondary p-6 rounded-3xl shadow-glow">
          <Video className="w-16 h-16 text-primary-foreground" strokeWidth={1.5} />
        </div>
      </div>

      {/* App name */}
      <div className={`mt-8 transition-all duration-500 ${phase === 'logo' ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
        <h1 className="text-4xl font-bold gradient-text">MeetRandom</h1>
        <p className="text-center text-muted-foreground mt-2">Connect with strangers</p>
      </div>

      {/* Loading dots */}
      <div className={`flex gap-2 mt-12 transition-opacity duration-300 ${phase === 'exit' ? 'opacity-0' : 'opacity-100'}`}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="w-3 h-3 rounded-full bg-primary animate-bounce-soft"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  );
};

export default SplashScreen;
