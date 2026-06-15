import React, { useState } from 'react'
import NeonButton from './NeonButton'

const STEPS = [
  {
    emoji: '🎮',
    title: 'Welcome to FACE FIGHTER!',
    desc: 'Control your fighter using ONLY your facial expressions. Your webcam reads your face in real time — no keyboard needed!',
    color: '#00f3ff',
    bg: 'rgba(0,243,255,0.08)',
  },
  {
    emoji: '😊',
    title: 'SMILE → JUMP',
    desc: 'Give a big cheesy smile to make your fighter leap into the air. Use this to dodge low attacks from the enemy!',
    color: '#00ff88',
    bg: 'rgba(0,255,136,0.08)',
    demo: 'jump',
  },
  {
    emoji: '😠',
    title: 'ANGRY FACE → ATTACK',
    desc: 'Furrow your brows and look angry to throw a power punch. Fill the RAGE bar by attacking to unlock a devastating ULTIMATE!',
    color: '#ff4444',
    bg: 'rgba(255,68,68,0.08)',
    demo: 'attack',
  },
  {
    emoji: '😮',
    title: 'SURPRISED → DODGE',
    desc: 'Open your mouth wide and raise your eyebrows to dodge enemy attacks. Perfect timing triggers SLOW MOTION!',
    color: '#00f3ff',
    bg: 'rgba(0,243,255,0.08)',
    demo: 'dodge',
  },
  {
    emoji: '😢',
    title: 'SAD FACE → SHIELD',
    desc: 'Make a sad expression to activate a 2-second energy shield. Blocks all incoming damage while active!',
    color: '#bf00ff',
    bg: 'rgba(191,0,255,0.08)',
    demo: 'shield',
  },
  {
    emoji: '🏆',
    title: 'WIN the Fight!',
    desc: 'Drain the enemy\'s HP to zero. Build COMBOS by chaining moves — 3 in a row doubles your damage. Survive boss rounds every 3 levels!',
    color: '#FFD700',
    bg: 'rgba(255,215,0,0.08)',
  },
]

export default function HowToPlay({ onClose }) {
  const [step, setStep] = useState(0)
  const current = STEPS[step]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(5,5,16,0.92)', backdropFilter: 'blur(8px)' }}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl p-6 flex flex-col gap-5"
        style={{
          background: current.bg,
          border: `1px solid ${current.color}44`,
          boxShadow: `0 0 40px ${current.color}22`,
        }}
      >
        {/* Step dots */}
        <div className="flex justify-center gap-2">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className="rounded-full transition-all duration-300 cursor-pointer"
              style={{
                width: i === step ? 24 : 8,
                height: 8,
                background: i === step ? current.color : 'rgba(255,255,255,0.15)',
                boxShadow: i === step ? `0 0 8px ${current.color}` : 'none',
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="text-center flex flex-col items-center gap-4">
          {/* Big animated emoji */}
          <div
            className="text-7xl select-none"
            style={{
              animation: 'float 2s ease-in-out infinite',
              filter: `drop-shadow(0 0 20px ${current.color})`,
            }}
          >
            {current.emoji}
          </div>

          <h2
            className="font-game font-black text-xl tracking-wide"
            style={{ color: current.color, textShadow: `0 0 15px ${current.color}` }}
          >
            {current.title}
          </h2>

          <p
            className="font-hud text-base leading-relaxed max-w-sm"
            style={{ color: 'rgba(224,224,255,0.85)' }}
          >
            {current.desc}
          </p>

          {/* Visual demo hint */}
          {current.demo && (
            <div
              className="flex items-center gap-3 px-4 py-2 rounded-xl"
              style={{ background: 'rgba(0,0,0,0.3)', border: `1px solid ${current.color}33` }}
            >
              <span className="text-2xl">{current.emoji}</span>
              <div>
                <p className="font-game text-xs tracking-wider" style={{ color: current.color }}>
                  TRY IT NOW
                </p>
                <p className="font-hud text-xs" style={{ color: 'rgba(224,224,255,0.5)' }}>
                  Make this face at your webcam
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Quick reference card */}
        {step === 0 && (
          <div className="grid grid-cols-2 gap-2 mt-1">
            {[
              { e: '😊', a: 'JUMP',   c: '#00ff88' },
              { e: '😠', a: 'ATTACK', c: '#ff4444' },
              { e: '😮', a: 'DODGE',  c: '#00f3ff' },
              { e: '😢', a: 'SHIELD', c: '#bf00ff' },
            ].map((item) => (
              <div
                key={item.a}
                className="flex items-center gap-2 px-3 py-2 rounded-lg"
                style={{ background: 'rgba(0,0,0,0.3)', border: `1px solid ${item.c}33` }}
              >
                <span className="text-xl">{item.e}</span>
                <span className="font-game text-xs" style={{ color: item.c }}>{item.a}</span>
              </div>
            ))}
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 justify-between items-center">
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            className="font-game text-xs px-4 py-2 rounded border cursor-pointer transition-all duration-200"
            style={{
              borderColor: step > 0 ? 'rgba(255,255,255,0.2)' : 'transparent',
              color: step > 0 ? 'rgba(255,255,255,0.5)' : 'transparent',
            }}
            disabled={step === 0}
          >
            ← BACK
          </button>

          <span className="font-hud text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
            {step + 1} / {STEPS.length}
          </span>

          {step < STEPS.length - 1 ? (
            <NeonButton variant="blue" size="sm" onClick={() => setStep(step + 1)}>
              NEXT →
            </NeonButton>
          ) : (
            <NeonButton variant="green" size="sm" onClick={onClose}>
              LET'S FIGHT! ⚡
            </NeonButton>
          )}
        </div>

        {/* Skip */}
        <button
          onClick={onClose}
          className="text-center font-hud text-xs cursor-pointer transition-colors duration-200"
          style={{ color: 'rgba(255,255,255,0.2)' }}
          onMouseEnter={(e) => (e.target.style.color = 'rgba(255,255,255,0.5)')}
          onMouseLeave={(e) => (e.target.style.color = 'rgba(255,255,255,0.2)')}
        >
          Skip tutorial
        </button>
      </div>
    </div>
  )
}
