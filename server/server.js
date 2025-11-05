import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import playState from './playState.js';
import { generatePlotOptions, generateScript, generateOpeningScript } from './openaiService.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { networkInterfaces } from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// Session middleware for anonymous user tracking
app.use(session({
  secret: process.env.SESSION_SECRET || 'live-script-producer-secret-key-change-in-production',
  resave: false,
  saveUninitialized: true,
  cookie: { 
    secure: false, // Set to true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Generate unique session ID for socket connections
const generateSessionId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

// Store socket session IDs
const socketSessions = new Map();

/**
 * Handle segment end - transition to next segment
 */
async function handleSegmentEnd() {
  if (!playState.isActive) return;

  console.log(`Segment ${playState.currentSegment} ended`);

  if (playState.currentSegment === 0) {
    // Opening segment ended - generate plot options for next segment
    await transitionToVotingPhase();
  } else {
    // Regular segment ended - generate options for next segment
    await transitionToVotingPhase();
  }
}

/**
 * Transition to voting phase - generate plot options
 */
async function transitionToVotingPhase() {
  try {
    // Get current plot summary
    const currentPlot = playState.plotHistory.join('\n');
    
    // Generate plot options
    console.log('Generating plot options...');
    const options = await generatePlotOptions(currentPlot, playState.currentSegment + 1);
    
    playState.prepareNextSegment();
    playState.plotOptions = options;
    playState.startVotingTimer(); // Start 2-minute voting timer
    
    // Broadcast new plot options to all clients
    io.emit('plotOptions', {
      options: playState.plotOptions,
      segment: playState.currentSegment,
      timeRemaining: playState.getTimeRemaining()
    });

    console.log('Plot options generated, voting phase started:', options);
  } catch (error) {
    console.error('Error transitioning to voting phase:', error);
  }
}

/**
 * Transition to script phase - generate script based on winning vote
 */
async function transitionToScriptPhase() {
  try {
    const winningIndex = playState.getWinningOption();
    
    if (winningIndex === -1) {
      // No votes - use first option as default
      console.log('No votes received, using first option');
      playState.votes[0] = 1;
    }

    const winningOption = playState.plotOptions[winningIndex] || playState.plotOptions[0];
    const currentPlot = playState.plotHistory.join('\n');
    
    console.log(`Generating script for winning option: "${winningOption}"`);
    console.log(`Incorporating ${playState.userLines.length} user-submitted lines`);
    
    // Generate script
    const script = await generateScript(
      currentPlot,
      winningOption,
      playState.userLines,
      playState.currentSegment
    );

    // Update state
    playState.currentScript = script;
    playState.plotHistory.push(`Segment ${playState.currentSegment}: ${winningOption}`);
    playState.isVotingPhase = false;
    if (playState.votingTimer) {
      clearTimeout(playState.votingTimer);
    }
    playState.startSegmentTimer(); // Start 5-minute script timer

    // Broadcast new script to all clients
    io.emit('newScript', {
      script: playState.currentScript,
      segment: playState.currentSegment,
      winningOption: winningOption,
      timeRemaining: playState.getTimeRemaining()
    });

    console.log('Script generated and broadcasted');
  } catch (error) {
    console.error('Error transitioning to script phase:', error);
  }
}

// Set segment end handler
playState.setSegmentEndHandler(handleSegmentEnd);

// Set voting end handler
playState.setVotingEndHandler(async () => {
  if (playState.plotOptions.length > 0) {
    await transitionToScriptPhase();
  }
});

// Socket.io connection handling
io.on('connection', (socket) => {
  const sessionId = generateSessionId();
  socketSessions.set(socket.id, sessionId);
  
  console.log(`Client connected: ${socket.id} (session: ${sessionId})`);

  // Send current state to newly connected client
  const userState = playState.getUserState(sessionId);
  socket.emit('stateUpdate', userState);

  // Handle vote submission
  socket.on('vote', async (data) => {
    const { optionIndex } = data;
    const success = playState.submitVote(sessionId, optionIndex);
    
    if (success) {
      // Broadcast updated vote counts to all clients
      io.emit('voteUpdate', {
        votes: playState.votes,
        totalVotes: Object.values(playState.votes).reduce((a, b) => a + b, 0)
      });

      // Update user's state
      socket.emit('stateUpdate', playState.getUserState(sessionId));
    } else {
      socket.emit('voteError', { message: 'Unable to submit vote' });
    }
  });

  // Handle line submission
  socket.on('submitLine', async (data) => {
    const { line } = data;
    const success = playState.submitLine(sessionId, line);
    
    if (success) {
      socket.emit('lineSubmitted', { success: true });
      socket.emit('stateUpdate', playState.getUserState(sessionId));
      
      // Broadcast that a new line was submitted (optional - for stats)
      io.emit('lineUpdate', {
        totalLines: playState.userLines.length
      });
    } else {
      socket.emit('lineError', { message: 'Unable to submit line' });
    }
  });

  // Handle start play request (admin/director function)
  socket.on('startPlay', async () => {
    try {
      console.log('Starting new play...');
      const openingScript = await generateOpeningScript();
      await playState.startPlay(openingScript);
      
      // Broadcast play start
      io.emit('playStarted', {
        script: playState.currentScript,
        segment: playState.currentSegment,
        timeRemaining: playState.getTimeRemaining()
      });
    } catch (error) {
      console.error('Error starting play:', error);
      socket.emit('error', { message: 'Failed to start play' });
    }
  });

  // Handle end voting phase (admin function - can manually end voting early)
  socket.on('endVoting', async () => {
    if (playState.plotOptions.length > 0 && playState.isVotingPhase) {
      if (playState.votingTimer) {
        clearTimeout(playState.votingTimer);
      }
      playState.isVotingPhase = false;
      await transitionToScriptPhase();
    }
  });

  // Periodic time updates
  const timeUpdateInterval = setInterval(() => {
    socket.emit('timeUpdate', {
      timeRemaining: playState.getTimeRemaining()
    });
  }, 1000); // Update every second

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
    socketSessions.delete(socket.id);
    clearInterval(timeUpdateInterval);
  });
});

// Get local IP address (not localhost)
function getLocalIP() {
  const nets = networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      // Skip internal (loopback) and non-IPv4 addresses
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/state', (req, res) => {
  const sessionId = req.sessionID || generateSessionId();
  res.json(playState.getUserState(sessionId));
});

app.get('/api/server-url', (req, res) => {
  // Use configured URL, or detect from request, or fall back to local IP
  const configuredUrl = process.env.CLIENT_URL || process.env.PUBLIC_URL;
  
  if (configuredUrl) {
    // Remove /admin or any path if present
    const baseUrl = configuredUrl.replace(/\/admin.*$/, '').replace(/\/$/, '');
    res.json({ url: baseUrl });
    return;
  }
  
  // Try to get from request
  const protocol = req.protocol || 'http';
  const host = req.get('host');
  
  if (host && !host.includes('localhost')) {
    const baseUrl = `${protocol}://${host}`;
    res.json({ url: baseUrl });
    return;
  }
  
  // Fall back to local IP
  const localIP = getLocalIP();
  const port = process.env.CLIENT_PORT || 3000;
  res.json({ url: `http://${localIP}:${port}` });
});

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Make sure OPENAI_API_KEY is set in your environment`);
});

