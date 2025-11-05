# Live Interactive Script Producer

A real-time theater application where audiences vote on plot choices and submit lines, with GPT generating scripts based on winning votes.

## Setup

### Backend
1. Navigate to `server/` directory
2. Run `npm install`
3. Create a `.env` file with your OpenAI API key:
   ```
   OPENAI_API_KEY=your_api_key_here
   PORT=3001
   SESSION_SECRET=your-session-secret-key-change-in-production
   CLIENT_URL=http://localhost:3000
   ```
4. Run `npm start` or `npm run dev` for development

The server will start on port 3001 (or the port specified in `.env`).

### Frontend
1. Navigate to `client/` directory
2. Run `npm install`
3. Run `npm run dev`

The frontend will start on port 3000.

## Usage

### Starting a Play
1. Open the admin panel at `http://localhost:3000/admin`
2. Click "Start New Play" to begin the performance
3. The opening scene (5 minutes) will play automatically

### Audience View
- Navigate to `http://localhost:3000/` to see the audience interface
- During voting phases, click on plot options to vote
- Submit one line per play that will be incorporated into the script
- Watch the story unfold in real-time

### Performer View
- Navigate to `http://localhost:3000/performer` to see the script display
- The script updates automatically as new segments are generated
- Dark theme optimized for stage visibility

### Admin Controls
- Navigate to `http://localhost:3000/admin` for control panel
- Start new plays
- Manually end voting phases (otherwise automatic after 2 minutes)

## How It Works

1. **Opening Scene**: Pre-determined 5-minute opening script
2. **Voting Phase**: After opening, GPT generates 4 plot options. Audience votes for 2 minutes
3. **Script Generation**: GPT creates a 5-minute script based on winning vote and user-submitted lines
4. **Repeat**: Script plays for 5 minutes, then cycle repeats with new plot options

## Features
- Real-time audience voting on plot choices (2-minute voting phases)
- Line submission (one per user per play)
- GPT-generated scripts based on winning votes
- Separate performer view for scripts (dark theme)
- Automatic 5-minute segment intervals
- Real-time synchronization across all clients

