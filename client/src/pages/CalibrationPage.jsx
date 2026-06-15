import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useFaceDetection from '../hooks/useFaceDetection'
import WebcamPreview from '../components/face/WebcamPreview'
import ExpressionPanel from '../components/face/ExpressionPanel'
import NeonButton from '../components/ui/NeonButton'
import useGameStore from '../store/gameStore'

const CALIBRATION_STEPS = [
  { expression: 'happy',     emoji: '😊', label: 'Smile',    instruction: 'Give a big smile!',         threshold: 0.6 },
  { expression: 'angry',     emoji: '😠', label: 'Angry',    instruction: 'Make your angriest face!',   threshold: 0.5 },
  { expression: 'surprised', emoji: '😮', label: 'Surprised',instruction: 'Open your mouth wide!',      threshold: 0.5 },
  { expression: 'sad',       emoji: '😢', label: 'Sad',      instruction: 'Make a sad expression!',     threshold: 0.5 },
]

export default function CalibrationPage() {
  const navigate = useNavigate()
  const resetGame = useGameStore((s) => s.resetGame)
  const {
    videoRef, canvasRef, isReady, error,
    expressions, dominantExpression, startCamera, stopCamera,
  } = useFaceDetection()
  const [step, setStep] = useState(0)
  const [passed, setPassed] = useState([])
  const [holdProgress, setHoldProgress] = useState(0)
  const [holdInterval, setHoldInterval] = useState(null)
  const [allPassed, setAllPassed] = useState(false)

  // Start camera on mount
  useEffect(() => {
    startCamera()
    return () => stopCamera()
  }, [])

  // Check if current step expression is active
  useEffect(() => {
    if (step >= CALIBRATION_STEPS.length) return
    const current = CALIBRATION_STEPS[step]
    const conf = expressions[current.expression] ?? 0

    if (conf >= current.threshold) {
      // Start hold progress
      if (!holdInterval) {
        let progress = 0
        const interval = setInterval(() => {
          progress += 5
          setHoldProgress(progress)
          if (progress >= 100) {
            clearInterval(interval)
            setHoldInterval(null)
            setHoldProgress(0)
            setPassed((prev) => {
              const next = [...prev, current.expression]
              if (next.length >= CALIBRATION_STEPS.length) {
                setAllPassed(true)
              }
              return next
            })
            setStep((s) => s + 1)
          }
        }, 50)
        setHoldInterval(interval)
      }
    } else {
      // Reset hold
      if (holdInterval) {
        clearInterval(holdInterval)
        setHoldInterval(null)
      }
      setHoldProgress(0)
    }
  }, [expressions, step])

  // Cleanup hold interval
  useEffect(() => {
    return () => {
      if (holdInterval) clearInterval(holdInterval)
    }
  }, [holdInterval])

  const currentStep = CALIBRATION_STEPS[step]

  const handleStartGame = () => {
    resetGame()
    navigate('/game')
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <p className="font-hud text-xs tracking-[0.4em] mb-2" style={{ color: '#bf00ff' }}>
          CALIBRATION
        </p>
        <h2
          className="font-game font-bold"
          style={{
            fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
            color: '#00f3ff',
            textShadow: '0 0 15px #00f3ff',
          }}
        >
          FACE SETUP
        </h2>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 w-full max-w-5xl items-start justify-center">
        {/* ── Webcam ─────────────────────────────────── */}
        <div className="flex flex-col items-center gap-4 flex-1">
          <WebcamPreview
            videoRef={videoRef}
            canvasRef={canvasRef}
            isReady={isReady}
          />

          {error && (
            <div
              className="w-full max-w-md p-3 rounded-lg text-center font-hud text-sm"
              style={{
                background: 'rgba(255,68,68,0.1)',
                border: '1px solid rgba(255,68,68,0.4)',
                color: '#ff4444',
              }}
            >
              ⚠ {error}
              <br />
              <button
                className="mt-2 underline text-xs cursor-pointer"
                onClick={startCamera}
              >
                Retry Camera
              </button>
            </div>
          )}
        </div>

        {/* ── Right Panel ────────────────────────────── */}
        <div className="flex flex-col gap-4 flex-1 max-w-sm w-full">
          {/* Expression bars */}
          <ExpressionPanel expressions={expressions} dominantExpression={dominantExpression} />

          {/* Calibration steps */}
          <div className="glass-card rounded-xl p-4 flex flex-col gap-3">
            <p className="font-game text-xs tracking-widest" style={{ color: '#00f3ff88' }}>
              CALIBRATION STEPS
            </p>

            {CALIBRATION_STEPS.map((s, i) => {
              const isDone = passed.includes(s.expression)
              const isCurrent = step === i
              return (
                <div
                  key={s.expression}
                  className="flex items-center gap-3 py-2 px-3 rounded-lg transition-all duration-300"
                  style={{
                    background: isCurrent
                      ? 'rgba(0,243,255,0.07)'
                      : isDone
                      ? 'rgba(0,255,136,0.05)'
                      : 'transparent',
                    border: isCurrent
                      ? '1px solid rgba(0,243,255,0.3)'
                      : isDone
                      ? '1px solid rgba(0,255,136,0.2)'
                      : '1px solid transparent',
                  }}
                >
                  <span className="text-xl">{s.emoji}</span>
                  <div className="flex-1">
                    <p
                      className="font-game text-xs tracking-wider"
                      style={{
                        color: isDone ? '#00ff88' : isCurrent ? '#00f3ff' : 'rgba(224,224,255,0.4)',
                      }}
                    >
                      {s.label}
                    </p>
                    {isCurrent && !allPassed && (
                      <div className="mt-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(0,243,255,0.1)' }}>
                        <div
                          className="h-full rounded-full transition-all duration-75"
                          style={{
                            width: `${holdProgress}%`,
                            background: '#00f3ff',
                            boxShadow: '0 0 6px #00f3ff',
                          }}
                        />
                      </div>
                    )}
                  </div>
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      background: isDone
                        ? 'rgba(0,255,136,0.2)'
                        : isCurrent
                        ? 'rgba(0,243,255,0.2)'
                        : 'rgba(255,255,255,0.05)',
                      color: isDone ? '#00ff88' : isCurrent ? '#00f3ff' : 'rgba(255,255,255,0.2)',
                      boxShadow: isDone ? '0 0 6px #00ff88' : 'none',
                    }}
                  >
                    {isDone ? '✓' : i + 1}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Instruction / progress */}
          {!allPassed && currentStep && (
            <div
              className="glass-card rounded-xl p-4 text-center"
              style={{ borderColor: 'rgba(0,243,255,0.25)' }}
            >
              <p className="font-game text-2xl mb-1">{currentStep.emoji}</p>
              <p
                className="font-hud text-sm font-semibold tracking-wider"
                style={{ color: '#00f3ff' }}
              >
                {currentStep.instruction}
              </p>
              <p className="font-hud text-xs mt-1" style={{ color: 'rgba(224,224,255,0.4)' }}>
                Hold expression to confirm
              </p>
            </div>
          )}

          {/* All passed — start game */}
          {allPassed && (
            <div
              className="glass-card rounded-xl p-4 text-center"
              style={{ borderColor: 'rgba(0,255,136,0.3)' }}
            >
              <p className="font-game text-2xl mb-2">🎉</p>
              <p
                className="font-game text-sm font-bold tracking-wider mb-3"
                style={{ color: '#00ff88', textShadow: '0 0 10px #00ff88' }}
              >
                CALIBRATION COMPLETE
              </p>
              <NeonButton variant="green" size="lg" className="w-full" onClick={handleStartGame}>
                ⚡ ENTER ARENA
              </NeonButton>
            </div>
          )}

          {/* Skip calibration */}
          {!allPassed && (
            <button
              className="font-hud text-xs tracking-wider text-center cursor-pointer transition-colors duration-200"
              style={{ color: 'rgba(224,224,255,0.25)' }}
              onClick={() => navigate('/game')}
              onMouseEnter={(e) => (e.target.style.color = 'rgba(224,224,255,0.6)')}
              onMouseLeave={(e) => (e.target.style.color = 'rgba(224,224,255,0.25)')}
            >
              Skip calibration →
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
