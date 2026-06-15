import React from 'react'
import clsx from 'clsx'

/**
 * ExpressionPanel — HUD panel showing live confidence bars
 * for each expression detected by MediaPipe.
 */
const EXPRESSIONS = [
  { key: 'happy',     label: 'Happy',    emoji: '😊', color: '#00ff88', action: 'JUMP'   },
  { key: 'angry',     label: 'Angry',    emoji: '😠', color: '#ff4444', action: 'ATTACK' },
  { key: 'surprised', label: 'Surprise', emoji: '😮', color: '#00f3ff', action: 'DODGE'  },
  { key: 'sad',       label: 'Sad',      emoji: '😢', color: '#bf00ff', action: 'SHIELD' },
  { key: 'neutral',   label: 'Neutral',  emoji: '😐', color: '#888888', action: 'IDLE'   },
]

const THRESHOLD = 0.70

export default function ExpressionPanel({ expressions = {}, dominantExpression = 'neutral', compact = false }) {
  return (
    <div
      className={clsx(
        'glass-card rounded-xl p-3 flex flex-col gap-2',
        compact ? 'min-w-[180px]' : 'min-w-[220px]'
      )}
      style={{ borderColor: 'rgba(0,243,255,0.15)' }}
    >
      {!compact && (
        <p
          className="font-game text-xs tracking-widest text-center pb-1 border-b"
          style={{ color: '#00f3ff88', borderColor: 'rgba(0,243,255,0.1)' }}
        >
          EXPRESSION
        </p>
      )}

      {EXPRESSIONS.map((exp) => {
        const confidence = expressions[exp.key] ?? 0
        const pct = Math.min(100, Math.round(confidence * 100))
        const isActive = dominantExpression === exp.key && confidence >= THRESHOLD
        const isAboveThreshold = confidence >= THRESHOLD

        return (
          <div key={exp.key} className="flex items-center gap-2">
            {/* Emoji */}
            <span
              className={clsx('text-base transition-transform duration-200', isActive && 'scale-125')}
              title={exp.label}
            >
              {exp.emoji}
            </span>

            {/* Bar track */}
            <div className="flex-1 flex flex-col gap-0.5">
              <div className="flex justify-between items-center">
                <span
                  className="font-game text-[10px] tracking-wider"
                  style={{ color: isActive ? exp.color : 'rgba(224,224,255,0.4)' }}
                >
                  {exp.action}
                </span>
                <span
                  className="font-hud text-[10px]"
                  style={{ color: isAboveThreshold ? exp.color : 'rgba(224,224,255,0.3)' }}
                >
                  {pct}%
                </span>
              </div>
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ background: 'rgba(255,255,255,0.06)' }}
              >
                <div
                  className="h-full rounded-full transition-all duration-100"
                  style={{
                    width: `${pct}%`,
                    background: exp.color,
                    boxShadow: isAboveThreshold ? `0 0 6px ${exp.color}` : 'none',
                    opacity: isAboveThreshold ? 1 : 0.5,
                  }}
                />
              </div>
              {/* Threshold marker */}
              <div className="relative h-0" style={{ marginTop: -8 }}>
                <div
                  className="absolute h-2 w-px"
                  style={{
                    left: `${THRESHOLD * 100}%`,
                    background: 'rgba(255,255,255,0.3)',
                  }}
                />
              </div>
            </div>
          </div>
        )
      })}

      {/* Active expression badge */}
      <div
        className="mt-1 py-1 rounded text-center font-game text-xs tracking-wider"
        style={{
          background: 'rgba(0,0,0,0.3)',
          color: EXPRESSIONS.find((e) => e.key === dominantExpression)?.color || '#ffffff',
          textShadow: `0 0 8px ${EXPRESSIONS.find((e) => e.key === dominantExpression)?.color || '#ffffff'}`,
        }}
      >
        {EXPRESSIONS.find((e) => e.key === dominantExpression)?.emoji}{' '}
        {dominantExpression.toUpperCase()}
      </div>
    </div>
  )
}
