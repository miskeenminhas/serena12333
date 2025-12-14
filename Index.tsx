import { useState, useEffect } from 'react';
import SplashScreen from '@/components/SplashScreen';
import AuthScreen from '@/components/AuthScreen';
import HomeScreen from '@/components/HomeScreen';
import MatchingScreen from '@/components/MatchingScreen';
import VideoChatScreen from '@/components/VideoChatScreen';
import SettingsScreen from '@/components/SettingsScreen';
import { Helmet } from 'react-helmet';

type Screen = 'splash' | 'auth' | 'home' | 'matching' | 'video' | 'settings';

interface User {
  username: string;
  isAnonymous: boolean;
}

const Index = () => {
  const [screen, setScreen] = useState<Screen>('splash');
  const [user, setUser] = useState<User | null>(null);

  const handleAuth = (authUser: User) => {
    setUser(authUser);
    setScreen('home');
  };

  const handleLogout = () => {
    setUser(null);
    setScreen('auth');
  };

  return (
    <>
      <Helmet>
        <title>MeetRandom - Random Video Chat with Strangers</title>
        <meta name="description" content="Connect with random people worldwide through instant video chat. Anonymous, safe, and exciting - start meeting new friends today!" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="theme-color" content="#f9b4c5" />
      </Helmet>

      {screen === 'splash' && (
        <SplashScreen onComplete={() => setScreen('auth')} />
      )}

      {screen === 'auth' && (
        <AuthScreen onAuth={handleAuth} />
      )}

      {screen === 'home' && user && (
        <HomeScreen
          user={user}
          onStartChat={() => setScreen('matching')}
          onSettings={() => setScreen('settings')}
          onLogout={handleLogout}
        />
      )}

      {screen === 'matching' && (
        <MatchingScreen
          onMatched={() => setScreen('video')}
          onCancel={() => setScreen('home')}
        />
      )}

      {screen === 'video' && (
        <VideoChatScreen
          onNext={() => setScreen('matching')}
          onEnd={() => setScreen('home')}
        />
      )}

      {screen === 'settings' && user && (
        <SettingsScreen
          user={user}
          onBack={() => setScreen('home')}
          onLogout={handleLogout}
        />
      )}
    </>
  );
};

export default Index;
