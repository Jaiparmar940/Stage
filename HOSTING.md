# Hosting Guide

This application requires **two separate hosting solutions** because it has both a frontend (static React app) and a backend (Node.js server with Socket.io).

## Why GitHub Pages Alone Won't Work

- **GitHub Pages**: Only serves static files (HTML, CSS, JavaScript) - **cannot run Node.js servers**
- **Your Backend**: Requires a Node.js runtime to:
  - Run Express server
  - Handle Socket.io connections (WebSocket)
  - Make OpenAI API calls
  - Manage real-time state

## Hosting Options

### Option 1: Separate Hosting (Recommended for Free)

**Frontend**: GitHub Pages (or any static host)
**Backend**: Free/paid Node.js hosting

#### Frontend Options:
- ✅ **GitHub Pages** (free)
- ✅ **Netlify** (free)
- ✅ **Vercel** (free)
- ✅ **Cloudflare Pages** (free)

#### Backend Options:
- ✅ **Render** (free tier, 750 hours/month)
- ✅ **Fly.io** (free tier)
- ✅ **Railway** (free tier, $5 credit)
- ✅ **Heroku** (paid, but has free tier)
- ✅ **Replit** (free tier)
- ✅ **DigitalOcean App Platform** (paid)
- ✅ **AWS, Google Cloud, Azure** (paid, but free tiers)

### Option 2: All-in-One Hosting

Host both frontend and backend on the same platform:

- ✅ **Render** - Can host both frontend and backend
- ✅ **Vercel** - Can host both (backend as serverless functions)
- ✅ **Netlify** - Can host both (backend as serverless functions)
- ✅ **Railway** - Can host both

### Option 3: Self-Hosted

- **VPS** (DigitalOcean, Linode, Vultr, etc.)
- **Your own server**

## Recommended Setup: GitHub Pages + Render

This is the simplest free option:

### 1. Backend on Render (Free)

1. Push your code to GitHub
2. Go to [render.com](https://render.com)
3. Create a new "Web Service"
4. Connect your GitHub repo
5. Configure:
   - **Build Command**: `cd server && npm install`
   - **Start Command**: `cd server && npm start`
   - **Environment Variables**:
     ```
     OPENAI_API_KEY=your_key_here
     OPENAI_MODEL=gpt-4
     PORT=3001
     SESSION_SECRET=your_secret
     CLIENT_URL=https://yourusername.github.io
     ```
6. Render will give you a URL like: `https://your-app.onrender.com`

### 2. Frontend on GitHub Pages

1. Build your React app:
   ```bash
   cd client
   npm run build
   ```

2. Update `client/src/components/AudienceView.jsx` and `AdminControl.jsx` to use your Render backend URL instead of `localhost:3001`

3. Deploy to GitHub Pages:
   - Go to your repo Settings → Pages
   - Select branch: `gh-pages` (or `main`)
   - Select folder: `/client/dist`
   - Or use GitHub Actions to auto-deploy

### 3. Update CORS Configuration

Update `server/server.js` to allow your GitHub Pages domain:

```javascript
const io = new Server(httpServer, {
  cors: {
    origin: [
      "http://localhost:3000",
      "https://yourusername.github.io"
    ],
    methods: ["GET", "POST"],
    credentials: true
  }
});

app.use(cors({
  origin: [
    "http://localhost:3000",
    "https://yourusername.github.io"
  ],
  credentials: true
}));
```

### 4. Update Frontend Socket Connection

Update `client/src/components/AudienceView.jsx`, `AdminControl.jsx`, and `PerformerView.jsx`:

```javascript
// Instead of:
const socket = io('http://localhost:3001', ...)

// Use:
const backendUrl = process.env.REACT_APP_BACKEND_URL || 'http://localhost:3001'
const socket = io(backendUrl, ...)
```

And create `.env` file in `client/`:
```
REACT_APP_BACKEND_URL=https://your-app.onrender.com
```

## Alternative: Vercel (Recommended for Simplicity)

Vercel can host both frontend and backend:

### 1. Deploy to Vercel

1. Install Vercel CLI: `npm i -g vercel`
2. Run `vercel` in project root
3. Configure:
   - Frontend: `client/` directory
   - Backend: `server/` directory (as serverless functions or a separate service)

### 2. Environment Variables

Add in Vercel dashboard:
- `OPENAI_API_KEY`
- `OPENAI_MODEL`
- `SESSION_SECRET`
- `CLIENT_URL` (your Vercel frontend URL)

## Important Notes

### Socket.io with Static Hosting

If using different hosts for frontend/backend:
- ✅ WebSocket connections work across domains (with proper CORS)
- ✅ Make sure CORS is configured correctly
- ✅ Use HTTPS for production (WebSocket requires secure connection on most browsers)

### Environment Variables

For frontend (GitHub Pages):
- Use Vite environment variables: `VITE_BACKEND_URL`
- They're baked into the build at build time
- Create `.env.production` file

For backend (Render/other):
- Set in hosting platform dashboard
- Never commit `.env` files to GitHub

## Quick Start: Render + GitHub Pages

1. **Backend**: Deploy `server/` to Render
2. **Frontend**: Update backend URL, build, and deploy to GitHub Pages
3. **CORS**: Update server CORS to allow GitHub Pages domain
4. **Done!**

## Troubleshooting

- **CORS errors**: Make sure backend CORS includes your frontend URL
- **Socket.io connection fails**: Check that backend URL is correct in frontend
- **Environment variables not working**: For frontend, use `VITE_` prefix with Vite
- **Render free tier spins down**: First request after 15 min idle takes ~30 seconds to wake up

