/**
 * AudioManager — Procedurally generates all game sounds using the
 * Web Audio API. No external audio files required.
 */
export class AudioManager {
  constructor() {
    this.ctx = null
    this.bgmNode = null
    this.bgmGain = null
    this.masterGain = null
    this.isMuted = false
    this._init()
  }

  _init() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0.7
      this.masterGain.connect(this.ctx.destination)
    } catch (e) {
      console.warn('Web Audio not supported:', e)
    }
  }

  _resume() {
    if (this.ctx?.state === 'suspended') this.ctx.resume()
  }

  setMuted(muted) {
    this.isMuted = muted
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.7, this.ctx.currentTime, 0.1)
    }
  }

  play(sound) {
    if (!this.ctx || this.isMuted) return
    this._resume()
    switch (sound) {
      case 'jump':    return this._playJump()
      case 'punch':   return this._playPunch()
      case 'hit':     return this._playHit()
      case 'shield':  return this._playShield()
      case 'dodge':   return this._playDodge()
      case 'combo':   return this._playCombo()
      case 'rage':    return this._playRage()
      case 'block':   return this._playBlock()
      case 'victory': return this._playVictory()
      case 'defeat':  return this._playDefeat()
      case 'bossWarning': return this._playBossWarning()
      default: break
    }
  }

  // ── Sound synthesisers ───────────────────────────────────────
  _playJump() {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.type = 'sine'
    const now = this.ctx.currentTime
    osc.frequency.setValueAtTime(200, now)
    osc.frequency.exponentialRampToValueAtTime(600, now + 0.15)
    gain.gain.setValueAtTime(0.3, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
    osc.start(now)
    osc.stop(now + 0.3)
  }

  _playPunch() {
    const noise = this._createNoise(0.12)
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = 400
    filter.Q.value = 0.8
    noise.connect(filter)
    filter.connect(this.masterGain)
    noise.start()
    noise.stop(this.ctx.currentTime + 0.12)

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.type = 'sawtooth'
    const now = this.ctx.currentTime
    osc.frequency.setValueAtTime(120, now)
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.1)
    gain.gain.setValueAtTime(0.4, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1)
    osc.start(now)
    osc.stop(now + 0.1)
  }

  _playHit() {
    const noise = this._createNoise(0.2)
    const filter = this.ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 800
    const gain = this.ctx.createGain()
    noise.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)
    const now = this.ctx.currentTime
    gain.gain.setValueAtTime(0.5, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
    noise.start()
    noise.stop(now + 0.2)
  }

  _playShield() {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.type = 'sine'
    const now = this.ctx.currentTime
    osc.frequency.setValueAtTime(400, now)
    osc.frequency.linearRampToValueAtTime(800, now + 0.1)
    osc.frequency.linearRampToValueAtTime(600, now + 0.4)
    gain.gain.setValueAtTime(0.25, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5)
    osc.start(now)
    osc.stop(now + 0.5)
  }

  _playDodge() {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.type = 'triangle'
    const now = this.ctx.currentTime
    osc.frequency.setValueAtTime(600, now)
    osc.frequency.exponentialRampToValueAtTime(1200, now + 0.08)
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.2)
    gain.gain.setValueAtTime(0.2, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25)
    osc.start(now)
    osc.stop(now + 0.25)
  }

  _playCombo() {
    const notes = [440, 554, 660, 880]
    notes.forEach((freq, i) => {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.type = 'square'
      const t = this.ctx.currentTime + i * 0.08
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(0.15, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12)
      osc.start(t)
      osc.stop(t + 0.12)
    })
  }

  _playRage() {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    const dist = this.ctx.createWaveShaper()
    dist.curve = this._makeDistortionCurve(200)
    osc.connect(dist)
    dist.connect(gain)
    gain.connect(this.masterGain)
    osc.type = 'sawtooth'
    const now = this.ctx.currentTime
    osc.frequency.setValueAtTime(100, now)
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.3)
    gain.gain.setValueAtTime(0.4, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5)
    osc.start(now)
    osc.stop(now + 0.5)
  }

  _playBlock() {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.connect(gain)
    gain.connect(this.masterGain)
    osc.type = 'square'
    const now = this.ctx.currentTime
    osc.frequency.setValueAtTime(300, now)
    osc.frequency.setValueAtTime(150, now + 0.05)
    gain.gain.setValueAtTime(0.3, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
    osc.start(now)
    osc.stop(now + 0.2)
  }

  _playVictory() {
    const melody = [523, 659, 784, 1047]
    melody.forEach((freq, i) => {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.type = 'sine'
      const t = this.ctx.currentTime + i * 0.15
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(0.2, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25)
      osc.start(t)
      osc.stop(t + 0.25)
    })
  }

  _playDefeat() {
    const melody = [392, 349, 294, 220]
    melody.forEach((freq, i) => {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.type = 'sine'
      const t = this.ctx.currentTime + i * 0.2
      osc.frequency.setValueAtTime(freq, t)
      gain.gain.setValueAtTime(0.2, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35)
      osc.start(t)
      osc.stop(t + 0.35)
    })
  }

  _playBossWarning() {
    for (let i = 0; i < 3; i++) {
      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      osc.connect(gain)
      gain.connect(this.masterGain)
      osc.type = 'sawtooth'
      const t = this.ctx.currentTime + i * 0.25
      osc.frequency.setValueAtTime(80, t)
      osc.frequency.linearRampToValueAtTime(160, t + 0.2)
      gain.gain.setValueAtTime(0.35, t)
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22)
      osc.start(t)
      osc.stop(t + 0.22)
    }
  }

  // ── Background music (generative) ────────────────────────────
  playBGM() {
    if (!this.ctx) return
    this._resume()
    this._scheduleBGM()
  }

  _scheduleBGM() {
    if (this.isMuted) return
    const baseNotes = [55, 65, 82, 110, 73, 87, 98, 130]
    let beatCount = 0

    const playBeat = () => {
      if (this.isMuted) return
      const freq = baseNotes[beatCount % baseNotes.length]

      const osc = this.ctx.createOscillator()
      const gain = this.ctx.createGain()
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 600

      osc.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain)

      osc.type = 'square'
      const now = this.ctx.currentTime
      osc.frequency.setValueAtTime(freq, now)
      gain.gain.setValueAtTime(0.06, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25)
      osc.start(now)
      osc.stop(now + 0.25)
      beatCount++
    }

    // Hi-hat simulation
    const playHihat = () => {
      if (this.isMuted) return
      const noise = this._createNoise(0.04)
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'highpass'
      filter.frequency.value = 8000
      const gain = this.ctx.createGain()
      noise.connect(filter)
      filter.connect(gain)
      gain.connect(this.masterGain)
      const now = this.ctx.currentTime
      gain.gain.setValueAtTime(0.04, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04)
      noise.start()
      noise.stop(now + 0.04)
    }

    this.bgmInterval = setInterval(() => {
      if (!this.isMuted) {
        playBeat()
        if (beatCount % 2 === 0) playHihat()
      }
    }, 250)
  }

  stopBGM() {
    if (this.bgmInterval) {
      clearInterval(this.bgmInterval)
      this.bgmInterval = null
    }
  }

  // ── Utilities ─────────────────────────────────────────────────
  _createNoise(duration) {
    const bufferSize = this.ctx.sampleRate * duration
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const output = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1
    }
    const source = this.ctx.createBufferSource()
    source.buffer = buffer
    return source
  }

  _makeDistortionCurve(amount) {
    const samples = 256
    const curve = new Float32Array(samples)
    const deg = Math.PI / 180
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x))
    }
    return curve
  }

  destroy() {
    this.stopBGM()
    if (this.ctx) {
      this.ctx.close()
      this.ctx = null
    }
  }
}
