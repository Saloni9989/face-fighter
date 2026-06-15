import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * WelcomePage — Cinematic intro screen with animated logo,
 * particle burst, and "Developed by Saloni Singh" credit.
 */
export default function WelcomePage() {
  const navigate = useNavigate()
  const canvasRef = useRef(null)
  const [phase, setPhase] = useState('intro')   // intro | tagline | ready
  const [glitch, setGlitch] = useState(false)
  const [showDev, setShowDev] = useState(false)
  const [showEnter, setShowEnter] = useState(false)
  const [showTagline, setShowTagline] = useState(false)
  const [typedText, setTypedText] = useState('')
  const tagline = 'Control your fighter with your FACE.'

  // ── Sequence timings ─────────────────────────────────────────
  useEffect(() => {
    const timers = []
    timers.push(setTimeout(() => setShowDev(true),     600))
    timers.push(setTimeout(() => setShowTagline(true), 1400))
    timers.push(setTimeout(() => setShowEnter(true),   3200))

    // Glitch every few seconds
    const glitchInterval = setInterval(() => {
      setGlitch(true)
      setTimeout(() => setGlitch(false), 200)
    }, 2800)

    return () => {
      timers.forEach(clearTimeout)
      clearInterval(glitchInterval)
    }
  }, [])

  // ── Typewriter for tagline ────────────────────────────────────
  useEffect(() => {
    if (!showTagline) return
    let i = 0
    const interval = setInterval(() => {
      setTypedText(tagline.slice(0, i + 1))
      i++
      if (i >= tagline.length) clearInterval(interval)
    }, 38)
    return () => clearInterval(interval)
  }, [showTagline])

  // ── Canvas particle burst ─────────────────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId
    let tick = 0

    const resize = () => {
      canvas.width  = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // Stars
    const stars = Array.from({ length: 160 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.2,
      speed: Math.random() * 0.5 + 0.1,
      color: ['#ff00ff','#00ffff','#aa44ff','#ff8800','#00ff88','#ffffff'][Math.floor(Math.random()*6)],
      alpha: Math.random() * 0.9 + 0.1,
    }))

    // Shooting stars
    const shoots = []
    const spawnShoot = () => {
      shoots.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height * 0.5,
        len: Math.random() * 120 + 60,
        speed: Math.random() * 8 + 5,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.4,
        alpha: 1,
        color: Math.random() > 0.5 ? '#00ffff' : '#ff00ff',
      })
    }
    const shootInterval = setInterval(spawnShoot, 1200)

    const draw = () => {
      tick++
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw stars
      stars.forEach(s => {
        s.y += s.speed
        if (s.y > canvas.height) { s.y = 0; s.x = Math.random() * canvas.width }
        const hex = s.color.replace('#','')
        const r = parseInt(hex.substring(0,2),16)
        const g = parseInt(hex.substring(2,4),16)
        const b = parseInt(hex.substring(4,6),16)
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI*2)
        ctx.fillStyle = `rgba(${r},${g},${b},${s.alpha})`
        ctx.shadowBlur = 8
        ctx.shadowColor = s.color
        ctx.fill()
        ctx.shadowBlur = 0
      })

      // Draw shooting stars
      for (let i = shoots.length - 1; i >= 0; i--) {
        const sh = shoots[i]
        sh.x += Math.cos(sh.angle) * sh.speed
        sh.y += Math.sin(sh.angle) * sh.speed
        sh.alpha -= 0.018
        if (sh.alpha <= 0) { shoots.splice(i,1); continue }
        ctx.beginPath()
        ctx.moveTo(sh.x, sh.y)
        ctx.lineTo(sh.x - Math.cos(sh.angle)*sh.len, sh.y - Math.sin(sh.angle)*sh.len)
        ctx.strokeStyle = sh.color.replace(')', `,${sh.alpha})`).replace('rgb','rgba')
        ctx.lineWidth = 2
        ctx.shadowBlur = 12
        ctx.shadowColor = sh.color
        ctx.stroke()
        ctx.shadowBlur = 0
      }

      // Horizontal neon lines (scanlines)
      if (tick % 3 === 0) {
        const lineY = (tick * 2) % canvas.height
        ctx.strokeStyle = `rgba(180,80,255,0.06)`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(0, lineY)
        ctx.lineTo(canvas.width, lineY)
        ctx.stroke()
      }

      animId = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(animId)
      clearInterval(shootInterval)
      window.removeEventListener('resize', resize)
    }
  }, [])

  const handleEnter = () => {
    navigate('/landing')
  }

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden select-none"
      style={{
        background: 'radial-gradient(ellipse at 50% 40%, #2a0050 0%, #0d0020 60%, #000010 100%)',
      }}
      onClick={showEnter ? handleEnter : undefined}
    >
      {/* Canvas background */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }} />

      {/* Vignette overlay */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0,0,0,0.7) 100%)',
        zIndex: 1,
      }} />

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">

        {/* Developer credit — top */}
        <div
          className="transition-all duration-700"
          style={{
            opacity: showDev ? 1 : 0,
            transform: showDev ? 'translateY(0)' : 'translateY(-20px)',
          }}
        >
          <div className="flex items-center gap-2 px-5 py-2 rounded-full"
            style={{
              background: 'rgba(180,80,255,0.15)',
              border: '1px solid rgba(180,80,255,0.4)',
              boxShadow: '0 0 20px rgba(180,80,255,0.3)',
            }}>
            <span style={{ fontSize: 16 }}>✨</span>
            <span className="font-hud tracking-[0.2em] text-sm font-semibold"
              style={{ color: '#dd88ff' }}>
              DEVELOPED BY
            </span>
            <span className="font-game font-black tracking-wider text-sm"
              style={{
                background: 'linear-gradient(90deg, #ff88ff, #aa44ff, #ff00ff)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 0 6px #ff00ff)',
              }}>
              SALONI SINGH
            </span>
            <span style={{ fontSize: 16 }}>✨</span>
          </div>
        </div>

        {/* FACE FIGHTER logo with glitch */}
        <div className="relative">
          {/* Background glow blob */}
          <div className="absolute inset-0 blur-3xl pointer-events-none"
            style={{
              background: 'radial-gradient(ellipse, rgba(180,0,255,0.4) 0%, rgba(0,200,255,0.2) 60%, transparent 100%)',
              transform: 'scale(1.5)',
            }} />

          <h1
            className="font-game font-black relative"
            style={{
              fontSize: 'clamp(4rem, 14vw, 9rem)',
              lineHeight: 0.9,
              background: 'linear-gradient(135deg, #ffffff 0%, #00ffff 30%, #ff00ff 65%, #ffaa00 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 30px rgba(0,255,255,0.6)) drop-shadow(0 0 60px rgba(255,0,255,0.4))',
            }}
          >
            FACE<br />FIGHTER
          </h1>

          {/* Glitch layers */}
          {glitch && (
            <>
              <h1 className="font-game font-black absolute inset-0 pointer-events-none"
                style={{
                  fontSize: 'clamp(4rem, 14vw, 9rem)',
                  lineHeight: 0.9,
                  color: '#ff00ff',
                  opacity: 0.6,
                  transform: 'translate(-4px, 2px)',
                  clipPath: 'polygon(0 20%, 100% 20%, 100% 40%, 0 40%)',
                }}>FACE<br />FIGHTER</h1>
              <h1 className="font-game font-black absolute inset-0 pointer-events-none"
                style={{
                  fontSize: 'clamp(4rem, 14vw, 9rem)',
                  lineHeight: 0.9,
                  color: '#00ffff',
                  opacity: 0.6,
                  transform: 'translate(4px, -2px)',
                  clipPath: 'polygon(0 65%, 100% 65%, 100% 85%, 0 85%)',
                }}>FACE<br />FIGHTER</h1>
            </>
          )}
        </div>

        {/* Decorative separator */}
        <div className="flex items-center gap-3 w-full max-w-xs">
          <div className="flex-1 h-px" style={{
            background: 'linear-gradient(90deg, transparent, #ff00ff, #00ffff, transparent)',
            boxShadow: '0 0 8px #ff00ff',
          }} />
          <span className="font-game text-xs tracking-[0.4em]" style={{ color: '#aa66ff' }}>AI</span>
          <div className="flex-1 h-px" style={{
            background: 'linear-gradient(90deg, transparent, #00ffff, #ff00ff, transparent)',
            boxShadow: '0 0 8px #00ffff',
          }} />
        </div>

        {/* Tagline typewriter */}
        <div style={{ minHeight: 32 }}>
          <p
            className="font-hud text-base sm:text-lg tracking-wider font-semibold"
            style={{
              color: '#e0ccff',
              textShadow: '0 0 12px rgba(180,80,255,0.8)',
            }}
          >
            {typedText}
            <span
              className="inline-block w-0.5 h-4 ml-0.5 align-middle"
              style={{
                background: '#ff00ff',
                animation: 'pulse 0.8s steps(1) infinite',
              }}
            />
          </p>
        </div>

        {/* Expression icons row */}
        <div className="flex gap-3 sm:gap-5">
          {[
            { emoji: '😊', label: 'JUMP',   color: '#00ff88', delay: '0s' },
            { emoji: '😠', label: 'ATTACK', color: '#ff5533', delay: '0.1s' },
            { emoji: '😮', label: 'DODGE',  color: '#00ffff', delay: '0.2s' },
            { emoji: '😢', label: 'SHIELD', color: '#dd44ff', delay: '0.3s' },
          ].map((item, i) => (
            <div
              key={item.label}
              className="flex flex-col items-center gap-1"
              style={{
                animation: `float 2.5s ease-in-out ${item.delay} infinite`,
                opacity: showTagline ? 1 : 0,
                transition: `opacity 0.5s ease ${0.1 * i}s`,
              }}
            >
              <div
                className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl flex items-center justify-center text-2xl sm:text-3xl"
                style={{
                  background: `${item.color}18`,
                  border: `1.5px solid ${item.color}66`,
                  boxShadow: `0 0 16px ${item.color}44, inset 0 0 12px ${item.color}11`,
                }}
              >
                {item.emoji}
              </div>
              <span className="font-game text-[9px] tracking-wider" style={{ color: item.color }}>
                {item.label}
              </span>
            </div>
          ))}
        </div>

        {/* Enter button */}
        <div
          className="flex flex-col items-center gap-2 transition-all duration-700"
          style={{
            opacity: showEnter ? 1 : 0,
            transform: showEnter ? 'translateY(0)' : 'translateY(16px)',
          }}
        >
          <button
            onClick={handleEnter}
            className="relative group font-game font-black tracking-[0.3em] uppercase px-10 py-4 rounded-xl overflow-hidden cursor-pointer transition-transform duration-200 hover:scale-105 active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #7700cc, #0044cc)',
              border: '2px solid rgba(180,80,255,0.8)',
              color: '#ffffff',
              fontSize: 'clamp(0.8rem, 2vw, 1.1rem)',
              boxShadow: '0 0 30px rgba(140,0,255,0.6), 0 0 60px rgba(0,100,255,0.3), inset 0 0 20px rgba(255,255,255,0.05)',
              textShadow: '0 0 10px rgba(255,255,255,0.8)',
            }}
          >
            {/* Shimmer */}
            <span
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.15) 50%, transparent 100%)',
                animation: 'shimmer 2s ease-in-out infinite',
              }}
            />
            ⚡ ENTER THE ARENA ⚡
          </button>
          <p
            className="font-hud text-xs tracking-widest"
            style={{
              color: 'rgba(180,140,255,0.5)',
              animation: 'pulse 2s ease-in-out infinite',
            }}
          >
            CLICK ANYWHERE TO CONTINUE
          </p>
        </div>

        {/* Bottom dev signature */}
        <div
          className="flex flex-col items-center gap-1 mt-4 transition-all duration-700"
          style={{
            opacity: showDev ? 1 : 0,
            transform: showDev ? 'translateY(0)' : 'translateY(10px)',
          }}
        >
          <div className="flex items-center gap-2">
            <div className="h-px w-8" style={{ background: 'linear-gradient(90deg, transparent, #aa44ff)' }} />
            <span className="font-hud text-xs tracking-[0.3em]" style={{ color: 'rgba(170,100,255,0.6)' }}>
              CRAFTED WITH ❤️ BY
            </span>
            <div className="h-px w-8" style={{ background: 'linear-gradient(90deg, #aa44ff, transparent)' }} />
          </div>
          <p
            className="font-game font-bold tracking-[0.15em]"
            style={{
              fontSize: 'clamp(0.85rem, 2vw, 1.1rem)',
              background: 'linear-gradient(90deg, #ff88ff, #aa44ff, #00ffff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 8px rgba(255,0,255,0.5))',
            }}
          >
            SALONI SINGH
          </p>
          <p className="font-hud text-[10px] tracking-[0.4em]"
            style={{ color: 'rgba(150,100,255,0.4)' }}>
            FULL STACK · AI · GAME DEV
          </p>
        </div>

      </div>

      {/* Shimmer keyframe */}
      <style>{`
        @keyframes shimmer {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  )
}
