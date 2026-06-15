import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import NeonButton from '../components/ui/NeonButton'
import HowToPlay from '../components/ui/HowToPlay'

const EXPRESSIONS = [
  { emoji: '😊', label: 'Smile',    action: 'JUMP',   color: '#00ff88', key: 'W' },
  { emoji: '😠', label: 'Angry',    action: 'ATTACK', color: '#ff4444', key: 'A' },
  { emoji: '😮', label: 'Surprise', action: 'DODGE',  color: '#00f3ff', key: 'D' },
  { emoji: '😢', label: 'Sad',      action: 'SHIELD', color: '#bf00ff', key: 'S' },
]

const FEATURES = [
  { icon: '🤖', title: 'AI Face Control',  desc: 'Your expressions control the fighter — no controller needed' },
  { icon: '⚡', title: 'Combo System',     desc: 'Chain 3+ moves for 2× damage multiplier' },
  { icon: '🔥', title: 'Rage Mode',        desc: 'Fill rage bar → Devastating ultimate attack' },
  { icon: '🐌', title: 'Slow Motion',      desc: 'Perfect dodge timing triggers bullet time' },
  { icon: '💀', title: 'Boss Battles',     desc: 'Face off against a boss enemy every 3 rounds' },
  { icon: '🏆', title: 'Leaderboard',      desc: 'Compete globally — save your score to the board' },
]

