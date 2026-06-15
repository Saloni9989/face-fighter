import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import CalibrationPage from './pages/CalibrationPage'
import GamePage from './pages/GamePage'
import LeaderboardPage from './pages/LeaderboardPage'
import AnalyticsPage from './pages/AnalyticsPage'
import ParticleBackground from './components/ui/ParticleBackground'

export default function App() {
  return (
    <div className="relative min-h-screen bg-cyberpunk overflow-hidden">
      {/* Global ambient particle background */}
      <ParticleBackground />

      {/* Routes */}
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/calibrate" element={<CalibrationPage />} />
          <Route path="/game" element={<GamePage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  )
}
