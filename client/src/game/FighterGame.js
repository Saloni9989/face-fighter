import Phaser from 'phaser'
import useGameStore from '../store/gameStore'
import { AudioManager } from './AudioManager'

/**
 * FighterGame — Complete overhaul
 * ─ Bright, vivid arena with animated neon background
 * ─ Floating damage numbers
 * ─ Power-up pickups (health orb, speed boost, double damage)
 * ─ Enemy walk animation toward player
 * ─ Punch lunge animation
 * ─ Screen flash on hit
 * ─ Star/lightning particles
 * ─ Floating health bars above characters
 * ─ Dynamic round intro banners
 */

export class FighterScene extends Phaser.Scene {
  constructor() {
    super({ key: 'FighterScene' })
    this.actionCooldown = false
    this.enemyAttackTimer = 0
    this.enemyAttackInterval = 2800
    this.shieldTimer = null
    this.rageTimer = null
    this.isSlowMotion = false
    this.groundY = 0
    this.audio = null
    this._lastExpression = 'neutral'
    this._keyHeld = {}
    this.powerups = []
    this.powerupSpawnTimer = 0
    this.floatingTexts = []
    this.bgStars = []
    this.bgTick = 0
    this.enemyMoveDir = -1
    this.enemyBaseX = 0
    this.playerBaseX = 0
    this.roundBannerShown = false
  }

  // ─────────────────────────────────────────────────────────────
  // PRELOAD
  // ─────────────────────────────────────────────────────────────
  preload() {
    this._buildTextures()
  }

