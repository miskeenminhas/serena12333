import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Mic, MicOff, Video, VideoOff, SkipForward, PhoneOff, 
  SwitchCamera, MessageSquare, Signal, X, Send
} from 'lucide-react';
import { Input } from '@/components/ui/input';

interface VideoChatScreenProps {
  onNext: () => void;
  onEnd: () => void;
}

const VideoChatScreen = ({ onNext, onEnd }: VideoChatScreenProps) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<{ text: string; isOwn: boolean }[]>([]);
  const [connectionQuality, setConnectionQuality] = useState<'excellent' | 'good' | 'poor'>('excellent');
  const [callDuration, setCallDuration] = useState(0);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  // Simulate getting user media
  useEffect(() => {
    const initMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.log('Camera access denied or not available');
      }
    };
    initMedia();

    // Call duration timer
    const timer = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    // Simulate connection quality changes
    const qualityTimer = setInterval(() => {
      const qualities: ('excellent' | 'good' | 'poor')[] = ['excellent', 'good', 'excellent'];
      setConnectionQuality(qualities[Math.floor(Math.random() * qualities.length)]);
    }, 5000);

    return () => {
      clearInterval(timer);
      clearInterval(qualityTimer);
      if (localVideoRef.current?.srcObject) {
        (localVideoRef.current.srcObject as MediaStream).getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getQualityColor = () => {
    switch (connectionQuality) {
      case 'excellent': return 'text-emerald-500';
      case 'good': return 'text-yellow-500';
      case 'poor': return 'text-red-500';
    }
  };

  const sendMessage = () => {
    if (message.trim()) {
      setMessages(prev => [...prev, { text: message, isOwn: true }]);
      setMessage('');
      // Simulate reply
      setTimeout(() => {
        setMessages(prev => [...prev, { text: "Hey! Nice to meet you!", isOwn: false }]);
      }, 2000);
    }
  };

  return (
    <div className="h-screen bg-foreground flex flex-col relative overflow-hidden">
      {/* Remote video (full screen) */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 to-gray-800">
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
          poster="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23374151' width='100' height='100'/%3E%3Ctext x='50' y='55' text-anchor='middle' fill='%236B7280' font-size='14'%3EWaiting...%3C/text%3E%3C/svg%3E"
        />
        {/* Placeholder avatar when no video */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-primary/50 to-secondary/50 flex items-center justify-center">
            <span className="text-4xl font-bold text-white/80">?</span>
          </div>
        </div>
      </div>

      {/* Local video (picture in picture) */}
      <div className="absolute top-4 right-4 z-20">
        <div className={`w-32 h-44 md:w-40 md:h-56 rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 ${isVideoOff ? 'bg-gray-800' : ''}`}>
          {isVideoOff ? (
            <div className="w-full h-full flex items-center justify-center">
              <VideoOff className="w-8 h-8 text-white/50" />
            </div>
          ) : (
            <video
              ref={localVideoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover scale-x-[-1]"
            />
          )}
        </div>
      </div>

      {/* Top bar */}
      <div className="absolute top-4 left-4 z-20 flex items-center gap-3">
        <div className="glass px-3 py-2 rounded-full flex items-center gap-2">
          <Signal className={`w-4 h-4 ${getQualityColor()}`} />
          <span className="text-white text-sm font-medium">{formatDuration(callDuration)}</span>
        </div>
      </div>

      {/* Chat overlay */}
      {showChat && (
        <div className="absolute bottom-24 left-4 right-4 z-20 max-h-64 glass rounded-2xl overflow-hidden animate-slide-up">
          <div className="flex items-center justify-between p-3 border-b border-white/10">
            <span className="text-white font-medium">Chat</span>
            <Button variant="ghost" size="icon" className="text-white" onClick={() => setShowChat(false)}>
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="p-3 space-y-2 max-h-32 overflow-y-auto">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}>
                <div className={`px-3 py-2 rounded-2xl max-w-[80%] ${
                  msg.isOwn ? 'bg-primary text-primary-foreground' : 'bg-white/20 text-white'
                }`}>
                  {msg.text}
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 flex gap-2 border-t border-white/10">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              className="bg-white/10 border-white/20 text-white placeholder:text-white/50"
              onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            />
            <Button variant="hero" size="icon" onClick={sendMessage}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Control bar */}
      <div className="absolute bottom-6 left-0 right-0 z-20 flex justify-center">
        <div className="glass rounded-full px-4 py-3 flex items-center gap-2 md:gap-4">
          {/* Mute */}
          <Button
            variant={isMuted ? "destructive" : "ghost"}
            size="icon-lg"
            className={!isMuted ? "text-white hover:bg-white/20" : ""}
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
          </Button>

          {/* Video toggle */}
          <Button
            variant={isVideoOff ? "destructive" : "ghost"}
            size="icon-lg"
            className={!isVideoOff ? "text-white hover:bg-white/20" : ""}
            onClick={() => setIsVideoOff(!isVideoOff)}
          >
            {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
          </Button>

          {/* Switch camera */}
          <Button
            variant="ghost"
            size="icon-lg"
            className="text-white hover:bg-white/20"
          >
            <SwitchCamera className="w-6 h-6" />
          </Button>

          {/* Chat */}
          <Button
            variant="ghost"
            size="icon-lg"
            className="text-white hover:bg-white/20"
            onClick={() => setShowChat(!showChat)}
          >
            <MessageSquare className="w-6 h-6" />
          </Button>

          {/* Divider */}
          <div className="w-px h-8 bg-white/20" />

          {/* Next */}
          <Button
            variant="secondary"
            size="icon-lg"
            onClick={onNext}
          >
            <SkipForward className="w-6 h-6" />
          </Button>

          {/* End */}
          <Button
            variant="danger"
            size="icon-lg"
            onClick={onEnd}
          >
            <PhoneOff className="w-6 h-6" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default VideoChatScreen;
