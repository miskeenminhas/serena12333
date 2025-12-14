# MongoDB Schemas & Backend Code

Use this code in your Node.js + Express + Socket.IO backend.

## 1. MongoDB Schemas (Mongoose)

```javascript
// models/User.js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
  username: { type: String, required: true },
  email: { type: String, sparse: true },
  age: { type: Number, min: 18, max: 100 },
  gender: { type: String, enum: ['male', 'female', 'other', 'prefer_not_to_say'] },
  country: { type: String },
  language: { type: String, default: 'en' },
  isAnonymous: { type: Boolean, default: false },
  isOnline: { type: Boolean, default: false },
  lastSeen: { type: Date, default: Date.now },
  socketId: { type: String },
  blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

userSchema.index({ isOnline: 1, gender: 1, country: 1 });

module.exports = mongoose.model('User', userSchema);
```

```javascript
// models/Session.js
const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  timestamp: { type: Date, default: Date.now }
});

const sessionSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
  user1Id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  user2Id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  startedAt: { type: Date, default: Date.now },
  endedAt: { type: Date },
  duration: { type: Number }, // in seconds
  endedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  messages: [messageSchema],
  reported: { type: Boolean, default: false },
  reportReason: { type: String }
});

sessionSchema.index({ user1Id: 1, startedAt: -1 });
sessionSchema.index({ user2Id: 1, startedAt: -1 });

module.exports = mongoose.model('Session', sessionSchema);
```

```javascript
// models/Report.js
const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
  reporterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  reportedUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
  reason: { 
    type: String, 
    enum: ['inappropriate', 'harassment', 'spam', 'underage', 'other'],
    required: true 
  },
  description: { type: String },
  status: { type: String, enum: ['pending', 'reviewed', 'resolved'], default: 'pending' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Report', reportSchema);
```

## 2. Express Server with Socket.IO

```javascript
// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const User = require('./models/User');
const Session = require('./models/Session');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Waiting queue for matchmaking
let waitingUsers = [];
let activeConnections = new Map(); // socketId -> { odId, peerId }

// Socket.IO signaling server
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // User joins with their info
  socket.on('user:join', async (userData) => {
    try {
      const user = await User.findByIdAndUpdate(
        userData.userId,
        { isOnline: true, socketId: socket.id },
        { new: true, upsert: true }
      );
      
      activeConnections.set(socket.id, { odId: user._id, peerId: null });
      socket.emit('user:joined', { userId: user._id });
    } catch (error) {
      socket.emit('error', { message: 'Failed to join' });
    }
  });

  // User wants to find a match
  socket.on('match:find', async (filters = {}) => {
    const connection = activeConnections.get(socket.id);
    if (!connection) return;

    // Remove from waiting if already there
    waitingUsers = waitingUsers.filter(u => u.odId !== socket.id);

    // Find a match from waiting users
    const matchIndex = waitingUsers.findIndex(u => {
      if (filters.gender && u.filters?.gender !== filters.gender) return false;
      if (filters.country && u.filters?.country !== filters.country) return false;
      return true;
    });

    if (matchIndex !== -1) {
      const match = waitingUsers.splice(matchIndex, 1)[0];
      
      // Create session
      const session = await Session.create({
        user1Id: connection.userId,
        user2Id: match.userId
      });

      // Link peers
      activeConnections.get(socket.id).peerId = match.socketId;
      activeConnections.get(match.socketId).peerId = socket.id;

      // Notify both users
      socket.emit('match:found', { 
        sessionId: session._id,
        isInitiator: true 
      });
      io.to(match.socketId).emit('match:found', { 
        sessionId: session._id,
        isInitiator: false 
      });
    } else {
      // Add to waiting queue
      waitingUsers.push({
        socketId: socket.id,
        userId: connection.userId,
        filters
      });
      socket.emit('match:waiting');
    }
  });

  // Cancel matchmaking
  socket.on('match:cancel', () => {
    waitingUsers = waitingUsers.filter(u => u.socketId !== socket.id);
    socket.emit('match:cancelled');
  });

  // WebRTC signaling
  socket.on('webrtc:offer', (data) => {
    const connection = activeConnections.get(socket.id);
    if (connection?.peerId) {
      io.to(connection.peerId).emit('webrtc:offer', data);
    }
  });

  socket.on('webrtc:answer', (data) => {
    const connection = activeConnections.get(socket.id);
    if (connection?.peerId) {
      io.to(connection.peerId).emit('webrtc:answer', data);
    }
  });

  socket.on('webrtc:ice-candidate', (data) => {
    const connection = activeConnections.get(socket.id);
    if (connection?.peerId) {
      io.to(connection.peerId).emit('webrtc:ice-candidate', data);
    }
  });

  // Chat messages
  socket.on('chat:message', async (data) => {
    const connection = activeConnections.get(socket.id);
    if (connection?.peerId && data.sessionId) {
      // Save to database
      await Session.findByIdAndUpdate(data.sessionId, {
        $push: {
          messages: {
            senderId: connection.userId,
            message: data.message
          }
        }
      });

      // Forward to peer
      io.to(connection.peerId).emit('chat:message', {
        message: data.message,
        timestamp: new Date()
      });
    }
  });

  // End call / Next
  socket.on('call:end', async (data) => {
    const connection = activeConnections.get(socket.id);
    if (connection?.peerId) {
      // Update session
      if (data?.sessionId) {
        await Session.findByIdAndUpdate(data.sessionId, {
          endedAt: new Date(),
          endedBy: connection.userId,
          duration: data.duration
        });
      }

      // Notify peer
      io.to(connection.peerId).emit('call:ended');
      
      // Clear peer connections
      const peerConnection = activeConnections.get(connection.peerId);
      if (peerConnection) peerConnection.peerId = null;
      connection.peerId = null;
    }
  });

  // Disconnect
  socket.on('disconnect', async () => {
    const connection = activeConnections.get(socket.id);
    
    if (connection) {
      // Update user status
      await User.findByIdAndUpdate(connection.userId, {
        isOnline: false,
        lastSeen: new Date()
      });

      // Notify peer if connected
      if (connection.peerId) {
        io.to(connection.peerId).emit('peer:disconnected');
        const peerConnection = activeConnections.get(connection.peerId);
        if (peerConnection) peerConnection.peerId = null;
      }

      // Remove from waiting queue
      waitingUsers = waitingUsers.filter(u => u.socketId !== socket.id);
      activeConnections.delete(socket.id);
    }

    console.log('User disconnected:', socket.id);
  });
});

// REST API endpoints
app.post('/api/users', async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/api/users/online-count', async (req, res) => {
  const count = await User.countDocuments({ isOnline: true });
  res.json({ count });
});

app.get('/api/sessions/:userId', async (req, res) => {
  const sessions = await Session.find({
    $or: [
      { user1Id: req.params.userId },
      { user2Id: req.params.userId }
    ]
  }).sort({ startedAt: -1 }).limit(50);
  res.json(sessions);
});

app.post('/api/reports', async (req, res) => {
  try {
    const report = await Report.create(req.body);
    res.status(201).json(report);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

## 3. WebRTC Client Helper

```javascript
// webrtc.js - Use this in your React Native / React app
const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  // Add your TURN server for better connectivity:
  // {
  //   urls: 'turn:your-turn-server.com:3478',
  //   username: 'username',
  //   credential: 'password'
  // }
];

