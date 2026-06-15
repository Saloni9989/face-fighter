import React, { useEffect, useRef } from 'react'

/**
 * Animated particle / star field background.
 * Renders on a canvas behind all UI — purely decorative.
 */
export default function ParticleBackground() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // ── Particle definitions ──────────────────────────────
    const PARTICLE_COUNT = 120
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 1.5 + 0.2,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.6 + 0.2,
      color: Math.random() > 0.5 ? '#00f3ff' : '#bf00ff',
    }))

    // ── Grid lines (cyberpunk perspective grid) ───────────
    const drawGrid = () => {
      const w = canvas.width
      const h = canvas.height
      const vp = { x: w / 2, y: h * 0.6 } // vanishing point

      ctx.strokeStyle = 'rgba(0, 243, 255, 0.04)'
      ctx.lineWidth = 1

      // Horizontal lines
      for (let i = 0; i < 20; i++) {
        const y = vp.y + (h - vp.y) * (i / 20)
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      // Vertical lines fanning from vanishing point
      for (let i = -10; i <= 10; i++) {
        ctx.beginPath()
        ctx.moveTo(vp.x, vp.y)
        ctx.lineTo(vp.x + i * 80, h)
        ctx.stroke()
      }
    }

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      drawGrid()

      particles.forEach((p) => {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle =
          p.color === '#00f3ff'
            ? `rgba(0,243,255,${p.alpha})`
            : `rgba(191,0,255,${p.alpha})`
        ctx.shadowBlur = 6
        ctx.shadowColor = p.color
        ctx.fill()
        ctx.shadowBlur = 0
      })

      animId = requestAnimationFrame(tick)
    }

    tick()
    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 0,
        opacity: 0.8,
      }}
    />
  )
}
