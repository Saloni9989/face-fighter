import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import useGameStore from '../store/gameStore'
import useFaceDetection from '../hooks/useFaceDetection'
import { createGame } from '../game/FighterGame'
import PlayerHUD from '../components/hud/PlayerHUD'
import EnemyHUD from '../components/hud/EnemyHUD'
import ExpressionPanel from '../components/face/ExpressionPanel'
import NeonButton from '../components/ui/NeonButton'
import CountdownOverlay from '../components/ui/CountdownOverlay'

/**
 * GamePage — Main arena screen.
 * Renders the Phaser game canvas + React HUD overlaid on top.
 * The webcam preview is shown as a small PIP in the bottom-left.
 */
export default function GamePage() {
  const navigate = useNavigate()
  const phaserContainerRef = useRef(null)
  const gameRef = useRef(null)

  const gamePhase = useGameStore((s) => s.gamePhase)
  const isMuted = useGameStore((s) => s.isMuted)
  const player = useGameStore((s) => s.player)
  const round = useGameStore((s) => s.round)
  const toggleMute = useGameStore((s) => s.toggleMute)
  const setGamePhase = useGameStore((s) => s.setGamePhase)
  const resetGame = useGameStore((s) => s.resetGame)

  const [showGameOver, setShowGameOver] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [shakeClass, setShakeClass] = useState('')
  const [showCountdown, setShowCountdown] = useState(true)
  const [gameStarted, setGameStarted] = useState(false)
  const [lastAction, setLastAction] = useState(null) // { text, color }

  // Face detection (mini PIP)
  const {
    videoRef, canvasRef, isReady, error,
    expressions, dominantExpression, startCamera, stopCamera,
  } = useFaceDetection()

  // ── Init Phaser ──────────────────────────────────────────────
  useEffect(() => {
    if (!phaserContainerRef.current) return

    const game = createGame('phaser-game')
    gameRef.current = game

    return () => {
      game.destroy(true)
      gameRef.current = null
    }
  }, [])

  // ── Start face detection ─────────────────────────────────────
  useEffect(() => {
    startCamera()
    return () => stopCamera()
  }, [])

  // ── Watch for game over ──────────────────────────────────────
  useEffect(() => {
    if (gamePhase === 'gameover') {
      setShowGameOver(true)
    }
  }, [gamePhase])

  // ── Show action feedback when expression changes ──────────────
  useEffect(() => {
    const unsub = useGameStore.subscribe(
      (s) => s.currentExpression,
      (expr) => {
        const map = {
          happy:     { text: '😊 JUMP!',   color: '#00ff88' },
          angry:     { text: '😠 ATTACK!', color: '#ff4444' },
          surprised: { text: '😮 DODGE!',  color: '#00f3ff' },
          sad:       { text: '😢 SHIELD!', color: '#bf00ff' },
        }
        if (map[expr]) {
          setLastAction(map[expr])
          setTimeout(() => setLastAction(null), 900)
        }
      }
    )
    return unsub
  }, [])

  // ── Screen shake reaction ────────────────────────────────────
  useEffect(() => {
    const unsub = useGameStore.subscribe(
      (s) => s.player.hp,
      (hp, prev) => {
        if (hp < prev) {
          setShakeClass('screen-shake')
          setTimeout(() => setShakeClass(''), 500)
        }
      }
    )
    return unsub
  }, [])

  // Pause game
  const handlePause = () => {
    const game = gameRef.current
    if (!game) return
    const scene = game.scene.getScene('FighterScene')
    if (isPaused) {
      scene?.resume()
      setIsPaused(false)
      setGamePhase('playing')
    } else {
      scene?.pause()
      setIsPaused(true)
      setGamePhase('paused')
    }
  }

  // Navigate to analytics after game over
  const handleViewAnalytics = () => {
    navigate('/analytics')
  }

  // Restart
  const handleRestart = () => {
    const game = gameRef.current
    if (game) {
      game.destroy(true)
      gameRef.current = null
    }
    resetGame()
    setShowGameOver(false)
    navigate('/calibrate')
  }

  return (
    <div className={`relative w-full h-screen flex flex-col overflow-hidden ${shakeClass}`}>
      {/* ── HUD TOP ───────────────────────────────────────────── */}
      <div
        className="relative z-20 flex items-start justify-between px-4 py-3 gap-4"
        style={{
          background: 'linear-gradient(180deg, rgba(18,4,45,0.97) 0%, rgba(18,4,45,0.6) 100%)',
          borderBottom: '1px solid rgba(180,80,255,0.3)',
        }}
      >
        <PlayerHUD />

        {/* Center score / round */}
        <div className="flex flex-col items-center gap-1 min-w-[120px]">
          <div
            className="font-game font-bold text-center"
            style={{
              fontSize: 'clamp(1.2rem, 3vw, 2rem)',
              background: 'linear-gradient(135deg, #00f3ff, #bf00ff)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {player.score.toString().padStart(6, '0')}
          </div>
          <div className="flex items-center gap-2">
            <span
              className="font-hud text-xs tracking-wider px-2 py-0.5 rounded"
              style={{ background: 'rgba(0,243,255,0.1)', color: '#00f3ff', border: '1px solid rgba(0,243,255,0.2)' }}
            >
              ROUND {round}
            </span>
            {player.combo >= 3 && (
              <span
                className="font-game text-xs px-2 py-0.5 rounded combo-flash"
                style={{ background: 'rgba(255,0,160,0.2)', color: '#ff00a0', border: '1px solid rgba(255,0,160,0.4)' }}
              >
                x{Math.min(2, Math.floor(player.combo / 3) + 1)} COMBO
              </span>
            )}
          </div>
        </div>

        <EnemyHUD />
      </div>

      {/* ── PHASER GAME CANVAS ────────────────────────────────── */}
      <div
        id="phaser-game"
        ref={phaserContainerRef}
        className="flex-1 relative z-10"
        style={{ minHeight: 0 }}
      >
        {/* Countdown before game starts */}
        {showCountdown && (
          <CountdownOverlay onDone={() => {
            setShowCountdown(false)
            setGameStarted(true)
          }} />
        )}

        {/* Action flash feedback (centre screen) */}
        {lastAction && (
          <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
          >
            <div
              className="font-game font-black text-4xl combo-flash"
              style={{
                color: lastAction.color,
                textShadow: `0 0 20px ${lastAction.color}, 0 0 40px ${lastAction.color}88`,
              }}
            >
              {lastAction.text}
            </div>
          </div>
        )}
      </div>

      {/* ── BOTTOM HUD ────────────────────────────────────────── */}
      <div
        className="relative z-20 flex items-end justify-between px-4 py-3 gap-4"
        style={{
          background: 'linear-gradient(0deg, rgba(18,4,45,0.97) 0%, rgba(18,4,45,0.6) 100%)',
          borderTop: '1px solid rgba(180,80,255,0.3)',
        }}
      >
        {/* Expression panel PIP */}
        <div className="flex items-end gap-3">
          {/* Mini webcam */}
          <div
            className="relative rounded-lg overflow-hidden"
            style={{
              width: 120,
              height: 90,
              border: '1px solid rgba(0,243,255,0.3)',
              boxShadow: '0 0 10px rgba(0,243,255,0.2)',
            }}
          >
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="absolute inset-0 w-full h-full object-cover"
              style={{ transform: 'scaleX(-1)', opacity: isReady ? 1 : 0.3 }}
            />
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ pointerEvents: 'none' }} />
            {!isReady && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-game text-[8px]" style={{ color: '#00f3ff88' }}>CAM...</span>
              </div>
            )}
          </div>

          {/* Expression bars (compact) */}
          <ExpressionPanel
            expressions={expressions}
            dominantExpression={dominantExpression}
            compact
          />
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2">
          {/* Keyboard hint */}
          <div className="hidden md:flex flex-col gap-1 text-right mr-2">
            <p className="font-hud text-[9px] tracking-wider" style={{ color: 'rgba(224,224,255,0.3)' }}>
              KEYBOARD: W=JUMP  A=ATTACK  D=DODGE  S=SHIELD
            </p>
            <p className="font-hud text-[9px] tracking-wider" style={{ color: 'rgba(224,224,255,0.2)' }}>
              Or use facial expressions!
            </p>
          </div>

          <button
            onClick={toggleMute}
            className="font-game text-xs px-3 py-2 rounded border transition-colors duration-200 cursor-pointer"
            style={{
              borderColor: 'rgba(0,243,255,0.3)',
              color: '#00f3ff88',
              background: 'rgba(0,243,255,0.05)',
            }}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>

          <button
            onClick={handlePause}
            className="font-game text-xs px-3 py-2 rounded border transition-colors duration-200 cursor-pointer"
            style={{
              borderColor: 'rgba(0,243,255,0.3)',
              color: '#00f3ff88',
              background: 'rgba(0,243,255,0.05)',
            }}
          >
            {isPaused ? '▶' : '⏸'}
          </button>
        </div>
      </div>

      {/* ── PAUSE OVERLAY ─────────────────────────────────────── */}
      {isPaused && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center"
          style={{ background: 'rgba(5,5,16,0.85)' }}>
          <h2 className="font-game text-3xl mb-6" style={{ color: '#00f3ff', textShadow: '0 0 20px #00f3ff' }}>
            PAUSED
          </h2>
          <div className="flex flex-col gap-3">
            <NeonButton variant="blue" onClick={handlePause}>▶ RESUME</NeonButton>
            <NeonButton variant="purple" onClick={handleRestart}>↺ RESTART</NeonButton>
            <NeonButton variant="pink" onClick={() => navigate('/')}>⌂ MAIN MENU</NeonButton>
          </div>
        </div>
      )}

      {/* ── GAME OVER OVERLAY ─────────────────────────────────── */}
      {showGameOver && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center"
          style={{ background: 'rgba(5,5,16,0.9)' }}>
          <div className="glass-card rounded-2xl p-8 flex flex-col items-center gap-5 max-w-sm w-full mx-4"
            style={{ borderColor: player.hp <= 0 ? 'rgba(255,68,68,0.4)' : 'rgba(0,255,136,0.4)' }}>

            <h2 className="font-game text-3xl font-black"
              style={{
                color: player.hp <= 0 ? '#ff4444' : '#00ff88',
                textShadow: `0 0 20px ${player.hp <= 0 ? '#ff4444' : '#00ff88'}`,
              }}>
              {player.hp <= 0 ? 'DEFEATED' : 'VICTORY'}
            </h2>

            <div className="grid grid-cols-2 gap-3 w-full text-center">
              {[
                { label: 'SCORE', value: player.score.toString().padStart(6, '0'), color: '#00f3ff' },
                { label: 'ROUND', value: round, color: '#bf00ff' },
                { label: 'MAX COMBO', value: `×${player.maxCombo}`, color: '#ff00a0' },
              ].map((item) => (
                <div key={item.label} className="glass rounded-lg p-2">
                  <p className="font-game text-xs" style={{ color: item.color }}>{item.value}</p>
                  <p className="font-hud text-[10px] tracking-wider" style={{ color: 'rgba(224,224,255,0.4)' }}>{item.label}</p>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 w-full">
              <NeonButton variant="blue" className="w-full" onClick={handleViewAnalytics}>
                📊 View Analytics
              </NeonButton>
              <NeonButton variant="green" className="w-full" onClick={handleRestart}>
                ↺ Play Again
              </NeonButton>
              <NeonButton variant="purple" className="w-full" onClick={() => navigate('/leaderboard')}>
                🏆 Leaderboard
              </NeonButton>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
