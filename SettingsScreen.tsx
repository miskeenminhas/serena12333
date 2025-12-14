import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  ArrowLeft, User, Globe, Bell, Shield, Camera, 
  Volume2, Palette, LogOut, ChevronRight, Save
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';

interface SettingsScreenProps {
  user: { username: string; isAnonymous: boolean };
  onBack: () => void;
  onLogout: () => void;
}

const SettingsScreen = ({ user, onBack, onLogout }: SettingsScreenProps) => {
  const [username, setUsername] = useState(user.username);
  const [age, setAge] = useState('25');
  const [country, setCountry] = useState('United States');
  const [notifications, setNotifications] = useState(true);
  const [autoCamera, setAutoCamera] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b border-border/50 p-4 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-xl font-bold">Settings</h1>
      </header>

      <div className="p-4 space-y-6 max-w-lg mx-auto">
        {/* Profile section */}
        <section className="animate-slide-up">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Profile
          </h2>
          <div className="gradient-card rounded-2xl shadow-soft overflow-hidden">
            {/* Avatar */}
            <div className="p-6 flex flex-col items-center border-b border-border/50">
              <div className="relative">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-glow">
                  <span className="text-3xl font-bold text-primary-foreground">
                    {username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <button className="absolute bottom-0 right-0 p-2 bg-card rounded-full shadow-lg border border-border hover:bg-accent transition-colors">
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              {user.isAnonymous && (
                <span className="mt-3 px-3 py-1 bg-primary/20 text-primary text-xs font-medium rounded-full">
                  Guest Account
                </span>
              )}
            </div>

            {/* Form fields */}
            <div className="p-4 space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Username</label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Age</label>
                <Input
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="bg-background/50"
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Country</label>
                <select 
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full p-3 rounded-lg bg-background/50 border border-input"
                >
                  <option>United States</option>
                  <option>United Kingdom</option>
                  <option>Canada</option>
                  <option>Germany</option>
                  <option>France</option>
                  <option>Japan</option>
                  <option>Australia</option>
                  <option>Other</option>
                </select>
              </div>
              <Button variant="hero" className="w-full">
                <Save className="w-4 h-4" />
                Save Changes
              </Button>
            </div>
          </div>
        </section>

        {/* Preferences section */}
        <section className="animate-slide-up stagger-1">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Preferences
          </h2>
          <div className="gradient-card rounded-2xl shadow-soft overflow-hidden divide-y divide-border/50">
            <SettingRow
              icon={<Bell className="w-5 h-5 text-primary" />}
              title="Push Notifications"
              description="Get notified about new matches"
              action={
                <Switch checked={notifications} onCheckedChange={setNotifications} />
              }
            />
            <SettingRow
              icon={<Camera className="w-5 h-5 text-primary" />}
              title="Auto-enable Camera"
              description="Start calls with camera on"
              action={
                <Switch checked={autoCamera} onCheckedChange={setAutoCamera} />
              }
            />
            <SettingRow
              icon={<Volume2 className="w-5 h-5 text-primary" />}
              title="Sound Effects"
              description="Play sounds for events"
              action={
                <Switch checked={soundEffects} onCheckedChange={setSoundEffects} />
              }
            />
            <SettingRow
              icon={<Globe className="w-5 h-5 text-primary" />}
              title="Language"
              description="English"
              action={<ChevronRight className="w-5 h-5 text-muted-foreground" />}
            />
            <SettingRow
              icon={<Palette className="w-5 h-5 text-primary" />}
              title="Theme"
              description="Light"
              action={<ChevronRight className="w-5 h-5 text-muted-foreground" />}
            />
          </div>
        </section>

        {/* Privacy section */}
        <section className="animate-slide-up stagger-2">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Privacy & Security
          </h2>
          <div className="gradient-card rounded-2xl shadow-soft overflow-hidden divide-y divide-border/50">
            <SettingRow
              icon={<Shield className="w-5 h-5 text-primary" />}
              title="Block List"
              description="Manage blocked users"
              action={<ChevronRight className="w-5 h-5 text-muted-foreground" />}
            />
            <SettingRow
              icon={<User className="w-5 h-5 text-primary" />}
              title="Privacy Settings"
              description="Control who can see you"
              action={<ChevronRight className="w-5 h-5 text-muted-foreground" />}
            />
          </div>
        </section>

        {/* Logout */}
        <Button 
          variant="destructive" 
          className="w-full animate-slide-up stagger-3"
          onClick={onLogout}
        >
          <LogOut className="w-5 h-5" />
          Log Out
        </Button>

        {/* App info */}
        <p className="text-center text-xs text-muted-foreground pb-6">
          MeetRandom v1.0.0
        </p>
      </div>
    </div>
  );
};

interface SettingRowProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action: React.ReactNode;
}

const SettingRow = ({ icon, title, description, action }: SettingRowProps) => (
  <div className="flex items-center gap-4 p-4 hover:bg-accent/30 transition-colors cursor-pointer">
    <div className="p-2 rounded-xl bg-primary/10">{icon}</div>
    <div className="flex-1 min-w-0">
      <p className="font-medium">{title}</p>
      <p className="text-sm text-muted-foreground truncate">{description}</p>
    </div>
    {action}
  </div>
);

export default SettingsScreen;
