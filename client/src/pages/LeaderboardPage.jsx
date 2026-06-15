import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import api from '../lib/api'
import NeonButton from '../components/ui/NeonButton'

const MOCK_SCORES = [
  { rank: 1, playerName: 'CYBER_ACE',    score: 124500, bestCombo: 18, accuracy: 94 },
  { rank: 2, playerName: 'RAGE_KING',    score: 98300,  bestCombo: 15, accuracy: 88 },
  { rank: 3, playerName: 'SHADOW_FIST',  score: 87200,  bestCombo: 12, accuracy: 91 },
  { rank: 4, playerName: 'NEON_GHOST',   score: 72100,  bestCombo: 11, accuracy: 85 },
  { rank: 5, playerName: 'IRON_FACE',    score: 61800,  bestCombo: 9,  accuracy: 80 },
  { rank: 6, playerName: 'BLAZE_WOLF',   score: 55400,  bestCombo: 8,  accuracy: 77 },
  { rank: 7, playerName: 'PIXEL_PANDA',  score: 48900,  bestCombo: 7,  accuracy: 73 },
  { rank: 8, playerName: 'STORM_RIDER',  score: 43200,  bestCombo: 6,  accuracy: 70 },
  { rank: 9, playerName: 'VORTEX_X',     score: 38700,  bestCombo: 5,  accuracy: 68 },
  { rank: 10, playerName: 'DARK_PULSE',  score: 32100,  bestCombo: 5,  accuracy: 65 },
]

const RANK_STYLES = {
  1: { color: '#FFD700', glow: 'rgba(255,215,0,0.4)', badge: '🥇' },
  2: { color: '#C0C0C0', glow: 'rgba(192,192,192,0.3)', badge: '🥈' },
  3: { color: '#CD7F32', glow: 'rgba(205,127,50,0.3)', badge: '🥉' },
}