export default function LandingPage() {
  const navigate = useNavigate()
  const [glitch, setGlitch] = useState(false)
  const [showHowTo, setShowHowTo] = useState(false)
  const [activeExpr, setActiveExpr] = useState(0)
  const titleRef = useRef(null)

  // Cycle through expression highlights
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveExpr((prev) => (prev + 1) % EXPRESSIONS.length)
    }, 1500)
    return () => clearInterval(interval)
  }, [])

  // Random glitch on title
  useEffect(() => {
    const interval = setInterval(() => {
      setGlitch(true)
      setTimeout(() => setGlitch(false), 250)
    }, 3500 + Math.random() * 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="relative min-h-screen flex flex-col items-center overflow-x-hidden">

      {showHowTo && <HowToPlay onClose={() => setShowHowTo(false)} />}

      {/* ── HERO ──────────────────────────────────────────────────── */}
      <div className="w-full flex flex-col items-center justify-center pt-16 pb-8 px-4 text-center">

        {/* Badge */}
        <div
          className="mb-5 px-4 py-1.5 rounded-full font-hud text-xs tracking-[0.35em] uppercase"
          style={{
            background: 'rgba(0,243,255,0.08)',
            border: '1px solid rgba(0,243,255,0.25)',
            color: '#00f3ff',
          }}
        >
          🎮 AI-Powered Facial Expression Fighting Game
        </div>

        {/* Title with glitch */}
        <div className="relative select-none mb-4" ref={titleRef}>
          <h1
            className="font-game font-black leading-none"
            style={{
              fontSize: 'clamp(3.5rem, 12vw, 8rem)',
              background: 'linear-gradient(135deg, #00f3ff 0%, #bf00ff 50%, #ff00a0 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 20px rgba(0,243,255,0.4))',
            }}
          >
            FACE
            <br />
            FIGHTER
          </h1>

          {/* Glitch layers */}
          {glitch && (
            <>
              <h1 className="font-game font-black absolute inset-0 leading-none pointer-events-none"
                style={{
                  fontSize: 'clamp(3.5rem, 12vw, 8rem)',
                  color: '#ff00a0', opacity: 0.5,
                  transform: 'translate(-3px, 1px)',
                  clipPath: 'polygon(0 25%, 100% 25%, 100% 45%, 0 45%)',
                }}>FACE<br />FIGHTER</h1>
              <h1 className="font-game font-black absolute inset-0 leading-none pointer-events-none"
                style={{
                  fontSize: 'clamp(3.5rem, 12vw, 8rem)',
                  color: '#00f3ff', opacity: 0.5,
                  transform: 'translate(3px, -1px)',
                  clipPath: 'polygon(0 60%, 100% 60%, 100% 80%, 0 80%)',
                }}>FACE<br />FIGHTER</h1>
            </>
          )}
        </div>

        <p className="font-hud text-base max-w-md mb-8" style={{ color: 'rgba(224,224,255,0.6)' }}>
          Control your fighter with your <span style={{ color: '#00f3ff' }}>face</span>.
          Smile to jump. Rage to punch. Survive the arena.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 items-center mb-10">
          <NeonButton variant="blue" size="lg" onClick={() => navigate('/calibrate')}>
            ⚡ START FIGHTING
          </NeonButton>
          <NeonButton variant="purple" size="md" onClick={() => setShowHowTo(true)}>
            📖 HOW TO PLAY
          </NeonButton>
          <NeonButton variant="pink" size="md" onClick={() => navigate('/leaderboard')}>
            🏆 LEADERBOARD
          </NeonButton>
        </div>

        {/* Live expression demo strip */}
        <div className="flex gap-2 sm:gap-4 mb-2">
          {EXPRESSIONS.map((exp, i) => (
            <div
              key={exp.action}
              className="flex flex-col items-center gap-1.5 px-3 py-2 rounded-xl transition-all duration-500 cursor-pointer"
              style={{
                background: i === activeExpr ? `${exp.color}18` : 'rgba(255,255,255,0.03)',
                border: `1px solid ${i === activeExpr ? exp.color : 'rgba(255,255,255,0.07)'}`,
                transform: i === activeExpr ? 'scale(1.12)' : 'scale(1)',
                boxShadow: i === activeExpr ? `0 0 15px ${exp.color}44` : 'none',
              }}
              onClick={() => setActiveExpr(i)}
            >
              <span className="text-2xl sm:text-3xl" style={{
                filter: i === activeExpr ? `drop-shadow(0 0 8px ${exp.color})` : 'none',
                animation: i === activeExpr ? 'float 1.5s ease-in-out infinite' : 'none',
              }}>
                {exp.emoji}
              </span>
              <span className="font-game text-[10px] sm:text-xs tracking-wider" style={{ color: exp.color }}>
                {exp.action}
              </span>
              <span className="font-hud text-[9px] hidden sm:block" style={{ color: 'rgba(224,224,255,0.35)' }}>
                {exp.label}
              </span>
            </div>
          ))}
        </div>
        <p className="font-hud text-xs" style={{ color: 'rgba(224,224,255,0.25)' }}>
          Make these faces at your webcam to control your fighter
        </p>
      </div>

      {/* ── HOW TO PLAY QUICK STEPS ──────────────────────────────── */}
      <div className="w-full max-w-3xl px-4 mb-12">
        <div
          className="rounded-2xl p-6"
          style={{
            background: 'rgba(10,10,31,0.7)',
            border: '1px solid rgba(0,243,255,0.12)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <h2 className="font-game text-center text-sm tracking-[0.3em] mb-6"
            style={{ color: '#00f3ff', textShadow: '0 0 10px #00f3ff' }}>
            HOW TO START PLAYING
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                step: '01',
                icon: '📷',
                title: 'Allow Camera',
                desc: 'Click "START FIGHTING" and allow camera access when prompted. Your webcam must be working.',
                color: '#00f3ff',
              },
              {
                step: '02',
                icon: '😊',
                title: 'Calibrate Expressions',
                desc: 'Make each facial expression one by one — smile, angry, surprised, sad — to calibrate detection.',
                color: '#00ff88',
              },
              {
                step: '03',
                icon: '⚔️',
                title: 'Fight!',
                desc: 'You\'re the BLUE fighter on the left. The RED enemy attacks you. Use your face to react and win!',
                color: '#ff4444',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="flex flex-col gap-2 p-4 rounded-xl"
                style={{
                  background: `${item.color}0a`,
                  border: `1px solid ${item.color}22`,
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="font-game text-3xl font-black"
                    style={{ color: `${item.color}33` }}
                  >
                    {item.step}
                  </span>
                  <span className="text-2xl">{item.icon}</span>
                </div>
                <p className="font-game text-sm font-bold tracking-wide" style={{ color: item.color }}>
                  {item.title}
                </p>
                <p className="font-hud text-sm" style={{ color: 'rgba(224,224,255,0.6)' }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Keyboard fallback note */}
          <div
            className="mt-4 p-3 rounded-xl text-center"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
          >
            <p className="font-hud text-xs" style={{ color: 'rgba(224,224,255,0.4)' }}>
              💡 <strong style={{ color: 'rgba(224,224,255,0.6)' }}>No webcam?</strong> Use keyboard fallback:
              &nbsp;<kbd className="px-1.5 py-0.5 rounded font-game text-xs" style={{ background: 'rgba(0,243,255,0.1)', color: '#00f3ff', border: '1px solid rgba(0,243,255,0.3)' }}>W</kbd> Jump &nbsp;
              <kbd className="px-1.5 py-0.5 rounded font-game text-xs" style={{ background: 'rgba(255,68,68,0.1)', color: '#ff4444', border: '1px solid rgba(255,68,68,0.3)' }}>A</kbd> Attack &nbsp;
              <kbd className="px-1.5 py-0.5 rounded font-game text-xs" style={{ background: 'rgba(0,243,255,0.1)', color: '#00f3ff', border: '1px solid rgba(0,243,255,0.3)' }}>D</kbd> Dodge &nbsp;
              <kbd className="px-1.5 py-0.5 rounded font-game text-xs" style={{ background: 'rgba(191,0,255,0.1)', color: '#bf00ff', border: '1px solid rgba(191,0,255,0.3)' }}>S</kbd> Shield
            </p>
          </div>
        </div>
      </div>

      {/* ── FEATURES GRID ────────────────────────────────────────── */}
      <div className="w-full max-w-3xl px-4 mb-16">
        <h2 className="font-game text-center text-sm tracking-[0.3em] mb-5"
          style={{ color: '#bf00ff', textShadow: '0 0 10px #bf00ff' }}>
          GAME FEATURES
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="p-3 rounded-xl flex flex-col gap-1.5"
              style={{
                background: 'rgba(15,15,46,0.6)',
                border: '1px solid rgba(191,0,255,0.12)',
              }}
            >
              <span className="text-2xl">{f.icon}</span>
              <p className="font-game text-xs font-bold tracking-wide" style={{ color: '#bf00ff' }}>
                {f.title}
              </p>
              <p className="font-hud text-xs" style={{ color: 'rgba(224,224,255,0.5)' }}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── FINAL CTA ────────────────────────────────────────────── */}
      <div className="mb-16 text-center flex flex-col items-center gap-4">
        <p className="font-hud text-sm" style={{ color: 'rgba(224,224,255,0.4)' }}>
          Ready to fight with your face?
        </p>
        <NeonButton variant="blue" size="lg" onClick={() => navigate('/calibrate')}>
          ⚡ ENTER THE ARENA
        </NeonButton>
        <button
          className="font-hud text-xs cursor-pointer transition-colors duration-200"
          style={{ color: 'rgba(224,224,255,0.25)' }}
          onClick={() => setShowHowTo(true)}
          onMouseEnter={(e) => (e.target.style.color = 'rgba(224,224,255,0.6)')}
          onMouseLeave={(e) => (e.target.style.color = 'rgba(224,224,255,0.25)')}
        >
          Or read the full tutorial first →
        </button>
      </div>

      {/* Footer */}
      <p className="pb-4 font-hud text-xs tracking-widest" style={{ color: 'rgba(224,224,255,0.1)' }}>
        FACE FIGHTER © 2025 · AI POWERED · USE YOUR EXPRESSIONS
      </p>
    </div>
  )
}