  _buildTextures() {
    const W = 800, H = 450

    // ── BRIGHT arena background ────────────────────────────────
    const bg = this.make.graphics({ add: false })
    // Bright sky gradient — top: deep blue, bottom: purple/magenta
    bg.fillGradientStyle(0x1a2a6c, 0x1a2a6c, 0xb21f1f, 0xb21f1f, 1)
    bg.fillRect(0, 0, W, H)
    // Bright mid glow
    bg.fillGradientStyle(0x4a00e0, 0x4a00e0, 0xff6b6b, 0xff6b6b, 0.5)
    bg.fillRect(0, H * 0.3, W, H * 0.4)
    // Vivid horizon line
    bg.lineStyle(3, 0xff9900, 0.9)
    bg.lineBetween(0, H * 0.58, W, H * 0.58)
    // Glowing neon grid floor
    for (let x = 0; x <= W; x += 35) {
      bg.lineStyle(1, 0xff00ff, 0.5)
      bg.lineBetween(x, H * 0.58, x, H)
    }
    for (let y = H * 0.58; y <= H; y += 20) {
      const a = 0.2 + 0.6 * ((y - H * 0.58) / (H * 0.42))
      bg.lineStyle(1, 0x00ffff, a)
      bg.lineBetween(0, y, W, y)
    }
    // City silhouette — bright purple tones
    bg.fillStyle(0x0d0d2e, 1)
    const buildings = [
      [0,60,80],[60,90,60],[120,50,50],[160,110,70],[210,70,50],
      [250,80,60],[290,40,50],[330,100,80],[390,60,40],[420,120,90],
      [490,55,50],[530,95,70],[580,45,40],[610,85,60],[650,65,50],
      [690,105,80],[750,70,60],
    ]
    buildings.forEach(([x, h, w]) => bg.fillRect(x, H * 0.58 - h, w, h))
    // Bright window lights
    bg.fillStyle(0xffff44, 0.9)
    buildings.forEach(([x, h, w]) => {
      for (let wy = H * 0.58 - h + 8; wy < H * 0.58 - 10; wy += 12) {
        for (let wx = x + 6; wx < x + w - 6; wx += 9) {
          if (Math.random() > 0.4) bg.fillRect(wx, wy, 5, 5)
        }
      }
    })
    // Neon sign glow strips on buildings
    bg.lineStyle(2, 0xff00ff, 0.8)
    bg.lineBetween(160, H * 0.58 - 110, 230, H * 0.58 - 110)
    bg.lineStyle(2, 0x00ffff, 0.8)
    bg.lineBetween(420, H * 0.58 - 120, 510, H * 0.58 - 120)
    bg.lineStyle(2, 0xff6600, 0.8)
    bg.lineBetween(330, H * 0.58 - 100, 410, H * 0.58 - 100)
    bg.generateTexture('bg', W, H)
    bg.destroy()

    // ── Ground — bright neon floor ────────────────────────────
    const gnd = this.make.graphics({ add: false })
    gnd.fillGradientStyle(0x1a0050, 0x1a0050, 0x4a0080, 0x4a0080, 1)
    gnd.fillRect(0, 0, W, 28)
    // Bright top glow strip
    gnd.fillStyle(0xff00ff, 0.5)
    gnd.fillRect(0, 0, W, 4)
    gnd.lineStyle(3, 0xff00ff, 1)
    gnd.lineBetween(0, 0, W, 0)
    // Grid lines on ground
    gnd.lineStyle(1, 0xff00ff, 0.3)
    for (let x = 0; x < W; x += 40) gnd.lineBetween(x, 0, x, 28)
    gnd.generateTexture('ground', W, 28)
    gnd.destroy()

    // ── Platform — bright glowing pad ────────────────────────
    const plt = this.make.graphics({ add: false })
    plt.fillGradientStyle(0x6600cc, 0x6600cc, 0x440088, 0x440088, 1)
    plt.fillRect(0, 0, 160, 16)
    plt.lineStyle(3, 0xcc44ff, 1)
    plt.strokeRect(0, 0, 160, 16)
    plt.fillStyle(0xff88ff, 0.6)
    plt.fillRect(0, 0, 160, 4)
    plt.generateTexture('platform', 160, 16)
    plt.destroy()

    // ── Player (bright cyan knight) ───────────────────────────
    const p = this.make.graphics({ add: false })
    // Shadow
    p.fillStyle(0x000000, 0.2)
    p.fillEllipse(32, 82, 48, 10)
    // Legs
    p.fillStyle(0x006688, 1)
    p.fillRect(14, 60, 14, 22)
    p.fillRect(30, 60, 14, 22)
    // Boot details
    p.fillStyle(0x00aacc, 1)
    p.fillRect(12, 76, 18, 6)
    p.fillRect(28, 76, 18, 6)
    // Body
    p.fillStyle(0x0099bb, 1)
    p.fillRect(10, 22, 40, 40)
    // Chest plate
    p.fillStyle(0x00ddff, 1)
    p.fillRect(15, 27, 30, 22)
    // Glowing core
    p.fillStyle(0xffffff, 0.9)
    p.fillCircle(30, 36, 6)
    p.fillStyle(0x00f3ff, 1)
    p.fillCircle(30, 36, 4)
    // Head
    p.fillStyle(0x00aabb, 1)
    p.fillCircle(30, 13, 14)
    // Helmet visor (bright)
    p.fillStyle(0x00eeff, 1)
    p.fillRect(20, 8, 20, 9)
    p.fillStyle(0xffffff, 0.4)
    p.fillRect(20, 8, 20, 3)
    // Arms
    p.fillStyle(0x007799, 1)
    p.fillRect(0, 25, 10, 28)
    p.fillRect(50, 25, 10, 28)
    // Gauntlets
    p.fillStyle(0x00ccff, 1)
    p.fillRect(0, 46, 12, 8)
    p.fillRect(48, 46, 12, 8)
    // Outline glow
    p.lineStyle(2, 0x00f3ff, 0.7)
    p.strokeRect(10, 22, 40, 40)
    p.generateTexture('player', 60, 84)
    p.destroy()

    // ── Enemy (fiery red warrior) ─────────────────────────────
    const e = this.make.graphics({ add: false })
    e.fillStyle(0x000000, 0.2)
    e.fillEllipse(32, 82, 48, 10)
    e.fillStyle(0x882200, 1)
    e.fillRect(14, 60, 14, 22)
    e.fillRect(30, 60, 14, 22)
    e.fillStyle(0xcc3300, 1)
    e.fillRect(12, 76, 18, 6)
    e.fillRect(28, 76, 18, 6)
    e.fillStyle(0xcc2200, 1)
    e.fillRect(10, 22, 40, 40)
    e.fillStyle(0xff4400, 1)
    e.fillRect(15, 27, 30, 22)
    e.fillStyle(0xff8800, 0.9)
    e.fillCircle(30, 36, 6)
    e.fillStyle(0xffff00, 1)
    e.fillCircle(30, 36, 4)
    e.fillStyle(0xbb1100, 1)
    e.fillCircle(30, 13, 14)
    // Evil glowing eyes
    e.fillStyle(0xff6600, 1)
    e.fillCircle(23, 10, 5)
    e.fillCircle(37, 10, 5)
    e.fillStyle(0xffff00, 1)
    e.fillCircle(23, 10, 2.5)
    e.fillCircle(37, 10, 2.5)
    e.fillStyle(0xff0000, 1)
    e.fillCircle(23, 10, 1)
    e.fillCircle(37, 10, 1)
    // Horns (bright)
    e.fillStyle(0xff8800, 1)
    e.fillTriangle(22, 1, 14, -16, 30, 1)
    e.fillTriangle(38, 1, 30, -16, 46, 1)
    e.fillStyle(0xffcc00, 1)
    e.fillTriangle(24, 1, 18, -10, 30, 1)
    e.fillTriangle(36, 1, 30, -10, 42, 1)
    e.fillStyle(0x992200, 1)
    e.fillRect(0, 25, 10, 28)
    e.fillRect(50, 25, 10, 28)
    e.fillStyle(0xff4400, 1)
    e.fillRect(0, 46, 12, 8)
    e.fillRect(48, 46, 12, 8)
    e.lineStyle(2, 0xff4444, 0.7)
    e.strokeRect(10, 22, 40, 40)
    e.generateTexture('enemy', 60, 84)
    e.destroy()

    // ── Boss (giant purple titan) ─────────────────────────────
    const b = this.make.graphics({ add: false })
    b.fillStyle(0x000000, 0.25)
    b.fillEllipse(36, 100, 60, 14)
    b.fillStyle(0x550077, 1)
    b.fillRect(12, 72, 20, 28)
    b.fillRect(40, 72, 20, 28)
    b.fillStyle(0x8800cc, 1)
    b.fillRect(8, 22, 56, 52)
    b.fillStyle(0xcc00ff, 1)
    b.fillRect(16, 30, 40, 28)
    b.fillStyle(0xff44ff, 0.9)
    b.fillCircle(36, 43, 8)
    b.fillStyle(0xffffff, 1)
    b.fillCircle(36, 43, 4)
    b.fillStyle(0x7700aa, 1)
    b.fillCircle(36, 13, 19)
    b.fillStyle(0xff00ff, 1)
    b.fillCircle(25, 10, 6)
    b.fillCircle(47, 10, 6)
    b.fillStyle(0xffff00, 1)
    b.fillCircle(25, 10, 3)
    b.fillCircle(47, 10, 3)
    b.fillStyle(0xff6600, 1)
    b.fillTriangle(22, 1, 12, -20, 32, 1)
    b.fillTriangle(50, 1, 40, -20, 60, 1)
    b.fillStyle(0xffcc00, 1)
    b.fillTriangle(24, 1, 17, -13, 31, 1)
    b.fillTriangle(45, 1, 38, -13, 52, 1)
    b.fillStyle(0x660099, 1)
    b.fillRect(0, 28, 8, 32)
    b.fillRect(64, 28, 8, 32)
    b.fillStyle(0xcc00ff, 1)
    b.fillRect(0, 52, 10, 10)
    b.fillRect(62, 52, 10, 10)
    b.lineStyle(3, 0xff00ff, 0.8)
    b.strokeRect(8, 22, 56, 52)
    b.generateTexture('boss', 72, 100)
    b.destroy()

    // ── Projectile (enemy fireball) ───────────────────────────
    const proj = this.make.graphics({ add: false })
    proj.fillStyle(0xff8800, 1)
    proj.fillCircle(10, 10, 10)
    proj.fillStyle(0xff4400, 1)
    proj.fillCircle(10, 10, 7)
    proj.fillStyle(0xffff00, 0.8)
    proj.fillCircle(10, 10, 4)
    proj.fillStyle(0xffffff, 0.6)
    proj.fillCircle(10, 10, 2)
    proj.lineStyle(2, 0xff6600, 0.6)
    proj.strokeCircle(10, 10, 10)
    proj.generateTexture('projectile', 20, 20)
    proj.destroy()

    // ── Player punch (electric orb) ───────────────────────────
    const pch = this.make.graphics({ add: false })
    pch.fillStyle(0x0088ff, 1)
    pch.fillCircle(11, 11, 11)
    pch.fillStyle(0x00ccff, 1)
    pch.fillCircle(11, 11, 7)
    pch.fillStyle(0xffffff, 0.9)
    pch.fillCircle(11, 11, 3)
    pch.lineStyle(2, 0x00eeff, 0.7)
    pch.strokeCircle(11, 11, 11)
    pch.generateTexture('punch', 22, 22)
    pch.destroy()

    // ── Shield bubble ─────────────────────────────────────────
    const sh = this.make.graphics({ add: false })
    sh.lineStyle(4, 0xaa44ff, 0.95)
    sh.strokeEllipse(36, 44, 64, 88)
    sh.lineStyle(2, 0xff88ff, 0.5)
    sh.strokeEllipse(36, 44, 54, 76)
    sh.fillStyle(0x9900ff, 0.12)
    sh.fillEllipse(36, 44, 64, 88)
    sh.generateTexture('shield', 72, 88)
    sh.destroy()

    // ── Health pickup (green orb) ─────────────────────────────
    const hp = this.make.graphics({ add: false })
    hp.fillStyle(0x00ff44, 1)
    hp.fillCircle(12, 12, 12)
    hp.fillStyle(0x88ffaa, 0.8)
    hp.fillCircle(12, 12, 7)
    hp.fillStyle(0xffffff, 0.7)
    hp.fillCircle(9, 9, 3)
    hp.lineStyle(2, 0x00ff88, 0.8)
    hp.strokeCircle(12, 12, 12)
    hp.generateTexture('pickup_hp', 24, 24)
    hp.destroy()

    // ── Speed boost (yellow lightning) ────────────────────────
    const sp = this.make.graphics({ add: false })
    sp.fillStyle(0xffcc00, 1)
    sp.fillCircle(12, 12, 12)
    sp.fillStyle(0xffee88, 0.8)
    sp.fillCircle(12, 12, 7)
    sp.fillStyle(0xffffff, 0.8)
    sp.fillCircle(9, 9, 3)
    sp.lineStyle(2, 0xffaa00, 0.8)
    sp.strokeCircle(12, 12, 12)
    sp.generateTexture('pickup_speed', 24, 24)
    sp.destroy()

    // ── Double damage (red star) ──────────────────────────────
    const dd = this.make.graphics({ add: false })
    dd.fillStyle(0xff2244, 1)
    dd.fillCircle(12, 12, 12)
    dd.fillStyle(0xff6677, 0.8)
    dd.fillCircle(12, 12, 7)
    dd.fillStyle(0xffffff, 0.8)
    dd.fillCircle(9, 9, 3)
    dd.lineStyle(2, 0xff0033, 0.8)
    dd.strokeCircle(12, 12, 12)
    dd.generateTexture('pickup_dmg', 24, 24)
    dd.destroy()

    // ── Spark ─────────────────────────────────────────────────
    const sk = this.make.graphics({ add: false })
    sk.fillStyle(0xffffff, 1)
    sk.fillCircle(4, 4, 4)
    sk.generateTexture('spark', 8, 8)
    sk.destroy()

    // ── Star ──────────────────────────────────────────────────
    const star = this.make.graphics({ add: false })
    star.fillStyle(0xffffff, 0.9)
    star.fillCircle(3, 3, 3)
    star.generateTexture('star', 6, 6)
    star.destroy()
  }

