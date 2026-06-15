# Face Fighter 🥊

An AI-powered facial expression fighting game built with React, Phaser, MediaPipe, and Node.js.

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### Installation

```bash
# Install all dependencies
npm run install:all

# Copy env file
cp server/.env.example server/.env

# Start development servers
npm run dev
```

The client runs on http://localhost:3000
The server runs on http://localhost:5000

## Expression Controls
- 😊 Smile / Happy → Jump
- 😠 Angry → Power Attack
- 😮 Surprised → Dodge / Roll
- 😢 Sad → Shield
- 😐 Neutral → Idle
