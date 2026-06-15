import React, { useEffect, useState } from 'react'

/**
 * CountdownOverlay — 3…2…1…FIGHT! shown before the round starts.
 */
export default function CountdownOverlay({ onDone }) {
  const [count, setCount] = useState(3)
  const [phase, setPhase] = useState('countdown') // countdown | fight | done

  useEffect(() => {
    const timers = []

    timers.push(setTimeout(() => setCount(2), 1000))
    timers.push(setTimeout(() => setCount(1), 2000))
    timers.push(setTimeout(() => { setPhase('fight'); setCount(0) }, 3000))
    timers.push(setTimeout(() => { setPhase('done'); onDone() }, 4200))

    return () => timers.forEach(clearTimeout)
  }, [onDone])

  if (phase === 'done') return null

  const isFight = phase === 'fight'

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col items-center justify-center pointer-events-none"
      style={{ background: 'rgba(5,5,16,0.6)' }}
    >
      {isFight ? (
        <div
          key="fight"
          className="font-game font-black select-none"
          style={{
            fontSize: 'clamp(4rem, 15vw, 9rem)',
            color: '#ff4444',
            textShadow: '0 0 30px #ff4444, 0 0 60px #ff000088',
            animation: 'comboFlash 0.8s ease-out forwards',
          }}
        >
          FIGHT!
        </div>
      ) : (
        <div
          key={count}
          className="font-game font-black select-none"
          style={{
            fontSize: 'clamp(5rem, 20vw, 12rem)',
            color: '#00f3ff',
            textShadow: '0 0 30px #00f3ff, 0 0 80px #00f3ff88',
            animation: 'comboFlash 0.6s ease-out',
          }}
        >
          {count}
        </div>
      )}

      {!isFight && (
        <p
          className="font-hud tracking-[0.5em] text-sm mt-4"
          style={{ color: 'rgba(0,243,255,0.5)' }}
        >
          GET READY
        </p>
      )}
    </div>
  )
}