  // ─────────────────────────────────────────────────────────────
  // CREATE
  // ─────────────────────────────────────────────────────────────
  create() {
    const { width, height } = this.scale
    this.groundY = height - 58

    // ── Background ────────────────────────────────────────────
    this.add.image(width / 2, height / 2, 'bg').setDepth(0)

    // Animated star field
    this.bgStars = Array.from({ length: 60 }, () =>
      this.add.image(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height * 0.55),
        'star'
      ).setDepth(1).setAlpha(Math.random() * 0.7 + 0.2)
    )

    // Animated neon scan line
    this.scanLine = this.add.graphics().setDepth(2)

    // ── Ground + platforms ────────────────────────────────────
    this.ground = this.physics.add.staticGroup()
    const gSprite = this.ground.create(width / 2, this.groundY + 14, 'ground')
    gSprite.setDisplaySize(width, 28).refreshBody()

    // Two floating platforms
    this.platforms = this.physics.add.staticGroup()
    this._makePlatform(width * 0.25, height * 0.6)
    this._makePlatform(width * 0.75, height * 0.6)

    // ── Characters ────────────────────────────────────────────
    const store = useGameStore.getState()
    const isBoss = store.enemy.isBoss

    this.player = this.physics.add.sprite(130, this.groundY - 42, 'player')
      .setBounce(0.05).setCollideWorldBounds(true).setGravityY(350).setDepth(10)
    this.playerBaseX = 130

