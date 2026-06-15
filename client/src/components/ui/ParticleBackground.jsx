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
      r: Math.random() * 2 + 0.3,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.8 + 0.3,
      color: ['#00ffff', '#ff00ff', '#aa44ff', '#ff8800', '#00ff88'][Math.floor(Math.random() * 5)],
    }))

    // ── Grid lines (cyberpunk perspective grid) ───────────
    const drawGrid = () => {
      const w = canvas.width
      const h = canvas.height

      ctx.strokeStyle = 'rgba(180, 80, 255, 0.07)'
      ctx.lineWidth = 1

      // Horizontal lines
      for (let i = 0; i < 20; i++) {
        const y = h * 0.5 + (h * 0.5) * (i / 20)
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      // Vanishing vertical lines
      const vp = { x: w / 2, y: h * 0.5 }
      for (let i = -10; i <= 10; i++) {
        ctx.beginPath()
        ctx.moveTo(vp.x, vp.y)
        ctx.lineTo(vp.x + i * 90, h)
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
        // Convert hex color to rgba
        const hex = p.color.replace('#','')
        const r = parseInt(hex.substring(0,2),16)
        const g = parseInt(hex.substring(2,4),16)
        const b = parseInt(hex.substring(4,6),16)
        ctx.fillStyle = `rgba(${r},${g},${b},${p.alpha})`
        ctx.shadowBlur = 10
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
