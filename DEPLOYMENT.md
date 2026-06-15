# Face Fighter — Deployment Guide

## Option A: Frontend Only on Vercel (Recommended — Free)

The game works 100% without the backend. Leaderboard shows mock data.

### Steps:

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Face Fighter initial commit"
git remote add origin https://github.com/YOUR_USERNAME/face-fighter.git
git push -u origin main
```

2. **Deploy on Vercel**
- Go to https://vercel.com
- New Project → Import your repo
- Settings:
  - Root Directory: `client`
  - Framework: Vite
  - Build Command: `npm run build`
  - Output Directory: `dist`
- Click Deploy

Your game will be live at: `https://face-fighter-xxx.vercel.app`

---

## Option B: Full Stack on Render + MongoDB Atlas (Free)

### Step 1: MongoDB Atlas
- Go to https://cloud.mongodb.com
- Create free cluster (M0)
- Create database user with password
- Whitelist IP: 0.0.0.0/0
- Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/face-fighter`

### Step 2: Deploy Backend on Render
- Go to https://render.com
- New → Web Service
- Connect your GitHub repo
- Settings:
  - Root Directory: `server`
  - Build Command: `npm install`
  - Start Command: `node src/index.js`
- Environment Variables:
  - `MONGODB_URI` = your Atlas connection string
  - `PORT` = 5000
  - `NODE_ENV` = production

### Step 3: Update Frontend API URL
- In Vercel project settings → Environment Variables
- Add: `VITE_API_URL` = `https://your-backend.onrender.com/api`
- Redeploy

---

## Option C: Railway (All-in-one, Easiest Full Stack)

- Go to https://railway.app
- New Project → Deploy from GitHub
- Add MongoDB plugin
- Set environment variables from MongoDB plugin
- Deploy both client and server as separate services
