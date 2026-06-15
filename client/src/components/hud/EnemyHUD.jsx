import React from 'react'
import useGameStore from '../../store/gameStore'

export default function EnemyHUD() {
  const enemy = useGameStore((s) => s.enemy)
  const round = useGameStore((s) => s.round)

  const hpPct   = Math.max(0, (enemy.hp / enemy.maxHp) * 100)
  const hpColor = hpPct > 60 ? '#ff4444' : hpPct > 30 ? '#ff8800' : '#ff0000'

  return (
    <div className="flex flex-col gap-1.5 min-w-[200px] items-end">
      {/* Name */}
      <div className="flex items-center justify-between w-full">
        <span className="font-hud text-xs" style={{ color: 'rgba(220,200,255,0.7)' }}>
          {enemy.isBoss ? '⚡ BOSS' : `RND ${round}`}
        </span>
        <span className="font-game text-xs tracking-widest"
          style={{
            color: enemy.isBoss ? '#ff00cc' : '#ff4444',
            textShadow: `0 0 8px ${enemy.isBoss ? '#ff00cc' : '#ff4444'}`,
          }}>
          {enemy.isBoss ? 'OVERLORD' : 'ENEMY'}
        </span>
      </div>

      {/* HP bar */}
      <div className="w-full">
        <div className="flex justify-between items-center mb-0.5">
          <span className="font-game text-[11px]" style={{ color: hpColor }}>
            {enemy.hp}/{enemy.maxHp}
          </span>
          <span className="font-hud text-[11px] tracking-wider font-bold" style={{ color: hpColor }}>HP</span>
        </div>
        <div className="h-4 rounded-full overflow-hidden"
          style={{ background: 'rgba(0,0,0,0.5)', border: `1px solid ${hpColor}66` }}>
          <div className="h-full rounded-full transition-all duration-300 ml-auto"
            style={{
              width: `${hpPct}%`,
              background: `linear-gradient(90deg, #ffffff88, ${hpColor})`,
              boxShadow: `0 0 10px ${hpColor}, 0 0 20px ${hpColor}88`,
            }} />
        </div>
      </div>

      {/* Speed indicator */}
      <div className="w-full">
        <div className="flex justify-between items-center mb-0.5">
          <span className="font-game text-[10px]" style={{ color: '#ffaa00' }}>
            {enemy.speed.toFixed(1)}x
          </span>
          <span className="font-hud text-[10px] tracking-wider" style={{ color: '#ffaa00' }}>SPD</span>
        </div>
        <div className="h-2.5 rounded-full overflow-hidden"
          style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,170,0,0.4)' }}>
          <div className="h-full rounded-full transition-all duration-500 ml-auto"
            style={{
              width: `${Math.min(100, (enemy.speed - 1) * 50)}%`,
              background: 'linear-gradient(90deg, #ffcc00, #ff4400)',
              boxShadow: '0 0 8px #ffaa00',
            }} />
        </div>
      </div>

      {/* Attack badge */}
      <div className="flex gap-1 flex-wrap justify-end mt-1">
        <span className="font-game text-[10px] px-2 py-0.5 rounded tracking-wider"
          style={{
            background: enemy.isBoss ? 'rgba(255,0,160,0.25)' : 'rgba(255,68,68,0.2)',
            color: enemy.isBoss ? '#ff66cc' : '#ff6666',
            border: `1px solid ${enemy.isBoss ? 'rgba(255,0,160,0.5)' : 'rgba(255,68,68,0.4)'}`,
            textShadow: `0 0 6px ${enemy.isBoss ? '#ff00a0' : '#ff4444'}`,
          }}>
          {enemy.isBoss ? '💀 BOSS ATTACK' : `⚡ ${enemy.attackType.toUpperCase()}`}
        </span>
      </div>
    </div>
  )
}
