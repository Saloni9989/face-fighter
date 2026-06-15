import React from 'react'
import useGameStore from '../../store/gameStore'

/**
 * PlayerHUD — Left-side player stats bar.
 * Shows HP, Energy, Combo, Score, Round.
 */
export default function PlayerHUD() {
  const player = useGameStore((s) => s.player)
  const round = useGameStore((s) => s.round)

  const hpPct = Math.max(0, (player.hp / player.maxHp) * 100)
  const energyPct = Math.max(0, (player.energy / player.maxEnergy) * 100)
  const ragePct = Math.min(100, player.rageBar)

  return (
    <div className="flex flex-col gap-1.5 min-w-[200px]">
      {/* Name */}
      <div className="flex items-center justify-between">
        <span className="font-game text-xs tracking-widest" style={{ color: '#00f3ff', textShadow: '0 0 6px #00f3ff' }}>
          PLAYER 1
        </span>
        <span className="font-hud text-xs" style={{ color: 'rgba(224,224,255,0.5)' }}>
          RND {round}
        </span>
      </div>

      {/* HP bar */}
      <div>
        <div className="flex justify-between items-center mb-0.5">
          <span className="font-hud text-[10px] tracking-wider" style={{ color: '#00ff88' }}>HP</span>
          <span className="font-game text-[10px]" style={{ color: '#00ff88' }}>
            {player.hp}/{player.maxHp}
          </span>
        </div>
        <div className="h-3 rounded-full overflow-hidden" style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.2)' }}>
          <div
            className="h-full rounded-full transition-all duration-300 hp-bar-player"
            style={{ width: `${hpPct}%` }}
          />
        </div>
      </div>

      {/* Energy bar */}
      <div>
        <div className="flex justify-between items-center mb-0.5">
          <span className="font-hud text-[10px] tracking-wider" style={{ color: '#00f3ff' }}>ENERGY</span>
          <span className="font-game text-[10px]" style={{ color: '#00f3ff' }}>{Math.round(energyPct)}%</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(0,243,255,0.1)', border: '1px solid rgba(0,243,255,0.15)' }}>
          <div
            className="h-full rounded-full transition-all duration-300 energy-bar"
            style={{ width: `${energyPct}%` }}
          />
        </div>
      </div>

      {/* Rage bar */}
      <div>
        <div className="flex justify-between items-center mb-0.5">
          <span className="font-hud text-[10px] tracking-wider" style={{ color: '#ff6600' }}>RAGE</span>
          <span className="font-game text-[10px]" style={{ color: '#ff6600' }}>{Math.round(ragePct)}%</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,102,0,0.1)', border: '1px solid rgba(255,102,0,0.15)' }}>
          <div
            className="h-full rounded-full transition-all duration-300 rage-bar"
            style={{
              width: `${ragePct}%`,
              animation: ragePct >= 100 ? 'pulseNeon 1s ease-in-out infinite' : 'none',
            }}
          />
        </div>
      </div>

      {/* Combo + Score */}
      <div className="flex items-center justify-between mt-1">
        <div className="flex items-center gap-1.5">
          <span className="font-hud text-[10px] tracking-wider" style={{ color: 'rgba(224,224,255,0.4)' }}>COMBO</span>
          <span
            className="font-game text-sm font-bold"
            style={{
              color: player.combo >= 3 ? '#ff00a0' : '#00f3ff',
              textShadow: player.combo >= 3 ? '0 0 10px #ff00a0' : '0 0 6px #00f3ff',
              transition: 'all 0.2s ease',
              transform: player.combo >= 3 ? 'scale(1.2)' : 'scale(1)',
              display: 'inline-block',
            }}
          >
            ×{player.combo}
          </span>
          {player.combo >= 3 && (
            <span className="font-game text-[9px]" style={{ color: '#ff00a0' }}>x2 DMG</span>
          )}
        </div>

        <div className="text-right">
          <p className="font-hud text-[9px] tracking-wider" style={{ color: 'rgba(224,224,255,0.4)' }}>SCORE</p>
          <p className="font-game text-sm font-bold hud-digit" style={{ color: '#00f3ff' }}>
            {player.score.toString().padStart(6, '0')}
          </p>
        </div>
      </div>

      {/* Status badges */}
      <div className="flex gap-1 flex-wrap">
        {player.isShielded && (
          <span className="font-game text-[9px] px-1.5 py-0.5 rounded tracking-wider"
            style={{ background: 'rgba(191,0,255,0.2)', color: '#bf00ff', border: '1px solid rgba(191,0,255,0.4)' }}>
            🛡 SHIELD
          </span>
        )}
        {player.isRaging && (
          <span className="font-game text-[9px] px-1.5 py-0.5 rounded tracking-wider"
            style={{ background: 'rgba(255,102,0,0.2)', color: '#ff6600', border: '1px solid rgba(255,102,0,0.4)' }}>
            🔥 RAGE
          </span>
        )}
      </div>
    </div>
  )
}
