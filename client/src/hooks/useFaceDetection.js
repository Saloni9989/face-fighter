import { useEffect, useRef, useCallback, useState } from 'react'
import * as faceapi from 'face-api.js'
import useGameStore from '../store/gameStore'

/**
 * useFaceDetection — uses face-api.js (pure JS, no WASM issues).
 *
 * Models loaded from /public/models (served locally).
 * Detects: happy, angry, surprised, sad, neutral
 * from face-api's built-in expression classifier.
 *
 * Expression → Action mapping:
 *   happy     → JUMP
 *   angry     → ATTACK
 *   surprised → DODGE
 *   sad       → SHIELD
 *   neutral   → IDLE
 */

const CONFIDENCE_THRESHOLD = 0.65
const DEBOUNCE_MS = 1000
const DETECTION_INTERVAL_MS = 80  // ~12 fps detection, smooth enough

export default function useFaceDetection() {
  const videoRef    = useRef(null)
  const canvasRef   = useRef(null)
  const streamRef   = useRef(null)
  const intervalRef = useRef(null)
  const mountedRef  = useRef(true)

  const [isReady, setIsReady]   = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError]       = useState(null)
  const [expressions, setExpressions] = useState({
    happy: 0, angry: 0, surprised: 0, sad: 0, neutral: 1,
  })
  const [dominantExpression, setDominantExpression] = useState('neutral')

  const lastTrigger  = useRef({})
  const setExpression = useGameStore((s) => s.setExpression)

  // ── Detection loop ────────────────────────────────────────────────────────
  const runDetection = useCallback(async () => {
    const video = videoRef.current
    if (!video || video.readyState < 2 || !mountedRef.current) return

    try {
      const result = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({
          inputSize: 224,
          scoreThreshold: 0.4,
        }))
        .withFaceLandmarks()
        .withFaceExpressions()

      if (!result || !mountedRef.current) return

      // face-api returns expression scores 0–1
      const exp = result.expressions
      const mapped = {
        happy:     exp.happy     ?? 0,
        angry:     exp.angry     ?? 0,
        surprised: exp.surprised ?? 0,
        sad:       exp.sad       ?? 0,
        neutral:   exp.neutral   ?? 0,
      }

      setExpressions(mapped)

      // Dominant expression
      const entries = Object.entries(mapped)
      const [dominant, confidence] = entries.reduce(
        (best, cur) => (cur[1] > best[1] ? cur : best),
        ['neutral', 0]
      )
      setDominantExpression(dominant)

      // Trigger game action (debounced + threshold)
      if (confidence >= CONFIDENCE_THRESHOLD) {
        const now  = Date.now()
        const last = lastTrigger.current[dominant] || 0
        if (now - last > DEBOUNCE_MS) {
          lastTrigger.current[dominant] = now
          setExpression(dominant, confidence)
        }
      }

      // Draw mirrored overlay on canvas
      const canvas = canvasRef.current
      if (canvas && video.videoWidth > 0) {
        canvas.width  = video.videoWidth
        canvas.height = video.videoHeight
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        // Mirror context
        ctx.save()
        ctx.scale(-1, 1)
        ctx.translate(-canvas.width, 0)

        // Draw landmark dots
        const landmarks = result.landmarks.positions
        ctx.fillStyle = 'rgba(0, 243, 255, 0.6)'
        landmarks.forEach((pt) => {
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, 1.5, 0, Math.PI * 2)
          ctx.fill()
        })

        ctx.restore()
      }
    } catch (err) {
      // Silent — detection errors are transient (blink, turn away, etc.)
    }
  }, [setExpression])

  // ── Start camera ──────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    if (isLoading) return
    setError(null)
    setIsLoading(true)
    mountedRef.current = true

    try {
      // 1. Load models from /public/models
      const MODEL_URL = '/models'
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ])

      // 2. Request webcam
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream

      const video = videoRef.current
      if (!video || !mountedRef.current) {
        stream.getTracks().forEach((t) => t.stop())
        return
      }

      video.srcObject = stream
      await video.play()

      // 3. Start detection interval
      intervalRef.current = setInterval(runDetection, DETECTION_INTERVAL_MS)

      if (mountedRef.current) setIsReady(true)
    } catch (err) {
      console.error('Face detection error:', err)
      if (err.name === 'NotAllowedError') {
        setError('Camera permission denied. Please allow camera access.')
      } else if (err.name === 'NotFoundError') {
        setError('No camera found on this device.')
      } else {
        setError(`Camera error: ${err.message}`)
      }
    } finally {
      if (mountedRef.current) setIsLoading(false)
    }
  }, [isLoading, runDetection])

  // ── Stop camera ───────────────────────────────────────────────────────────
  const stopCamera = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setIsReady(false)
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      stopCamera()
    }
  }, [stopCamera])

  return {
    videoRef,
    canvasRef,
    isReady,
    isLoading,
    error,
    expressions,
    dominantExpression,
    startCamera,
    stopCamera,
  }
}
