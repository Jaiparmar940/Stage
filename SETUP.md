# Setup Guide - Live Interactive Script Producer

Follow these steps to configure and run the application.

## Prerequisites

- Node.js (v16 or higher) and npm installed
- An OpenAI API key ([get one here](https://platform.openai.com/api-keys))

## Step-by-Step Setup

### 1. Backend Setup

Open a terminal and run:

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create .env file
touch .env
```

Then, edit the `.env` file in the `server/` directory and add:

```
OPENAI_API_KEY=sk-your-actual-openai-api-key-here
PORT=3001
SESSION_SECRET=any-random-string-for-session-security
CLIENT_URL=http://localhost:3000
```

**Important:** Replace `sk-your-actual-openai-api-key-here` with your actual OpenAI API key.

### 2. Frontend Setup

Open a **new terminal** (keep the server terminal open) and run:

```bash
# Navigate to client directory
cd client

# Install dependencies
npm install
```

### 3. Running the Application

You need **two terminals running**:

**Terminal 1 - Backend Server:**
```bash
cd server
npm start
# or for development with auto-reload:
npm run dev
```

You should see: `Server running on port 3001`

**Terminal 2 - Frontend Client:**
```bash
cd client
npm run dev
```

You should see something like: `Local: http://localhost:3000/`

### 4. Access the Application

Once both servers are running:

- **Audience View**: http://localhost:3000/
- **Performer View**: http://localhost:3000/performer
- **Admin Panel**: http://localhost:3000/admin

## Quick Start Workflow

1. **Start the backend** (Terminal 1): `cd server && npm start`
2. **Start the frontend** (Terminal 2): `cd client && npm run dev`
3. **Open admin panel**: Go to http://localhost:3000/admin
4. **Click "Start New Play"** to begin
5. **Open audience view**: Go to http://localhost:3000/ (or share with audience)
6. **Open performer view**: Go to http://localhost:3000/performer (for performers)

## Troubleshooting

### "Cannot connect to server"
- Make sure the backend server is running on port 3001
- Check that `CLIENT_URL` in `.env` matches your frontend URL
- Verify no firewall is blocking the connection

### "OpenAI API error"
- Verify your `OPENAI_API_KEY` in `.env` is correct
- Make sure you have API credits in your OpenAI account
- Check that the API key has proper permissions

### "Port already in use"
- Change the `PORT` in `.env` file
- Or kill the process using the port: `lsof -ti:3001 | xargs kill`

### "Module not found"
- Make sure you ran `npm install` in both `server/` and `client/` directories
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`

## Environment Variables Explained

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | Your OpenAI API key (required) | - |
| `PORT` | Backend server port | 3001 |
| `SESSION_SECRET` | Secret for session encryption | Any random string |
| `CLIENT_URL` | Frontend URL for CORS | http://localhost:3000 |

## Testing the Setup

1. Start both servers (backend and frontend)
2. Open http://localhost:3000/admin
3. Click "Start New Play"
4. You should see the opening script appear
5. After 5 minutes, voting options should appear automatically

That's it! Your application is ready to use.

