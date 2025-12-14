import { useEffect, useState } from 'react';
import { Video, Globe, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MatchingScreenProps {
  onMatched: () => void;
  onCancel: () => void;
}

const MatchingScreen = ({ onMatched, onCancel }: MatchingScreenProps) => {
  const [dots, setDots] = useState('');
  const [searchingText, setSearchingText] = useState('Looking for someone');
  const [timeElapsed, setTimeElapsed] = useState(0);

  useEffect(() => {
    // Animate dots
    const dotsInterval = setInterval(() => {
      setDots(prev => prev.length >= 3 ? '' : prev + '.');
    }, 500);

    // Time counter
    const timeInterval = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    // Searching text rotation
    const texts = [
      'Looking for someone',
      'Scanning the globe',
      'Finding your match',
      'Almost there'
    ];
    let textIndex = 0;
    const textInterval = setInterval(() => {
      textIndex = (textIndex + 1) % texts.length;
      setSearchingText(texts[textIndex]);
    }, 3000);

    // Simulate finding a match
    const matchTimeout = setTimeout(() => {
      onMatched();
    }, Math.random() * 3000 + 2000);

    return () => {
      clearInterval(dotsInterval);
      clearInterval(timeInterval);
      clearInterval(textInterval);
      clearTimeout(matchTimeout);
    };
  }, [onMatched]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen gradient-bg flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background animation */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute w-4 h-4 bg-primary/30 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.5}s`,
              animationDuration: `${4 + Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* Searching animation */}
      <div className="relative mb-12">
        {/* Outer rings */}
        {[1, 2, 3].map((ring) => (
          <div
            key={ring}
            className="absolute inset-0 rounded-full border-2 border-primary/20 animate-pulse-ring"
            style={{
              animationDelay: `${ring * 0.5}s`,
              transform: `scale(${1 + ring * 0.3})`
            }}
          />
        ))}
        
        {/* Center icon */}
        <div className="relative bg-gradient-to-br from-primary to-secondary p-8 rounded-full shadow-glow animate-bounce-soft">
          <Search className="w-12 h-12 text-primary-foreground" />
        </div>

        {/* Rotating globe */}
        <div className="absolute -bottom-4 -right-4 bg-secondary/80 p-3 rounded-full shadow-lg animate-spin-slow">
          <Globe className="w-6 h-6 text-secondary-foreground" />
        </div>
      </div>

      {/* Text */}
      <div className="text-center animate-fade-in">
        <h2 className="text-2xl font-bold mb-2">
          {searchingText}<span className="text-primary">{dots}</span>
        </h2>
        <p className="text-muted-foreground">
          Searching worldwide for your next conversation
        </p>
      </div>

      {/* Timer */}
      <div className="mt-8 flex items-center gap-2 text-muted-foreground">
        <Video className="w-4 h-4" />
        <span className="font-mono">{formatTime(timeElapsed)}</span>
      </div>

      {/* Cancel button */}
      <Button 
        variant="ghost" 
        size="lg" 
        className="mt-8"
        onClick={onCancel}
      >
        <X className="w-5 h-5" />
        Cancel
      </Button>

      {/* Tips */}
      <div className="absolute bottom-8 left-0 right-0 text-center">
        <p className="text-xs text-muted-foreground animate-fade-in">
          💡 Tip: Be friendly and respectful to make great connections!
        </p>
      </div>
    </div>
  );
};

export default MatchingScreen;