    this.enemy = this.physics.add.sprite(width - 130, this.groundY - 42, isBoss ? 'boss' : 'enemy')
      .setBounce(0.05).setCollideWorldBounds(true).setGravityY(350).setDepth(10).setFlipX(true)
    this.enemyBaseX = width - 130

    // Glow halos
    this.playerHalo = this.add.graphics().setDepth(9)
    this.enemyHalo  = this.add.graphics().setDepth(9)

    // Shield sprite
    this.shieldSprite = this.add.image(130, this.groundY - 42, 'shield').setAlpha(0).setDepth(11)

    // ── Physics ───────────────────────────────────────────────
    this.physics.add.collider(this.player, this.ground)
    this.physics.add.collider(this.enemy,  this.ground)
    this.physics.add.collider(this.player, this.platforms)
    this.physics.add.collider(this.enemy,  this.platforms)

    // ── Projectile groups ─────────────────────────────────────
    this.enemyProjectiles  = this.physics.add.group()
    this.playerProjectiles = this.physics.add.group()
    this.pickupGroup       = this.physics.add.staticGroup()

    this.physics.add.overlap(this.player, this.enemyProjectiles,  this._onEnemyHitPlayer, null, this)
    this.physics.add.overlap(this.enemy,  this.playerProjectiles, this._onPlayerHitEnemy, null, this)
    this.physics.add.overlap(this.player, this.pickupGroup,       this._onPickup,         null, this)

    // ── Particle emitters ─────────────────────────────────────
    this.hitFX = this.add.particles(0, 0, 'spark', {
      speed: { min: 100, max: 280 },
      scale: { start: 1.8, end: 0 },
      lifespan: { min: 300, max: 500 },
      quantity: 0,
      tint: [0x00f3ff, 0xffffff, 0x88ddff],
      angle: { min: 0, max: 360 },
    }).setDepth(15)

    this.enemyFX = this.add.particles(0, 0, 'spark', {
      speed: { min: 80, max: 220 },
      scale: { start: 1.5, end: 0 },
      lifespan: { min: 250, max: 450 },
      quantity: 0,
      tint: [0xff4400, 0xffaa00, 0xff8800],
      angle: { min: 0, max: 360 },
    }).setDepth(15)

    this.pickupFX = this.add.particles(0, 0, 'star', {
      speed: { min: 60, max: 150 },
      scale: { start: 1.2, end: 0 },
      lifespan: 400,
      quantity: 0,
      tint: [0xffffff, 0x00ff88, 0xffcc00],
      angle: { min: 0, max: 360 },
    }).setDepth(15)

