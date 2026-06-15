import React from 'react'
import useGameStore from '../../store/gameStore'

export default function PlayerHUD() {
  const player = useGameStore((s) => s.player)
  const round  = useGameStore((s) => s.round)

  const hpPct     = Math.max(0, (player.hp / player.maxHp) * 100)
  const energyPct = Math.max(0, (player.energy / player.maxEnergy) * 100)
  const ragePct   = Math.min(100, player.rageBar)
  const hpColor   = hpPct > 60 ? '#00ff88' : hpPct > 30 ? '#ffcc00' : '#ff3300'

  return (
    <div className="flex flex-col gap-1.5 min-w-[200px]">
      {/* Name */}
      <div className="flex items-center justify-between">
        <span className="font-game text-xs tracking-widest"
          style={{ color: '#00ffff', textShadow: '0 0 8px #00ffff' }}>
          PLAYER 1
        </span>
        <span className="font-hud text-xs" style={{ color: 'rgba(220,200,255,0.7)' }}>
          RND {round}
        </span>
      </div>

      {/* HP bar */}
      <div>
        <div className="flex justify-between items-center mb-0.5">
          <span className="font-hud text-[11px] tracking-wider font-bold" style={{ color: hpColor }}>HP</span>
          <span className="font-game text-[11px]" style={{ color: hpColor }}>
            {player.hp}/{player.maxHp}
          </span>
        </div>
        <div className="h-4 rounded-full overflow-hidden"
          style={{ background: 'rgba(0,0,0,0.5)', border: `1px solid ${hpColor}66` }}>
          <div className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${hpPct}%`,
              background: `linear-gradient(90deg, ${hpColor}, #ffffff88)`,
              boxShadow: `0 0 10px ${hpColor}, 0 0 20px ${hpColor}88`,
            }} />
        </div>
      </div>

      {/* Energy bar */}
      <div>
        <div className="flex justify-between items-center mb-0.5">
          <span className="font-hud text-[10px] tracking-wider" style={{ color: '#dd44ff' }}>ENERGY</span>
          <span className="font-game text-[10px]" style={{ color: '#dd44ff' }}>{Math.round(energyPct)}%</span>
        </div>
        <div className="h-2.5 rounded-full overflow-hidden"
          style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(221,68,255,0.4)' }}>
          <div className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${energyPct}%`,
              background: 'linear-gradient(90deg, #dd44ff, #00ffff)',
              boxShadow: '0 0 8px #dd44ff',
            }} />
        </div>
      </div>

      {/* Rage bar */}
      <div>
        <div className="flex justify-between items-center mb-0.5">
          <span className="font-hud text-[10px] tracking-wider" style={{ color: '#ff8800' }}>RAGE</span>
          <span className="font-game text-[10px]" style={{ color: '#ff8800' }}>{Math.round(ragePct)}%</span>
        </div>
        <div className="h-2.5 rounded-full overflow-hidden"
          style={{ background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,136,0,0.4)' }}>
          <div className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${ragePct}%`,
              background: 'linear-gradient(90deg, #ff8800, #ff2200)',
              boxShadow: ragePct >= 100 ? '0 0 14px #ff8800, 0 0 28px #ff2200' : '0 0 6px #ff8800',
            }} />
        </div>
      </div>

      {/* Combo + Score */}
      <div className="flex items-center justify-between mt-1">
        <div className="flex items-center gap-1.5">
          <span className="font-hud text-[10px] tracking-wider" style={{ color: 'rgba(220,200,255,0.6)' }}>COMBO</span>
          <span className="font-game text-base font-black"
            style={{
              color: player.combo >= 3 ? '#ff00cc' : '#00ffff',
              textShadow: player.combo >= 3 ? '0 0 12px #ff00cc' : '0 0 8px #00ffff',
            }}>
            ×{player.combo}
          </span>
          {player.combo >= 3 && (
            <span className="font-game text-[9px] px-1 py-0.5 rounded"
              style={{ background: 'rgba(255,0,204,0.25)', color: '#ff00cc', border: '1px solid #ff00cc66' }}>
              x2 DMG
            </span>
          )}
        </div>
        <div className="text-right">
          <p className="font-hud text-[9px] tracking-wider" style={{ color: 'rgba(220,200,255,0.5)' }}>SCORE</p>
          <p className="font-game text-sm font-black"
            style={{ color: '#00ffff', textShadow: '0 0 8px #00ffff' }}>
            {player.score.toString().padStart(6, '0')}
          </p>
        </div>
      </div>

      {/* Status badges */}
      <div className="flex gap-1 flex-wrap">
        {player.isShielded && (
          <span className="font-game text-[9px] px-1.5 py-0.5 rounded tracking-wider"
            style={{ background: 'rgba(180,0,255,0.3)', color: '#ee88ff', border: '1px solid #cc44ff88' }}>
            🛡 SHIELD
          </span>
        )}
        {player.isRaging && (
          <span className="font-game text-[9px] px-1.5 py-0.5 rounded tracking-wider"
            style={{ background: 'rgba(255,100,0,0.3)', color: '#ffaa44', border: '1px solid #ff880088' }}>
            🔥 RAGE
          </span>
        )}
        {player.doubleDamage && (
          <span className="font-game text-[9px] px-1.5 py-0.5 rounded tracking-wider"
            style={{ background: 'rgba(255,30,80,0.3)', color: '#ff6688', border: '1px solid #ff224488' }}>
            💥 2x DMG
          </span>
        )}
        {player.speedBoost && (
          <span className="font-game text-[9px] px-1.5 py-0.5 rounded tracking-wider"
            style={{ background: 'rgba(255,200,0,0.3)', color: '#ffdd44', border: '1px solid #ffcc0088' }}>
            ⚡ FAST
          </span>
        )}
      </div>
    </div>
  )
}
