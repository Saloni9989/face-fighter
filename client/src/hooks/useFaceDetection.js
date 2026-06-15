import { useEffect, useRef, useCallback, useState } from 'react'
import * as faceapi from 'face-api.js'
import useGameStore from '../store/gameStore'

/**
 * useFaceDetection — face-api.js with EMA smoothing & adaptive thresholds.
 *
 * Problems fixed:
 * ─ Mismatches: expressions are smoothed over 4 frames (EMA) so a single
 *   noisy frame can't flip the dominant expression.
 * ─ Neutral domination: neutral score is penalised when any other expression
 *   is moderately detected (≥ 0.15).
 * ─ Debounce is per-expression, so switching expressions quickly still works.
 * ─ Detection runs at 100ms intervals (10fps) — reliable without lag.
 */

const SMOOTHING = 0.35          // EMA factor (lower = smoother, higher = faster)
const THRESHOLD = 0.52          // Confidence needed to trigger an action
const DEBOUNCE_MS = 1100        // Min ms between same-expression triggers
const DETECT_INTERVAL = 100     // Detection loop interval in ms
const MODEL_PATH = '/models'

export default function useFaceDetection() {
  const videoRef    = useRef(null)
  const canvasRef   = useRef(null)
  const streamRef   = useRef(null)
  const intervalRef = useRef(null)
  const mountedRef  = useRef(true)
  const smoothRef   = useRef({ happy: 0, angry: 0, surprised: 0, sad: 0, neutral: 1 })
  const lastTrigger = useRef({})

  const [isReady,   setIsReady]   = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error,     setError]     = useState(null)
  const [expressions, setExpressions] = useState(smoothRef.current)
  const [dominantExpression, setDominantExpression] = useState('neutral')

  const setExpression = useGameStore((s) => s.setExpression)

  // ── Detection loop ────────────────────────────────────────────────────────
  const detect = useCallback(async () => {
    const video = videoRef.current
    if (!video || video.readyState < 2 || !mountedRef.current) return

    try {
      const result = await faceapi
        .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({
          inputSize: 224,
          scoreThreshold: 0.35,
        }))
        .withFaceLandmarks()
        .withFaceExpressions()

      if (!result || !mountedRef.current) return

      const raw = result.expressions

      // ── EMA Smoothing ──────────────────────────────────────────
      const prev = smoothRef.current
      const keys = ['happy', 'angry', 'surprised', 'sad', 'neutral']
      const smoothed = {}
      keys.forEach(k => {
        smoothed[k] = prev[k] * (1 - SMOOTHING) + (raw[k] ?? 0) * SMOOTHING
      })

      // ── Neutral suppression ────────────────────────────────────
      // If any non-neutral expression is present, reduce neutral
      const maxOther = Math.max(smoothed.happy, smoothed.angry, smoothed.surprised, smoothed.sad)
      if (maxOther > 0.15) {
        smoothed.neutral = smoothed.neutral * (1 - maxOther * 0.7)
      }

      smoothRef.current = smoothed

      // ── Dominant expression ────────────────────────────────────
      const [dominant, confidence] = keys
        .map(k => [k, smoothed[k]])
        .reduce((best, cur) => cur[1] > best[1] ? cur : best, ['neutral', 0])

      if (mountedRef.current) {
        setExpressions({ ...smoothed })
        setDominantExpression(dominant)
      }

      // ── Trigger game action ────────────────────────────────────
      if (dominant !== 'neutral' && confidence >= THRESHOLD) {
        const now  = Date.now()
        const last = lastTrigger.current[dominant] || 0
        if (now - last > DEBOUNCE_MS) {
          lastTrigger.current[dominant] = now
          setExpression(dominant, confidence)
        }
      }

      // ── Overlay landmarks on canvas ────────────────────────────
      const canvas = canvasRef.current
      if (canvas && video.videoWidth > 0) {
        canvas.width  = video.videoWidth
        canvas.height = video.videoHeight
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.save()
        ctx.scale(-1, 1)
        ctx.translate(-canvas.width, 0)

        // Draw landmark dots (subtle)
        ctx.fillStyle = 'rgba(0,220,255,0.45)'
        result.landmarks.positions.forEach(pt => {
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, 1.2, 0, Math.PI * 2)
          ctx.fill()
        })

        // Draw face box
        const box = result.detection.box
        ctx.strokeStyle = `rgba(0,220,255,0.4)`
        ctx.lineWidth = 1.5
        ctx.strokeRect(box.x, box.y, box.width, box.height)

        ctx.restore()
      }
    } catch (_) {
      // Transient errors (blink, fast movement) — silently ignore
    }
  }, [setExpression])

  // ── Start camera ──────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    if (isLoading) return
    setError(null)
    setIsLoading(true)
    mountedRef.current = true

    try {
      // Load face-api models
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_PATH),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_PATH),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_PATH),
      ])

      // Get camera
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
        audio: false,
      })
      streamRef.current = stream

      const video = videoRef.current
      if (!video || !mountedRef.current) {
        stream.getTracks().forEach(t => t.stop())
        return
      }

      video.srcObject = stream
      await video.play()

      // Start detection loop
      intervalRef.current = setInterval(detect, DETECT_INTERVAL)

      if (mountedRef.current) setIsReady(true)
    } catch (err) {
      console.error('Camera/model error:', err)
      if (err.name === 'NotAllowedError') {
        setError('Camera permission denied. Click the camera icon in your browser address bar to allow it.')
      } else if (err.name === 'NotFoundError') {
        setError('No camera found on this device.')
      } else {
        setError(`Failed to start camera: ${err.message}`)
      }
    } finally {
      if (mountedRef.current) setIsLoading(false)
    }
  }, [isLoading, detect])

  // ── Stop camera ───────────────────────────────────────────────────────────
  const stopCamera = useCallback(() => {
    clearInterval(intervalRef.current)
    intervalRef.current = null
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null
    setIsReady(false)
  }, [])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      stopCamera()
    }
  }, [stopCamera])

  return { videoRef, canvasRef, isReady, isLoading, error, expressions, dominantExpression, startCamera, stopCamera }
}
