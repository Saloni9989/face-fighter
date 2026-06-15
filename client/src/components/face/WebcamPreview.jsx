import React from 'react'

/**
 * Webcam preview component used on the calibration screen.
 * Shows the mirrored video feed with the canvas overlay for
 * landmark drawing.
 */
export default function WebcamPreview({ videoRef, canvasRef, isReady, mirrored = true }) {
  return (
    <div
      className="relative rounded-xl overflow-hidden"
      style={{
        width: '100%',
        maxWidth: 480,
        aspectRatio: '4/3',
        background: '#0a0a1f',
        border: '1px solid rgba(0,243,255,0.3)',
        boxShadow: '0 0 20px rgba(0,243,255,0.2), inset 0 0 20px rgba(0,0,0,0.5)',
      }}
    >
      {/* Video element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          transform: mirrored ? 'scaleX(-1)' : 'none',
          opacity: isReady ? 1 : 0,
          transition: 'opacity 0.5s ease',
        }}
      />

      {/* Canvas overlay (shows after drawing with mirroring applied in the hook) */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ pointerEvents: 'none' }}
      />

      {/* Loading state */}
      {!isReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
          <div className="flex gap-1">
            {[0, 1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="w-1 rounded-full"
                style={{
                  height: 24,
                  background: '#00f3ff',
                  opacity: 0.4,
                  animation: `loadingPulse 1s ease-in-out ${i * 0.15}s infinite`,
                }}
              />
            ))}
          </div>
          <p className="font-hud text-xs tracking-wider" style={{ color: 'rgba(0,243,255,0.6)' }}>
            INITIALIZING CAMERA...
          </p>
        </div>
      )}
      {/* Corner frame decorations */}
      {['top-0 left-0', 'top-0 right-0', 'bottom-0 left-0', 'bottom-0 right-0'].map((pos, i) => (
        <div
          key={i}
          className={`absolute ${pos} w-5 h-5 pointer-events-none`}
          style={{
            borderTop: i < 2 ? '2px solid #00f3ff' : 'none',
            borderBottom: i >= 2 ? '2px solid #00f3ff' : 'none',
            borderLeft: i % 2 === 0 ? '2px solid #00f3ff' : 'none',
            borderRight: i % 2 === 1 ? '2px solid #00f3ff' : 'none',
            boxShadow: '0 0 6px #00f3ff',
          }}
        />
      ))}

      {/* Ready indicator */}
      {isReady && (
        <div
          className="absolute top-2 right-2 flex items-center gap-1.5 px-2 py-1 rounded"
          style={{ background: 'rgba(0,255,136,0.15)', border: '1px solid rgba(0,255,136,0.3)' }}
        >
          <div
            className="w-1.5 h-1.5 rounded-full"
            style={{
              background: '#00ff88',
              boxShadow: '0 0 4px #00ff88',
              animation: 'pulse 2s ease-in-out infinite',
            }}
          />
          <span className="font-game text-[9px] tracking-wider" style={{ color: '#00ff88' }}>
            LIVE
          </span>
        </div>
      )}
    </div>
  )
}