export class WebRTCConnection {
  constructor(socket, onRemoteStream, onConnectionState) {
    this.socket = socket;
    this.onRemoteStream = onRemoteStream;
    this.onConnectionState = onConnectionState;
    this.peerConnection = null;
    this.localStream = null;
  }

  async init() {
    this.peerConnection = new RTCPeerConnection({ iceServers: ICE_SERVERS });

    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        this.socket.emit('webrtc:ice-candidate', { candidate: event.candidate });
      }
    };

    this.peerConnection.ontrack = (event) => {
      this.onRemoteStream(event.streams[0]);
    };

    this.peerConnection.onconnectionstatechange = () => {
      this.onConnectionState(this.peerConnection.connectionState);
    };

    // Get local media
    this.localStream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true
    });

    this.localStream.getTracks().forEach(track => {
      this.peerConnection.addTrack(track, this.localStream);
    });

    return this.localStream;
  }

  async createOffer() {
    const offer = await this.peerConnection.createOffer();
    await this.peerConnection.setLocalDescription(offer);
    this.socket.emit('webrtc:offer', { sdp: offer });
  }

  async handleOffer(offer) {
    await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await this.peerConnection.createAnswer();
    await this.peerConnection.setLocalDescription(answer);
    this.socket.emit('webrtc:answer', { sdp: answer });
  }

  async handleAnswer(answer) {
    await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
  }

  async handleIceCandidate(candidate) {
    await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
  }

  toggleMute() {
    const audioTrack = this.localStream?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      return audioTrack.enabled;
    }
    return false;
  }

  toggleVideo() {
    const videoTrack = this.localStream?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      return videoTrack.enabled;
    }
    return false;
  }

  async switchCamera() {
    // For mobile - get available devices and switch
    const devices = await navigator.mediaDevices.enumerateDevices();
    const videoDevices = devices.filter(d => d.kind === 'videoinput');
    // Implementation depends on current camera
  }

  close() {
    this.localStream?.getTracks().forEach(track => track.stop());
    this.peerConnection?.close();
  }
}
```

## 4. Environment Variables (.env)

```env
MONGODB_URI=mongodb://localhost:27017/meetrandom
PORT=3001
CLIENT_URL=http://localhost:5173
JWT_SECRET=your-secret-key

# For Supabase Auth (optional)
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-anon-key
```

## 5. Package.json for Backend

```json
{
  "name": "meetrandom-backend",
  "version": "1.0.0",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^4.18.2",
    "mongoose": "^8.0.0",
    "socket.io": "^4.7.2"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

## Notes for Implementation:

1. **For React Native**: Use `react-native-webrtc` package
2. **For production**: Add a TURN server (coturn) for NAT traversal
3. **For Supabase auth**: Integrate with Supabase JS client in frontend
4. **Security**: Add rate limiting, input validation, and JWT auth
