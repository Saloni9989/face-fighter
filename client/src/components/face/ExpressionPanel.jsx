import React from 'react'
import clsx from 'clsx'

const EXPRESSIONS = [
  { key: 'happy',     label: 'Happy',    emoji: '😊', color: '#00ff88', action: 'JUMP'   },
  { key: 'angry',     label: 'Angry',    emoji: '😠', color: '#ff5533', action: 'ATTACK' },
  { key: 'surprised', label: 'Surprise', emoji: '😮', color: '#00eeff', action: 'DODGE'  },
  { key: 'sad',       label: 'Sad',      emoji: '😢', color: '#dd44ff', action: 'SHIELD' },
  { key: 'neutral',   label: 'Neutral',  emoji: '😐', color: '#aaaacc', action: 'IDLE'   },
]
const THRESHOLD = 0.52

export default function ExpressionPanel({ expressions = {}, dominantExpression = 'neutral', compact = false }) {
  return (
    <div
      className={clsx('rounded-xl p-3 flex flex-col gap-2', compact ? 'min-w-[180px]' : 'min-w-[220px]')}
      style={{
        background: 'rgba(18,4,50,0.92)',
        border: '1px solid rgba(180,80,255,0.4)',
        boxShadow: '0 0 20px rgba(120,0,255,0.3)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {!compact && (
        <p className="font-game text-xs tracking-widest text-center pb-1 border-b"
          style={{ color: '#cc88ff', borderColor: 'rgba(180,80,255,0.2)' }}>
          EXPRESSION
        </p>
      )}

      {EXPRESSIONS.map((exp) => {
        const confidence = expressions[exp.key] ?? 0
        const pct = Math.min(100, Math.round(confidence * 100))
        const isActive = dominantExpression === exp.key && confidence >= THRESHOLD
        const isAbove  = confidence >= THRESHOLD

        return (
          <div key={exp.key} className="flex items-center gap-2">
            <span className={clsx('text-base transition-all duration-150', isActive && 'scale-125')}
              title={exp.label}>
              {exp.emoji}
            </span>
            <div className="flex-1 flex flex-col gap-0.5">
              <div className="flex justify-between items-center">
                <span className="font-game text-[10px] tracking-wider"
                  style={{ color: isActive ? exp.color : 'rgba(200,180,255,0.5)' }}>
                  {exp.action}
                </span>
                <span className="font-hud text-[11px] font-bold"
                  style={{ color: isAbove ? exp.color : 'rgba(200,180,255,0.35)' }}>
                  {pct}%
                </span>
              </div>
              {/* Bar track */}
              <div className="h-2 rounded-full overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.08)' }}>
                <div className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${pct}%`,
                    background: exp.color,
                    boxShadow: isAbove ? `0 0 8px ${exp.color}, 0 0 16px ${exp.color}66` : 'none',
                    opacity: isAbove ? 1 : 0.45,
                  }} />
              </div>
              {/* Threshold tick */}
              <div className="relative" style={{ height: 0, marginTop: -8 }}>
                <div className="absolute h-2 w-0.5"
                  style={{ left: `${THRESHOLD * 100}%`, background: 'rgba(255,255,255,0.35)' }} />
              </div>
            </div>
          </div>
        )
      })}

      {/* Active expression badge */}
      <div className="mt-1 py-1 rounded-lg text-center font-game text-xs tracking-wider"
        style={{
          background: 'rgba(0,0,0,0.4)',
          border: `1px solid ${EXPRESSIONS.find(e => e.key === dominantExpression)?.color ?? '#ffffff'}44`,
          color: EXPRESSIONS.find(e => e.key === dominantExpression)?.color ?? '#ffffff',
          textShadow: `0 0 10px ${EXPRESSIONS.find(e => e.key === dominantExpression)?.color ?? '#ffffff'}`,
        }}>
        {EXPRESSIONS.find(e => e.key === dominantExpression)?.emoji}{' '}
        {dominantExpression.toUpperCase()}
      </div>
    </div>
  )
}
