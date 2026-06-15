import React from 'react'
import useGameStore from '../../store/gameStore'

/**
 * EnemyHUD — Right-side enemy stats bar.
 */
export default function EnemyHUD() {
  const enemy = useGameStore((s) => s.enemy)
  const round = useGameStore((s) => s.round)

  const hpPct = Math.max(0, (enemy.hp / enemy.maxHp) * 100)

  return (
    <div className="flex flex-col gap-1.5 min-w-[200px] items-end">
      {/* Name */}
      <div className="flex items-center justify-between w-full">
        <span className="font-hud text-xs" style={{ color: 'rgba(224,224,255,0.5)' }}>
          {enemy.isBoss ? '⚡ BOSS' : `RND ${round}`}
        </span>
        <span
          className="font-game text-xs tracking-widest"
          style={{
            color: enemy.isBoss ? '#ff00a0' : '#ff4444',
            textShadow: `0 0 6px ${enemy.isBoss ? '#ff00a0' : '#ff4444'}`,
          }}
        >
          {enemy.isBoss ? 'OVERLORD' : 'ENEMY'}
        </span>
      </div>

      {/* HP bar (right-aligned) */}
      <div className="w-full">
        <div className="flex justify-between items-center mb-0.5">
          <span className="font-game text-[10px]" style={{ color: '#ff4444' }}>
            {enemy.hp}/{enemy.maxHp}
          </span>
          <span className="font-hud text-[10px] tracking-wider" style={{ color: '#ff4444' }}>HP</span>
        </div>
        <div className="h-3 rounded-full overflow-hidden" style={{ background: 'rgba(255,68,68,0.1)', border: '1px solid rgba(255,68,68,0.2)' }}>
          <div
            className="h-full rounded-full transition-all duration-300 hp-bar-enemy ml-auto"
            style={{ width: `${hpPct}%`, marginLeft: 'auto' }}
          />
        </div>
      </div>

      {/* Speed indicator */}
      <div className="w-full">
        <div className="flex justify-between items-center mb-0.5">
          <span className="font-game text-[10px]" style={{ color: '#ff8800' }}>
            {enemy.speed.toFixed(1)}x
          </span>
          <span className="font-hud text-[10px] tracking-wider" style={{ color: '#ff8800' }}>SPD</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,136,0,0.1)', border: '1px solid rgba(255,136,0,0.15)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.min(100, (enemy.speed - 1) * 50)}%`,
              marginLeft: 'auto',
              background: 'linear-gradient(90deg, #ff8800, #ff4400)',
              boxShadow: '0 0 6px #ff8800',
            }}
          />
        </div>
      </div>

      {/* Attack type badge */}
      <div className="flex gap-1 flex-wrap justify-end mt-1">
        <span
          className="font-game text-[9px] px-1.5 py-0.5 rounded tracking-wider"
          style={{
            background: enemy.isBoss ? 'rgba(255,0,160,0.2)' : 'rgba(255,68,68,0.15)',
            color: enemy.isBoss ? '#ff00a0' : '#ff4444',
            border: `1px solid ${enemy.isBoss ? 'rgba(255,0,160,0.4)' : 'rgba(255,68,68,0.3)'}`,
          }}
        >
          {enemy.isBoss ? '💀 BOSS ATTACK' : `⚡ ${enemy.attackType.toUpperCase()}`}
        </span>
      </div>
    </div>
  )
}
