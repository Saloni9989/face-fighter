import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import useGameStore from '../store/gameStore'
import NeonButton from '../components/ui/NeonButton'

/**
 * AnalyticsPage — Post-match summary with expression usage chart,
 * performance metrics, and improvement recommendations.
 */

const EXPRESSION_META = {
  happy:     { label: 'Happy',    emoji: '😊', color: '#00ff88', action: 'JUMP'   },
  angry:     { label: 'Angry',    emoji: '😠', color: '#ff4444', action: 'ATTACK' },
  surprised: { label: 'Surprised',emoji: '😮', color: '#00f3ff', action: 'DODGE'  },
  sad:       { label: 'Sad',      emoji: '😢', color: '#bf00ff', action: 'SHIELD' },
  neutral:   { label: 'Neutral',  emoji: '😐', color: '#888888', action: 'IDLE'   },
}

// Horizontal bar chart row
function ChartBar({ label, emoji, value, max, color }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className="flex items-center gap-3">
      <span className="text-lg w-6 text-center">{emoji}</span>
      <div className="flex-1">
        <div className="flex justify-between items-center mb-1">
          <span className="font-game text-xs tracking-wider" style={{ color }}>
            {label}
          </span>
          <span className="font-hud text-xs" style={{ color: 'rgba(224,224,255,0.6)' }}>
            {value}
          </span>
        </div>
        <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${pct}%`,
              background: color,
              boxShadow: `0 0 6px ${color}`,
              transitionDelay: '0.2s',
            }}
          />
        </div>
      </div>
    </div>
  )
}

// Stat card
function StatCard({ label, value, color, icon }) {
  return (
    <div
      className="glass-card rounded-xl p-4 flex flex-col items-center gap-1 text-center"
      style={{ borderColor: `${color}33` }}
    >
      <span className="text-2xl">{icon}</span>
      <p
        className="font-game font-bold text-lg hud-digit"
        style={{ color, textShadow: `0 0 10px ${color}` }}
      >
        {value}
      </p>
      <p className="font-hud text-xs tracking-wider" style={{ color: 'rgba(224,224,255,0.5)' }}>
        {label}
      </p>
    </div>
  )
}

export default function AnalyticsPage() {
  const navigate = useNavigate()
  const player = useGameStore((s) => s.player)
  const analytics = useGameStore((s) => s.analytics)
  const round = useGameStore((s) => s.round)

  const accuracy = analytics.totalActions > 0
    ? Math.round((analytics.successfulActions / analytics.totalActions) * 100)
    : 0

  const maxExpressionCount = Math.max(1, ...Object.values(analytics.expressionCounts))

  const dominantExpression = useMemo(() => {
    const entries = Object.entries(analytics.expressionCounts)
    return entries.reduce((best, cur) => cur[1] > best[1] ? cur : best, ['neutral', 0])[0]
  }, [analytics.expressionCounts])

  const weakestExpression = useMemo(() => {
    const entries = Object.entries(analytics.expressionCounts).filter(([k]) => k !== 'neutral')
    return entries.reduce((worst, cur) => cur[1] < worst[1] ? cur : worst, ['happy', Infinity])[0]
  }, [analytics.expressionCounts])

  // Generate improvement tips
  const tips = useMemo(() => {
    const t = []
    if (analytics.expressionCounts.surprised < 3) {
      t.push({ icon: '😮', text: 'Practice surprise/dodge — try opening your mouth wide and raising eyebrows together.' })
    }
    if (analytics.expressionCounts.angry < 3) {
      t.push({ icon: '😠', text: 'Angry expression detection is delayed — furrow brows harder and narrow eyes.' })
    }
    if (analytics.expressionCounts.happy > 5) {
      t.push({ icon: '😊', text: 'Smile detection is strong! Keep it up.' })
    }
    if (accuracy < 60) {
      t.push({ icon: '🎯', text: 'Improve reaction speed — commit to expressions faster when enemy attacks.' })
    }
    if (player.maxCombo < 5) {
      t.push({ icon: '🔥', text: 'Build longer combos by chaining different expressions quickly.' })
    }
    if (t.length === 0) {
      t.push({ icon: '⚡', text: 'Excellent performance! Keep practising to climb the leaderboard.' })
    }
    return t
  }, [analytics, accuracy, player.maxCombo])

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <p className="font-hud text-xs tracking-[0.4em] mb-2" style={{ color: '#00f3ff' }}>
          POST-MATCH
        </p>
        <h1
          className="font-game font-black"
          style={{
            fontSize: 'clamp(2rem, 5vw, 3rem)',
            background: 'linear-gradient(135deg, #00f3ff, #bf00ff)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          ANALYTICS
        </h1>
      </div>

      <div className="w-full max-w-2xl flex flex-col gap-6">
        {/* ── Stats Grid ───────────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatCard label="FINAL SCORE"    value={player.score.toLocaleString()} color="#00f3ff" icon="⚡" />
          <StatCard label="SURVIVAL TIME"  value={formatTime(analytics.survivalTime)} color="#00ff88" icon="⏱" />
          <StatCard label="ACCURACY"       value={`${accuracy}%`}  color="#bf00ff" icon="🎯" />
          <StatCard label="MAX COMBO"      value={`×${player.maxCombo}`}  color="#ff00a0" icon="🔥" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <StatCard label="ROUNDS SURVIVED" value={round}           color="#ff8800" icon="🏆" />
          <StatCard label="TOTAL ACTIONS"   value={analytics.totalActions} color="#00f3ff" icon="💥" />
          <StatCard
            label="BEST REACTION"
            value={analytics.fastestReaction < 9000 ? `${analytics.fastestReaction}ms` : 'N/A'}
            color="#00ff88"
            icon="⚡"
          />
        </div>

        {/* ── Expression Usage Chart ────────────────────────── */}
        <div className="glass-card rounded-2xl p-5" style={{ borderColor: 'rgba(0,243,255,0.15)' }}>
          <p className="font-game text-xs tracking-widest mb-4" style={{ color: '#00f3ff88' }}>
            EXPRESSION USAGE
          </p>
          <div className="flex flex-col gap-3">
            {Object.entries(EXPRESSION_META).map(([key, meta]) => (
              <ChartBar
                key={key}
                label={meta.action}
                emoji={meta.emoji}
                value={analytics.expressionCounts[key] || 0}
                max={maxExpressionCount}
                color={meta.color}
              />
            ))}
          </div>
        </div>

        {/* ── Insights ──────────────────────────────────────── */}
        <div className="glass-card rounded-2xl p-5" style={{ borderColor: 'rgba(191,0,255,0.2)' }}>
          <p className="font-game text-xs tracking-widest mb-4" style={{ color: '#bf00ff88' }}>
            AI INSIGHTS
          </p>

          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="glass rounded-xl p-3 text-center">
              <p className="text-2xl mb-1">{EXPRESSION_META[dominantExpression]?.emoji}</p>
              <p className="font-game text-xs" style={{ color: EXPRESSION_META[dominantExpression]?.color }}>
                STRONGEST
              </p>
              <p className="font-hud text-xs" style={{ color: 'rgba(224,224,255,0.5)' }}>
                {EXPRESSION_META[dominantExpression]?.label}
              </p>
            </div>
            <div className="glass rounded-xl p-3 text-center">
              <p className="text-2xl mb-1">{EXPRESSION_META[weakestExpression]?.emoji}</p>
              <p className="font-game text-xs" style={{ color: '#ff8800' }}>
                NEEDS WORK
              </p>
              <p className="font-hud text-xs" style={{ color: 'rgba(224,224,255,0.5)' }}>
                {EXPRESSION_META[weakestExpression]?.label}
              </p>
            </div>
          </div>

          {/* Tips */}
          <div className="flex flex-col gap-2">
            <p className="font-game text-[10px] tracking-wider" style={{ color: 'rgba(224,224,255,0.4)' }}>
              RECOMMENDED IMPROVEMENTS
            </p>
            {tips.map((tip, i) => (
              <div
                key={i}
                className="flex items-start gap-2 p-2 rounded-lg"
                style={{ background: 'rgba(0,243,255,0.04)', border: '1px solid rgba(0,243,255,0.1)' }}
              >
                <span className="text-base">{tip.icon}</span>
                <p className="font-hud text-xs" style={{ color: 'rgba(224,224,255,0.7)' }}>
                  {tip.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Navigation ────────────────────────────────────── */}
        <div className="flex flex-wrap gap-3 justify-center">
          <NeonButton variant="green" onClick={() => navigate('/calibrate')}>
            ↺ Play Again
          </NeonButton>
          <NeonButton variant="purple" onClick={() => navigate('/leaderboard')}>
            🏆 Leaderboard
          </NeonButton>
          <NeonButton variant="blue" onClick={() => navigate('/')}>
            ⌂ Main Menu
          </NeonButton>
        </div>
      </div>
    </div>
  )
}