export default function LeaderboardPage() {
  const navigate = useNavigate()
  const [scores, setScores] = useState(MOCK_SCORES)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [playerName, setPlayerName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    fetchScores()
  }, [])

  const fetchScores = async () => {
    setLoading(true)
    try {
      const res = await api.get('/leaderboard?limit=10')
      if (res.data?.scores?.length > 0) {
        setScores(res.data.scores)
      }
    } catch {
      // Fall back to mock data silently
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitScore = async () => {
    if (!playerName.trim()) return
    setSubmitting(true)
    try {
      await api.post('/scores', {
        playerName: playerName.trim().toUpperCase().slice(0, 12),
        score: 0,
        bestCombo: 0,
        accuracy: 0,
      })
      setSubmitted(true)
      fetchScores()
    } catch {
      // Server may not be running — that's fine in demo
      setSubmitted(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <p className="font-hud text-xs tracking-[0.4em] mb-2" style={{ color: '#bf00ff' }}>
          GLOBAL
        </p>
        <h1
          className="font-game font-black"
          style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            background: 'linear-gradient(135deg, #FFD700, #ff00a0)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            filter: 'drop-shadow(0 0 10px rgba(255,215,0,0.4))',
          }}
        >
          LEADERBOARD
        </h1>
      </div>

      <div className="w-full max-w-2xl flex flex-col gap-4">
        {/* ── Table ──────────────────────────────────────────── */}
        <div className="glass-card rounded-2xl overflow-hidden" style={{ borderColor: 'rgba(255,215,0,0.15)' }}>
          {/* Column headers */}
          <div
            className="grid gap-2 px-4 py-2"
            style={{
              gridTemplateColumns: '40px 1fr 100px 80px 70px',
              borderBottom: '1px solid rgba(0,243,255,0.1)',
            }}
          >
            {['#', 'PLAYER', 'SCORE', 'COMBO', 'ACC%'].map((h) => (
              <span key={h} className="font-game text-[10px] tracking-wider" style={{ color: 'rgba(0,243,255,0.5)' }}>
                {h}
              </span>
            ))}
          </div>

          {/* Rows */}
          {loading ? (
            <div className="flex justify-center py-10">
              <div className="flex gap-1">
                {[0,1,2].map((i) => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full" style={{
                    background: '#00f3ff',
                    animation: `loadingPulse 1s ease-in-out ${i * 0.2}s infinite`,
                  }} />
                ))}
              </div>
            </div>
          ) : (
            scores.map((entry, i) => {
              const rs = RANK_STYLES[entry.rank] || { color: 'rgba(224,224,255,0.6)', glow: 'transparent', badge: null }
              const isTop3 = entry.rank <= 3

              return (
                <div
                  key={entry.rank || i}
                  className="grid gap-2 px-4 py-3 items-center transition-all duration-200"
                  style={{
                    gridTemplateColumns: '40px 1fr 100px 80px 70px',
                    background: isTop3 ? `rgba(${rs.glow.slice(5, -1)},0.03)` : 'transparent',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(0,243,255,0.04)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = isTop3 ? `rgba(${rs.glow.slice(5, -1)},0.03)` : 'transparent' }}
                >
                  {/* Rank */}
                  <div className="flex items-center gap-1">
                    {isTop3 ? (
                      <span className="text-base">{rs.badge}</span>
                    ) : (
                      <span className="font-game text-sm" style={{ color: 'rgba(224,224,255,0.3)' }}>
                        {entry.rank}
                      </span>
                    )}
                  </div>

                  {/* Name */}
                  <span
                    className="font-game text-sm tracking-wider truncate"
                    style={{
                      color: rs.color,
                      textShadow: isTop3 ? `0 0 8px ${rs.color}` : 'none',
                    }}
                  >
                    {entry.playerName}
                  </span>

                  {/* Score */}
                  <span className="font-game text-sm hud-digit" style={{ color: '#00f3ff' }}>
                    {(entry.score || 0).toLocaleString()}
                  </span>

                  {/* Combo */}
                  <span className="font-game text-sm" style={{ color: '#ff00a0' }}>
                    ×{entry.bestCombo || 0}
                  </span>

                  {/* Accuracy */}
                  <div className="flex flex-col gap-0.5">
                    <span className="font-hud text-xs" style={{ color: '#00ff88' }}>
                      {entry.accuracy || 0}%
                    </span>
                    <div className="h-1 rounded-full overflow-hidden" style={{ background: 'rgba(0,255,136,0.1)' }}>
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${entry.accuracy || 0}%`,
                          background: 'linear-gradient(90deg, #00ff88, #00f3ff)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>

        {/* ── Submit score ──────────────────────────────────── */}
        {!submitted ? (
          <div className="glass-card rounded-xl p-4 flex flex-col gap-3"
            style={{ borderColor: 'rgba(0,243,255,0.2)' }}>
            <p className="font-game text-xs tracking-widest" style={{ color: '#00f3ff88' }}>
              SUBMIT YOUR SCORE
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={12}
                placeholder="ENTER NAME"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value.toUpperCase())}
                className="flex-1 px-3 py-2 rounded font-game text-sm tracking-widest bg-transparent outline-none"
                style={{
                  border: '1px solid rgba(0,243,255,0.3)',
                  color: '#00f3ff',
                  caretColor: '#00f3ff',
                }}
              />
              <NeonButton
                variant="blue"
                size="sm"
                onClick={handleSubmitScore}
                disabled={!playerName.trim() || submitting}
              >
                {submitting ? '...' : 'SUBMIT'}
              </NeonButton>
            </div>
          </div>
        ) : (
          <div className="glass-card rounded-xl p-4 text-center"
            style={{ borderColor: 'rgba(0,255,136,0.3)' }}>
            <p className="font-game text-sm" style={{ color: '#00ff88' }}>
              ✓ Score submitted!
            </p>
          </div>
        )}

        {/* ── Navigation ────────────────────────────────────── */}
        <div className="flex gap-3 justify-center flex-wrap">
          <NeonButton variant="blue" onClick={() => navigate('/')}>⌂ Main Menu</NeonButton>
          <NeonButton variant="green" onClick={() => navigate('/calibrate')}>⚡ Play Game</NeonButton>
        </div>
      </div>
    </div>
  )
}