    // ── UI Labels ─────────────────────────────────────────────
    this.add.text(130, this.groundY - 130, '[ YOU ]', {
      fontFamily: 'Orbitron', fontSize: '11px', color: '#00eeff',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(12)

    this.enemyNameText = this.add.text(width - 130, this.groundY - 130,
      isBoss ? '[ BOSS ]' : '[ ENEMY ]', {
      fontFamily: 'Orbitron', fontSize: '11px', color: '#ff4422',
      stroke: '#000', strokeThickness: 3,
    }).setOrigin(0.5).setDepth(12)

    // Floating HP bars (above sprites)
    this._createFloatingBars()

    // VS flash
    const vs = this.add.text(width / 2, height / 2 - 30, 'VS', {
      fontFamily: 'Orbitron', fontSize: '42px', fontStyle: 'bold',
      color: '#ffffff', stroke: '#000', strokeThickness: 6,
    }).setOrigin(0.5).setDepth(20).setAlpha(0.8)
    this.tweens.add({ targets: vs, alpha: 0, scaleX: 2.5, scaleY: 2.5, duration: 1200, ease: 'Power2' })

    // ── Action text ───────────────────────────────────────────
    this.actionText = this.add.text(width / 2, height * 0.42, '', {
      fontFamily: 'Orbitron', fontSize: '34px', fontStyle: 'bold',
      color: '#00f3ff', stroke: '#000', strokeThickness: 6,
    }).setOrigin(0.5).setAlpha(0).setDepth(20)

    this.comboText = this.add.text(width / 2, height * 0.32, '', {
      fontFamily: 'Orbitron', fontSize: '26px',
      color: '#ff00cc', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setAlpha(0).setDepth(20)

    // ── Audio ─────────────────────────────────────────────────
    this.audio = new AudioManager()
    this.audio.playBGM()

    // ── Keyboard ──────────────────────────────────────────────
    this.cursors = this.input.keyboard.createCursorKeys()
    this.keys = this.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      D: Phaser.Input.Keyboard.KeyCodes.D,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      SPACE: Phaser.Input.Keyboard.KeyCodes.SPACE,
    })

    useGameStore.getState().setGamePhase('playing')
    useGameStore.getState().startSession()

    // Spawn first powerup after 10 seconds
    this.time.delayedCall(10000, () => this._spawnPowerup())
  }

  _makePlatform(x, y) {
    const plt = this.platforms.create(x, y, 'platform')
    plt.setDisplaySize(160, 16).refreshBody()
    // Floating tween
    this.tweens.add({
      targets: plt, y: y - 12, duration: 2000,
      yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      onUpdate: () => plt.refreshBody(),
    })
  }

  _createFloatingBars() {
    const { width } = this.scale
    // Player hp bar (above player)
    this.playerHpBarBg = this.add.graphics().setDepth(13)
    this.playerHpBar   = this.add.graphics().setDepth(14)
    // Enemy hp bar (above enemy)
    this.enemyHpBarBg  = this.add.graphics().setDepth(13)
    this.enemyHpBar    = this.add.graphics().setDepth(14)
  }

  _updateFloatingBars() {
    const store = useGameStore.getState()
    const W = 60, H = 6

    // Player
    this.playerHpBarBg.clear()
    this.playerHpBarBg.fillStyle(0x000000, 0.5)
    this.playerHpBarBg.fillRoundedRect(this.player.x - W / 2, this.player.y - 62, W, H, 3)
    this.playerHpBar.clear()
    const ppct = Math.max(0, store.player.hp / store.player.maxHp)
    const pcol = ppct > 0.5 ? 0x00ff88 : ppct > 0.25 ? 0xffcc00 : 0xff3300
    this.playerHpBar.fillStyle(pcol, 1)
    this.playerHpBar.fillRoundedRect(this.player.x - W / 2, this.player.y - 62, W * ppct, H, 3)

    // Enemy
    this.enemyHpBarBg.clear()
    this.enemyHpBarBg.fillStyle(0x000000, 0.5)
    this.enemyHpBarBg.fillRoundedRect(this.enemy.x - W / 2, this.enemy.y - 62, W, H, 3)
    this.enemyHpBar.clear()
    const epct = Math.max(0, store.enemy.hp / store.enemy.maxHp)
    const ecol = epct > 0.5 ? 0xff4444 : epct > 0.25 ? 0xff8800 : 0xff0000
    this.enemyHpBar.fillStyle(ecol, 1)
    this.enemyHpBar.fillRoundedRect(this.enemy.x - W / 2, this.enemy.y - 62, W * epct, H, 3)
  }

  // ─────────────────────────────────────────────────────────────
  // EXPRESSION → ACTION
  // ─────────────────────────────────────────────────────────────
  handleExpression(expression) {
    if (this.actionCooldown) return
    switch (expression) {
      case 'happy':     this._jump();   break
      case 'angry':     this._attack(); break
      case 'surprised': this._dodge();  break
      case 'sad':       this._shield(); break
    }
  }

  // ─────────────────────────────────────────────────────────────
  // PLAYER ACTIONS
  // ─────────────────────────────────────────────────────────────
  _jump() {
    const onGround = this.player.body.blocked.down
    if (!onGround) return

    this.player.setVelocityY(-560)
    // Squash & stretch
    this.tweens.add({ targets: this.player, scaleY: 1.3, scaleX: 0.75, duration: 80, yoyo: true })
    this._showAction('JUMP! 😊', '#00ff88')
    this.audio.play('jump')
    this.hitFX.setPosition(this.player.x, this.groundY).explode(12)
    this._combo('happy')
    this._cooldown(550)
  }

  _attack() {
    const store = useGameStore.getState()
    const isRaging = store.player.isRaging
    const dmg = isRaging ? 32 : (store.player.doubleDamage ? 28 : 16)

    // Lunge forward
    this.player.setVelocityX(120)
    this.time.delayedCall(200, () => this.player.setVelocityX(0))
    // Squash
    this.tweens.add({ targets: this.player, scaleX: 1.4, scaleY: 0.7, duration: 80, yoyo: true })

    const punch = this.playerProjectiles.create(this.player.x + 24, this.player.y - 5, 'punch')
    punch.setVelocityX(520).setGravityY(-350)
    punch.damage = dmg

    this.player.setTint(isRaging ? 0xff8800 : 0x44eeff)
    this.time.delayedCall(180, () => this.player?.clearTint())

    this._showAction(isRaging ? '🔥 RAGE PUNCH!' : '😠 ATTACK!', isRaging ? '#ff6600' : '#ff4444')
    this.audio.play('punch')
    this.hitFX.setPosition(this.player.x + 30, this.player.y).explode(14)
    this._combo('angry')
    this._cooldown(380)
  }

  _dodge() {
    const nearbyHit = this.enemyProjectiles.getChildren()
      .some(p => Math.abs(p.x - this.player.x) < 120)

    this.player.setAlpha(0.35)
    this.player.setVelocityX(-200)
    this.tweens.add({ targets: this.player, angle: -15, duration: 120, yoyo: true })

    this.time.delayedCall(320, () => {
      this.player.setAlpha(1)
      this.player.setVelocityX(0)
    })

    if (nearbyHit) {
      this._slowMotion()
      this._showAction('⚡ PERFECT DODGE!', '#00f3ff')
    } else {
      this._showAction('😮 DODGE!', '#00aaff')
    }

    // Ghost trail effect
    for (let i = 0; i < 4; i++) {
      this.time.delayedCall(i * 60, () => {
        const ghost = this.add.image(this.player.x, this.player.y, 'player')
          .setAlpha(0.25 - i * 0.05).setTint(0x00aaff).setDepth(9)
        this.tweens.add({ targets: ghost, alpha: 0, duration: 300, onComplete: () => ghost.destroy() })
      })
    }

    this.audio.play('dodge')
    this._combo('surprised')
    this._cooldown(650)
  }

  _shield() {
    const store = useGameStore.getState()
    store.activateShield()

    this.shieldSprite.setPosition(this.player.x, this.player.y)
    this.tweens.add({ targets: this.shieldSprite, alpha: { from: 0, to: 0.85 }, duration: 180 })

    // Pulse shield
    this.tweens.add({
      targets: this.shieldSprite, scaleX: 1.1, scaleY: 1.1,
      duration: 400, yoyo: true, repeat: 4,
    })

    this._showAction('😢 SHIELD!', '#cc44ff')
    this.audio.play('shield')

    if (this.shieldTimer) this.shieldTimer.remove()
    this.shieldTimer = this.time.delayedCall(2200, () => {
      store.deactivateShield()
      this.tweens.add({ targets: this.shieldSprite, alpha: 0, duration: 300 })
    })

    this._combo('sad')
    this._cooldown(750)
  }

  // ─────────────────────────────────────────────────────────────
  // COMBO / RAGE
  // ─────────────────────────────────────────────────────────────
  _combo(expr) {
    const store = useGameStore.getState()
    store.incrementCombo()
    store.addScore(55)
    store.recordAction(expr, true, 0)

    const combo = useGameStore.getState().player.combo
    if (combo === 3)       { this._showCombo('COMBO! x2 🔥'); this.audio.play('combo') }
    else if (combo === 5)  { this._showCombo('HOT STREAK! ⚡') }
    else if (combo === 10) { this._showCombo('UNSTOPPABLE! 💀') }
    else if (combo > 10 && combo % 5 === 0) { this._showCombo(`${combo}x COMBO!!`) }

    const { rageBar, isRaging } = useGameStore.getState().player
    if (rageBar >= 100 && !isRaging) this._triggerRage()
  }

  _triggerRage() {
    const store = useGameStore.getState()
    store.activateRage()
    this._showAction('🔥 RAGE MODE! 🔥', '#ff8800')
    this.audio.play('rage')
    this.cameras.main.shake(500, 0.012)
    this.cameras.main.flash(300, 255, 80, 0)
    store.damageEnemy(28)
    this.enemyFX.setPosition(this.enemy.x, this.enemy.y).explode(30)
    this._floatingDamage(this.enemy.x, this.enemy.y - 30, '28!', '#ff8800')

    if (this.rageTimer) this.rageTimer.remove()
    this.rageTimer = this.time.delayedCall(5000, () => store.deactivateRage())
  }

  // ─────────────────────────────────────────────────────────────
  // ENEMY AI — walks toward player & fires
  // ─────────────────────────────────────────────────────────────
  _updateEnemyAI(delta) {
    const store = useGameStore.getState()
    const { width } = this.scale

    // Walk toward player (with gap)
    const dist = this.enemy.x - this.player.x
    const speed = 45 * store.enemy.speed
    if (dist > 180) {
      this.enemy.setVelocityX(-speed)
      this.enemy.setFlipX(true)
    } else if (dist < 100) {
      this.enemy.setVelocityX(speed * 0.5)
      this.enemy.setFlipX(false)
    } else {
      this.enemy.setVelocityX(0)
    }

    // Subtle bob
    const bob = Math.sin(this.time.now * 0.003) * 2
    if (this.enemy.body.blocked.down) this.enemy.y = this.groundY - 42 + bob

    // Attack timer
    this.enemyAttackTimer += delta
    const interval = this.enemyAttackInterval / store.enemy.speed
    if (this.enemyAttackTimer >= interval) {
      this.enemyAttackTimer = 0
      this._enemyFire(store.enemy.isBoss)
    }
  }

  _enemyFire(isBoss) {
    const store = useGameStore.getState()
    const count = isBoss ? 3 : 1

    for (let i = 0; i < count; i++) {
      this.time.delayedCall(i * 220, () => {
        if (!this.enemy?.active) return
        const offsetY = (i - 1) * 22
        const proj = this.enemyProjectiles.create(
          this.enemy.x - 22, this.enemy.y + offsetY, 'projectile'
        )
        proj.setVelocityX(-310 * store.enemy.speed).setGravityY(-350)
        // Spin projectile
        this.tweens.add({ targets: proj, angle: 360, duration: 500, repeat: -1 })
        this.time.delayedCall(3500, () => { if (proj?.active) proj.destroy() })
      })
    }
  }

  // ─────────────────────────────────────────────────────────────
  // COLLISION
  // ─────────────────────────────────────────────────────────────
  _onEnemyHitPlayer(player, proj) {
    const store = useGameStore.getState()
    if (store.player.isShielded) {
      this._showAction('🛡 BLOCKED!', '#cc44ff')
      this.audio.play('block')
      this.cameras.main.flash(150, 160, 0, 255)
      this.hitFX.setPosition(player.x, player.y).explode(16)
    } else {
      const dmg = store.enemy.isBoss ? 20 : 13
      store.takeDamage(dmg)
      store.resetCombo()
      this.audio.play('hit')
      this.cameras.main.shake(300, 0.008)
      this.cameras.main.flash(100, 255, 0, 0)
      this.enemyFX.setPosition(player.x, player.y).explode(18)
      this._floatingDamage(player.x, player.y - 30, `-${dmg}`, '#ff4444')
      player.setTint(0xff2200)
      this.time.delayedCall(220, () => player?.clearTint())
      if (useGameStore.getState().player.hp <= 0) this._endGame(false)
    }
    proj.destroy()
  }

  _onPlayerHitEnemy(enemy, proj) {
    const store = useGameStore.getState()
    const dmg = proj.damage || 16
    store.damageEnemy(dmg)
    this.audio.play('hit')
    this.cameras.main.shake(180, 0.005)
    this.hitFX.setPosition(enemy.x, enemy.y).explode(14)
    this._floatingDamage(enemy.x, enemy.y - 30, `-${dmg}`, '#00eeff')
    enemy.setTint(0xffffff)
    this.time.delayedCall(160, () => enemy?.clearTint())
    proj.destroy()
    if (useGameStore.getState().enemy.hp <= 0) this._nextRound()
  }

  _onPickup(player, pickup) {
    const type = pickup.getData('type')
    const store = useGameStore.getState()

    this.pickupFX.setPosition(pickup.x, pickup.y).explode(20)
    pickup.destroy()
    this.audio.play('combo')

    if (type === 'hp') {
      const heal = 30
      store.updatePlayer({ hp: Math.min(store.player.maxHp, store.player.hp + heal) })
      this._showAction(`❤️ +${heal} HP!`, '#00ff88')
      this._floatingDamage(player.x, player.y - 40, `+${heal} HP`, '#00ff88')
    } else if (type === 'speed') {
      this._showAction('⚡ SPEED BOOST!', '#ffcc00')
      this._floatingDamage(player.x, player.y - 40, 'FAST!', '#ffcc00')
      store.updatePlayer({ speedBoost: true })
      this.time.delayedCall(5000, () => store.updatePlayer({ speedBoost: false }))
    } else if (type === 'dmg') {
      this._showAction('💥 DOUBLE DMG!', '#ff4466')
      this._floatingDamage(player.x, player.y - 40, '2x DMG!', '#ff4466')
      store.updatePlayer({ doubleDamage: true })
      this.time.delayedCall(6000, () => store.updatePlayer({ doubleDamage: false }))
    }
  }

  // ─────────────────────────────────────────────────────────────
  // ROUND / GAME
  // ─────────────────────────────────────────────────────────────
  _nextRound() {
    const store = useGameStore.getState()
    const newRound = store.round + 1
    store.setRound(newRound)
    store.resetEnemy(newRound)
    store.addScore(250 + newRound * 60)
    store.updatePlayer({ hp: Math.min(100, store.player.hp + 25) })

    const isBoss = useGameStore.getState().enemy.isBoss
    const { width, height } = this.scale

    this.audio.play(isBoss ? 'bossWarning' : 'victory')
    if (isBoss) {
      this.cameras.main.shake(700, 0.014)
      this.cameras.main.flash(400, 200, 0, 255)
    }

    // Round banner
    const banner = this.add.text(width / 2, height / 2, isBoss ? `⚡ BOSS ROUND ${newRound}! ⚡` : `ROUND ${newRound}`, {
      fontFamily: 'Orbitron', fontSize: isBoss ? '36px' : '44px', fontStyle: 'bold',
      color: isBoss ? '#ff00cc' : '#00eeff',
      stroke: '#000', strokeThickness: 8,
    }).setOrigin(0.5).setDepth(30).setAlpha(0).setScale(0.3)

    this.tweens.add({
      targets: banner, alpha: 1, scaleX: 1, scaleY: 1, duration: 400, ease: 'Back.Out',
      onComplete: () => {
        this.time.delayedCall(1400, () => {
          this.tweens.add({ targets: banner, alpha: 0, scaleX: 1.5, scaleY: 1.5, duration: 400, onComplete: () => banner.destroy() })
        })
      }
    })

    this.time.delayedCall(800, () => {
      if (this.enemy) {
        this.enemy.setTexture(isBoss ? 'boss' : 'enemy')
        this.enemy.setPosition(width - 130, this.groundY - 42)
        this.enemyAttackInterval = Math.max(1000, 2800 - newRound * 250)
        this.enemyNameText.setText(isBoss ? '[ BOSS ]' : '[ ENEMY ]')
      }
    })
  }

  _endGame(victory) {
    const store = useGameStore.getState()
    store.finalizeAnalytics()
    this.audio.stopBGM()
    this.audio.play(victory ? 'victory' : 'defeat')
    if (!victory) {
      this.cameras.main.shake(900, 0.018)
      this.cameras.main.flash(500, 255, 0, 0)
    }
    this.time.delayedCall(1600, () => store.setGamePhase('gameover'))
  }

  // ─────────────────────────────────────────────────────────────
  // SLOW MOTION
  // ─────────────────────────────────────────────────────────────
  _slowMotion() {
    if (this.isSlowMotion) return
    this.isSlowMotion = true
    this.physics.world.timeScale = 4
    this.time.timeScale = 0.25
    this.cameras.main.setPostPipeline && this.cameras.main.flash(80, 200, 255, 255)

    this.time.delayedCall(1200 / 0.25, () => {
      this.physics.world.timeScale = 1
      this.time.timeScale = 1
      this.isSlowMotion = false
    })
  }

  // ─────────────────────────────────────────────────────────────
  // FLOATING DAMAGE NUMBERS
  // ─────────────────────────────────────────────────────────────
  _floatingDamage(x, y, text, color) {
    const t = this.add.text(x, y, text, {
      fontFamily: 'Orbitron', fontSize: '22px', fontStyle: 'bold',
      color, stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(25)

    this.tweens.add({
      targets: t, y: y - 60, alpha: { from: 1, to: 0 },
      scaleX: { from: 1.2, to: 0.8 }, scaleY: { from: 1.2, to: 0.8 },
      duration: 950, ease: 'Power2',
      onComplete: () => t.destroy(),
    })
  }

  // ─────────────────────────────────────────────────────────────
  // POWER-UP SPAWNING
  // ─────────────────────────────────────────────────────────────
  _spawnPowerup() {
    const { width } = this.scale
    const types = ['pickup_hp', 'pickup_speed', 'pickup_dmg']
    const typeKeys = ['hp', 'speed', 'dmg']
    const idx = Phaser.Math.Between(0, 2)
    const x = Phaser.Math.Between(180, width - 180)

    const pu = this.pickupGroup.create(x, this.groundY - 30, types[idx])
    pu.setData('type', typeKeys[idx])

    // Float animation
    this.tweens.add({
      targets: pu, y: pu.y - 18, duration: 900,
      yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    })
    // Spin
    this.tweens.add({
      targets: pu, angle: 360, duration: 1800, repeat: -1,
    })
    // Glow pulse
    this.tweens.add({
      targets: pu, alpha: 0.6, duration: 500, yoyo: true, repeat: -1,
    })

    // Label
    const labels = { hp: '❤️ HP', speed: '⚡ SPD', dmg: '💥 DMG' }
    const lbl = this.add.text(x, pu.y - 26, labels[typeKeys[idx]], {
      fontFamily: 'Orbitron', fontSize: '9px', color: '#ffffff',
      stroke: '#000', strokeThickness: 2,
    }).setOrigin(0.5).setDepth(16)

    // Auto-despawn after 8 seconds
    this.time.delayedCall(8000, () => {
      if (pu?.active) pu.destroy()
      if (lbl?.active) lbl.destroy()
      this.time.delayedCall(12000, () => this._spawnPowerup())
    })
  }

  // ─────────────────────────────────────────────────────────────
  // UI HELPERS
  // ─────────────────────────────────────────────────────────────
  _showAction(text, color = '#ffffff') {
    this.actionText.setText(text).setColor(color).setAlpha(1).setScale(0.8).setY(this.scale.height * 0.44)
    this.tweens.killTweensOf(this.actionText)
    this.tweens.add({
      targets: this.actionText,
      y: this.scale.height * 0.34,
      alpha: 0,
      scaleX: 1.4, scaleY: 1.4,
      duration: 950, ease: 'Power2',
    })
  }

  _showCombo(text) {
    this.comboText.setText(text).setAlpha(1).setScale(0.6)
    this.tweens.killTweensOf(this.comboText)
    this.tweens.add({
      targets: this.comboText,
      y: { from: this.scale.height * 0.28, to: this.scale.height * 0.18 },
      alpha: 0, scaleX: 1.6, scaleY: 1.6,
      duration: 1100, ease: 'Bounce.Out',
    })
  }

  _cooldown(ms) {
    this.actionCooldown = true
    this.time.delayedCall(ms, () => { this.actionCooldown = false })
  }

  // ─────────────────────────────────────────────────────────────
  // BACKGROUND EFFECTS
  // ─────────────────────────────────────────────────────────────
  _updateBackground() {
    this.bgTick++
    // Twinkle stars
    if (this.bgTick % 8 === 0) {
      const s = this.bgStars[Phaser.Math.Between(0, this.bgStars.length - 1)]
      this.tweens.add({ targets: s, alpha: 0.1, duration: 300, yoyo: true })
    }
    // Scan line
    this.scanLine.clear()
    const scanY = ((this.time.now * 0.06) % this.scale.height)
    this.scanLine.lineStyle(2, 0xff00ff, 0.3)
    this.scanLine.lineBetween(0, scanY, this.scale.width, scanY)
    this.scanLine.lineStyle(1, 0xffffff, 0.1)
    this.scanLine.lineBetween(0, scanY + 2, this.scale.width, scanY + 2)

    // Halo glows — vivid and bright
    this.playerHalo.clear()
    const store = useGameStore.getState()
    if (store.player.isRaging) {
      this.playerHalo.lineStyle(5, 0xff6600, 1)
      this.playerHalo.strokeCircle(this.player.x, this.player.y, 38 + Math.sin(this.bgTick * 0.15) * 5)
      this.playerHalo.lineStyle(3, 0xffcc00, 0.7)
      this.playerHalo.strokeCircle(this.player.x, this.player.y, 50 + Math.sin(this.bgTick * 0.2) * 6)
    } else {
      this.playerHalo.lineStyle(3, 0x00ffff, 0.9)
      this.playerHalo.strokeCircle(this.player.x, this.player.y, 36)
      this.playerHalo.lineStyle(1, 0x88ffff, 0.5)
      this.playerHalo.strokeCircle(this.player.x, this.player.y, 46)
    }
    this.enemyHalo.clear()
    if (store.enemy.isBoss) {
      const pulse = 0.7 + 0.3 * Math.sin(this.bgTick * 0.12)
      this.enemyHalo.lineStyle(5, 0xff00ff, pulse)
      this.enemyHalo.strokeCircle(this.enemy.x, this.enemy.y, 44 + Math.sin(this.bgTick * 0.1) * 6)
      this.enemyHalo.lineStyle(2, 0xcc44ff, 0.5)
      this.enemyHalo.strokeCircle(this.enemy.x, this.enemy.y, 58 + Math.sin(this.bgTick * 0.08) * 5)
    } else {
      this.enemyHalo.lineStyle(3, 0xff4400, 0.9)
      this.enemyHalo.strokeCircle(this.enemy.x, this.enemy.y, 36)
      this.enemyHalo.lineStyle(1, 0xff8844, 0.5)
      this.enemyHalo.strokeCircle(this.enemy.x, this.enemy.y, 46)
    }
  }

  // ─────────────────────────────────────────────────────────────
  // UPDATE
  // ─────────────────────────────────────────────────────────────
  update(time, delta) {
    const store = useGameStore.getState()
    if (store.gamePhase !== 'playing') return

    // Expression detection
    const expr = store.currentExpression
    if (expr !== this._lastExpression) {
      this._lastExpression = expr
      this.handleExpression(expr)
    }

    // Keyboard fallback (tap only, not held)
    if (Phaser.Input.Keyboard.JustDown(this.keys.W) || Phaser.Input.Keyboard.JustDown(this.keys.SPACE) || Phaser.Input.Keyboard.JustDown(this.cursors.up)) {
      this.handleExpression('happy')
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.A)) this.handleExpression('angry')
    if (Phaser.Input.Keyboard.JustDown(this.keys.D)) this.handleExpression('surprised')
    if (Phaser.Input.Keyboard.JustDown(this.keys.S)) this.handleExpression('sad')

    // Shield follows player
    if (this.shieldSprite.alpha > 0) {
      this.shieldSprite.setPosition(this.player.x, this.player.y - 4)
    }

    // Floating HP bars
    this._updateFloatingBars()

    // Background FX
    this._updateBackground()

    // Enemy AI
    this._updateEnemyAI(delta)

    // Speed increase every 30s
    this.speedIncreaseTimer = (this.speedIncreaseTimer || 0) + delta
    if (this.speedIncreaseTimer >= 30000) {
      this.speedIncreaseTimer = 0
      store.updateEnemy({ speed: store.enemy.speed + 0.12 })
    }

    // Clean offscreen projectiles
    const W = this.scale.width
    ;[...this.enemyProjectiles.getChildren(), ...this.playerProjectiles.getChildren()]
      .forEach(p => { if (p.x < -30 || p.x > W + 30) p.destroy() })
  }

  // ─────────────────────────────────────────────────────────────
  // DESTROY
  // ─────────────────────────────────────────────────────────────
  destroy() {
    this.audio?.destroy()
    super.destroy()
  }
}

export function createGame(containerId) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    width: 800,
    height: 450,
    parent: containerId,
    backgroundColor: '#1a0a3e',
    physics: {
      default: 'arcade',
      arcade: { gravity: { y: 620 }, debug: false },
    },
    scene: [FighterScene],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
  })
}
