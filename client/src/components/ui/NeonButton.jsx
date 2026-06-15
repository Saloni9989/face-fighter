import React from 'react'
import clsx from 'clsx'

/**
 * Reusable neon-glow button component.
 * variant: 'blue' | 'purple' | 'pink' | 'green'
 */
export default function NeonButton({
  children,
  onClick,
  variant = 'blue',
  size = 'md',
  disabled = false,
  className = '',
  ...rest
}) {
  const colorMap = {
    blue:   { border: '#00f3ff', text: '#00f3ff', glow: '0,243,255' },
    purple: { border: '#bf00ff', text: '#bf00ff', glow: '191,0,255' },
    pink:   { border: '#ff00a0', text: '#ff00a0', glow: '255,0,160' },
    green:  { border: '#00ff88', text: '#00ff88', glow: '0,255,136' },
  }

  const sizeMap = {
    sm: 'px-4 py-2 text-xs tracking-widest',
    md: 'px-7 py-3 text-sm tracking-widest',
    lg: 'px-10 py-4 text-base tracking-widest',
  }

  const c = colorMap[variant] || colorMap.blue

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        'font-game font-bold uppercase rounded border transition-all duration-300',
        sizeMap[size],
        disabled && 'opacity-40 cursor-not-allowed',
        !disabled && 'cursor-pointer hover:scale-105 active:scale-95',
        className
      )}
      style={{
        background: 'transparent',
        borderColor: c.border,
        color: c.text,
        textShadow: `0 0 7px ${c.border}`,
        boxShadow: `0 0 10px rgba(${c.glow},0.3), inset 0 0 10px rgba(${c.glow},0.05)`,
      }}
      onMouseEnter={(e) => {
        if (disabled) return
        e.currentTarget.style.background = `rgba(${c.glow},0.1)`
        e.currentTarget.style.boxShadow = `0 0 20px rgba(${c.glow},0.6), 0 0 40px rgba(${c.glow},0.3), inset 0 0 20px rgba(${c.glow},0.1)`
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'transparent'
        e.currentTarget.style.boxShadow = `0 0 10px rgba(${c.glow},0.3), inset 0 0 10px rgba(${c.glow},0.05)`
      }}
      {...rest}
    >
      {children}
    </button>
  )
}
