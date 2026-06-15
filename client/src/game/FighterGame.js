import Phaser from 'phaser'
import useGameStore from '../store/gameStore'
import { AudioManager } from './AudioManager'

/**
 * FighterGame — Main Phaser game scene.
 *
 * Uses procedurally generated sprite graphics (no external assets required).
 * All game logic: player/enemy state, attacks, combos, physics are here.
 */
export class FighterScene extends Phaser.Scene {
  constructor() {
    super({ key: 'FighterScene' })

    // Game state refs
    this.player = null
    this.enemy = null
    this.projectiles = null
    this.particles = null
    this.lastExpressionAction = ''
    this.actionCooldown = false
    this.speedIncreaseTimer = 0
    this.roundTimer = 0
    this.isSlowMotion = false
    this.slowMotionTimer = 0
    this.enemyAttackTimer = 0
    this.enemyAttackInterval = 2500
    this.shieldTimer = 0
    this.rageTimer = 0
    this.screenShakeActive = false
    this.groundY = 0
    this.audio = null
    this.unsubscribe = null
  }

  // ─────────────────────────────────────────────────────────────
  // PRELOAD — Create all graphics programmatically
  // ─────────────────────────────────────────────────────────────
  preload() {
    // No external assets — everything is canvas-drawn
    this.createGraphicsTextures()
  }

  createGraphicsTextures() {
    // ── Player character (cyan cyber warrior) ─────────────────
    const playerGfx = this.make.graphics({ add: false })
    // Legs
    playerGfx.fillStyle(0x0088aa, 1)
    playerGfx.fillRect(14, 58, 13, 22)
    playerGfx.fillRect(29, 58, 13, 22)
    // Body
    playerGfx.fillStyle(0x00c8d4, 1)
    playerGfx.fillRect(12, 20, 36, 40)
    // Chest armour plate
    playerGfx.fillStyle(0x00f3ff, 1)
    playerGfx.fillRect(16, 24, 28, 20)
    // Head
    playerGfx.fillStyle(0x00dde8, 1)
    playerGfx.fillCircle(30, 12, 13)
    // Visor
    playerGfx.fillStyle(0xffffff, 1)
    playerGfx.fillRect(20, 7, 20, 7)
    playerGfx.fillStyle(0x00f3ff, 0.7)
    playerGfx.fillRect(20, 7, 20, 7)
    // Arms
    playerGfx.fillStyle(0x0099bb, 1)
    playerGfx.fillRect(0, 22, 12, 9)
    playerGfx.fillRect(48, 22, 12, 9)
    // Fists
    playerGfx.fillStyle(0x00f3ff, 1)
    playerGfx.fillCircle(4, 26, 5)
    playerGfx.fillCircle(56, 26, 5)
    // Glow outline
    playerGfx.lineStyle(2, 0x00f3ff, 0.5)
    playerGfx.strokeRect(12, 20, 36, 40)
    playerGfx.generateTexture('player', 60, 80)
    playerGfx.destroy()

    // ── Enemy character (red demon) ───────────────────────────
    const enemyGfx = this.make.graphics({ add: false })
    // Legs
    enemyGfx.fillStyle(0xaa1111, 1)
    enemyGfx.fillRect(14, 58, 13, 22)
    enemyGfx.fillRect(29, 58, 13, 22)
    // Body
    enemyGfx.fillStyle(0xcc2222, 1)
    enemyGfx.fillRect(12, 20, 36, 40)
    // Chest armour
    enemyGfx.fillStyle(0xff4444, 1)
    enemyGfx.fillRect(16, 24, 28, 20)
    // Head
    enemyGfx.fillStyle(0xbb1111, 1)
    enemyGfx.fillCircle(30, 12, 13)
    // Evil eyes
    enemyGfx.fillStyle(0xff6600, 1)
    enemyGfx.fillCircle(23, 10, 4)
    enemyGfx.fillCircle(37, 10, 4)
    enemyGfx.fillStyle(0xffff00, 1)
    enemyGfx.fillCircle(23, 10, 2)
    enemyGfx.fillCircle(37, 10, 2)
    // Horns
    enemyGfx.fillStyle(0xff6600, 1)
    enemyGfx.fillTriangle(20, 0, 14, -14, 26, 0)
    enemyGfx.fillTriangle(40, 0, 34, -14, 46, 0)
    // Arms
    enemyGfx.fillStyle(0xaa0000, 1)
    enemyGfx.fillRect(0, 22, 12, 9)
    enemyGfx.fillRect(48, 22, 12, 9)
    enemyGfx.fillStyle(0xff4444, 1)
    enemyGfx.fillCircle(4, 26, 5)
    enemyGfx.fillCircle(56, 26, 5)
    enemyGfx.lineStyle(2, 0xff4444, 0.5)
    enemyGfx.strokeRect(12, 20, 36, 40)
    enemyGfx.generateTexture('enemy', 60, 80)
    enemyGfx.destroy()

    // ── Boss (giant purple overlord) ─────────────────────────
    const bossGfx = this.make.graphics({ add: false })
    bossGfx.fillStyle(0x660088, 1)
    bossGfx.fillRect(10, 70, 18, 30)
    bossGfx.fillRect(36, 70, 18, 30)
    bossGfx.fillStyle(0x9900cc, 1)
    bossGfx.fillRect(8, 20, 48, 52)
    bossGfx.fillStyle(0xcc00ff, 1)
    bossGfx.fillRect(14, 28, 36, 26)
    bossGfx.fillStyle(0x8800aa, 1)
    bossGfx.fillCircle(32, 13, 17)
    bossGfx.fillStyle(0xff00ff, 1)
    bossGfx.fillCircle(22, 10, 5)
    bossGfx.fillCircle(42, 10, 5)
    bossGfx.fillStyle(0xffffff, 1)
    bossGfx.fillCircle(22, 10, 2.5)
    bossGfx.fillCircle(42, 10, 2.5)
    bossGfx.fillStyle(0xff6600, 1)
    bossGfx.fillTriangle(18, 0, 10, -18, 26, 0)
    bossGfx.fillTriangle(46, 0, 38, -18, 54, 0)
    bossGfx.fillRect(0, 24, 8, 14)
    bossGfx.fillRect(56, 24, 8, 14)
    bossGfx.lineStyle(3, 0xff00ff, 0.7)
    bossGfx.strokeRect(8, 20, 48, 52)
    bossGfx.generateTexture('boss', 64, 100)
    bossGfx.destroy()

    // ── Projectile (enemy) ────────────────────────────────────
    const projGfx = this.make.graphics({ add: false })
    projGfx.fillStyle(0xff4444, 1)
    projGfx.fillCircle(8, 8, 8)
    projGfx.fillStyle(0xff8888, 1)
    projGfx.fillCircle(8, 8, 4)
    projGfx.fillStyle(0xffffff, 0.7)
    projGfx.fillCircle(8, 8, 2)
    projGfx.lineStyle(2, 0xff0000, 0.8)
    projGfx.strokeCircle(8, 8, 8)
    projGfx.generateTexture('projectile', 16, 16)
    projGfx.destroy()

    // ── Player punch ──────────────────────────────────────────
    const punchGfx = this.make.graphics({ add: false })
    punchGfx.fillStyle(0x00f3ff, 1)
    punchGfx.fillCircle(10, 10, 9)
    punchGfx.fillStyle(0xffffff, 0.8)
    punchGfx.fillCircle(10, 10, 5)
    punchGfx.fillStyle(0x00f3ff, 1)
    punchGfx.fillCircle(10, 10, 2)
    punchGfx.generateTexture('punch', 20, 20)
    punchGfx.destroy()

    // ── Shield ────────────────────────────────────────────────
    const shieldGfx = this.make.graphics({ add: false })
    shieldGfx.lineStyle(3, 0xbf00ff, 0.9)
    shieldGfx.strokeEllipse(32, 40, 58, 82)
    shieldGfx.lineStyle(1, 0xff00ff, 0.4)
    shieldGfx.strokeEllipse(32, 40, 50, 74)
    shieldGfx.fillStyle(0xbf00ff, 0.12)
    shieldGfx.fillEllipse(32, 40, 58, 82)
    shieldGfx.generateTexture('shield', 64, 80)
    shieldGfx.destroy()

    // ── Spark particle ────────────────────────────────────────
    const sparkGfx = this.make.graphics({ add: false })
    sparkGfx.fillStyle(0xffffff, 1)
    sparkGfx.fillCircle(3, 3, 3)
    sparkGfx.generateTexture('spark', 6, 6)
    sparkGfx.destroy()

    // ── Animated background ───────────────────────────────────
    const bgGfx = this.make.graphics({ add: false })
    // Deep space base
    bgGfx.fillStyle(0x050510, 1)
    bgGfx.fillRect(0, 0, 800, 450)
    // Horizon glow
    bgGfx.fillGradientStyle(0x000050, 0x000050, 0x050510, 0x050510, 0.4)
    bgGfx.fillRect(0, 180, 800, 120)
    // Grid lines (perspective)
    for (let x = 0; x < 800; x += 50) {
      const alpha = 0.04 + (x > 350 && x < 450 ? 0.04 : 0)
      bgGfx.lineStyle(1, 0x00f3ff, alpha)
      bgGfx.lineBetween(x, 200, x, 450)
    }
    for (let y = 220; y < 450; y += 30) {
      bgGfx.lineStyle(1, 0x00f3ff, 0.05)
      bgGfx.lineBetween(0, y, 800, y)
    }
    // Scanline overlay
    for (let y = 0; y < 450; y += 4) {
      bgGfx.lineStyle(1, 0x000000, 0.15)
      bgGfx.lineBetween(0, y, 800, y)
    }
    bgGfx.generateTexture('bg', 800, 450)
    bgGfx.destroy()

    // ── Ground platform ───────────────────────────────────────
    const groundGfx = this.make.graphics({ add: false })
    groundGfx.fillStyle(0x080820, 1)
    groundGfx.fillRect(0, 0, 800, 24)
    groundGfx.lineStyle(2, 0x00f3ff, 0.5)
    groundGfx.lineBetween(0, 0, 800, 0)
    groundGfx.lineStyle(1, 0x00f3ff, 0.1)
    for (let x = 0; x < 800; x += 40) {
      groundGfx.lineBetween(x, 0, x, 24)
    }
    // Glow strip
    groundGfx.fillStyle(0x00f3ff, 0.06)
    groundGfx.fillRect(0, 0, 800, 4)
    groundGfx.generateTexture('ground', 800, 24)
    groundGfx.destroy()
  }

  // ─────────────────────────────────────────────────────────────
  // CREATE
  // ─────────────────────────────────────────────────────────────
  create() {
    const { width, height } = this.scale
    this.groundY = height - 60

    // ── Background ───────────────────────────────────────────
    this.add.image(width / 2, height / 2, 'bg')

    // ── Ground ───────────────────────────────────────────────
    this.ground = this.physics.add.staticGroup()
    const groundSprite = this.ground.create(width / 2, this.groundY + 20, 'ground')
    groundSprite.setDisplaySize(width, 24).refreshBody()

    // ── Player ───────────────────────────────────────────────
    this.player = this.physics.add.sprite(120, this.groundY - 40, 'player')
    this.player.setBounce(0.1)
    this.player.setCollideWorldBounds(true)
    this.player.setGravityY(300)
    this.player.flipX = false

    // Player glow effect
    this.playerGlow = this.add.graphics()

    // ── Enemy ─────────────────────────────────────────────────
    const store = useGameStore.getState()
    const isBoss = store.enemy.isBoss
    this.enemy = this.physics.add.sprite(width - 120, this.groundY - 40, isBoss ? 'boss' : 'enemy')
    this.enemy.setBounce(0.1)
    this.enemy.setCollideWorldBounds(true)
    this.enemy.setGravityY(300)
    this.enemy.flipX = true

    // ── Shield sprite (hidden by default) ────────────────────
    this.shieldSprite = this.add.image(120, this.groundY - 40, 'shield')
    this.shieldSprite.setAlpha(0)

    // ── Physics ───────────────────────────────────────────────
    this.physics.add.collider(this.player, this.ground)
    this.physics.add.collider(this.enemy, this.ground)

    // ── Projectile groups ─────────────────────────────────────
    this.enemyProjectiles = this.physics.add.group()
    this.playerProjectiles = this.physics.add.group()

    // Overlap: enemy projectiles hit player
    this.physics.add.overlap(this.player, this.enemyProjectiles, this.onEnemyHitPlayer, null, this)
    // Overlap: player projectiles hit enemy
    this.physics.add.overlap(this.enemy, this.playerProjectiles, this.onPlayerHitEnemy, null, this)

    // ── Particle emitters ─────────────────────────────────────
    this.hitParticles = this.add.particles(0, 0, 'spark', {
      speed: { min: 80, max: 200 },
      scale: { start: 1.5, end: 0 },
      lifespan: 400,
      quantity: 0,
      tint: [0x00f3ff, 0xffffff, 0xbf00ff],
    })

    this.bloodParticles = this.add.particles(0, 0, 'spark', {
      speed: { min: 60, max: 180 },
      scale: { start: 1, end: 0 },
      lifespan: 350,
      quantity: 0,
      tint: [0xff4444, 0xff8800, 0xffff00],
    })

    // ── UI Text overlays ──────────────────────────────────────
    this.actionText = this.add.text(width / 2, height / 2 - 60, '', {
      fontFamily: 'Orbitron',
      fontSize: '32px',
      color: '#00f3ff',
      stroke: '#000000',
      strokeThickness: 5,
    }).setOrigin(0.5).setAlpha(0).setDepth(10)

    this.comboText = this.add.text(width / 2, height / 2 - 100, '', {
      fontFamily: 'Orbitron',
      fontSize: '24px',
      color: '#ff00a0',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setAlpha(0).setDepth(10)

    // VS text centre
    this.add.text(width / 2, this.groundY - 80, 'VS', {
      fontFamily: 'Orbitron',
      fontSize: '18px',
      color: '#ffffff22',
    }).setOrigin(0.5).setDepth(5)

    // Name labels above characters
    this.add.text(120, this.groundY - 120, 'YOU', {
      fontFamily: 'Orbitron',
      fontSize: '12px',
      color: '#00f3ff',
    }).setOrigin(0.5).setDepth(5)

    this.enemyLabel = this.add.text(width - 120, this.groundY - 120,
      store.enemy.isBoss ? '👑 BOSS' : 'ENEMY', {
      fontFamily: 'Orbitron',
      fontSize: '12px',
      color: '#ff4444',
    }).setOrigin(0.5).setDepth(5)

    // ── Audio ─────────────────────────────────────────────────
    this.audio = new AudioManager()
    this.audio.playBGM()

    // ── Subscribe to expression store (poll every frame) ──────
    // We read currentExpression each frame in update() instead of subscribing
    this._lastExpression = 'neutral'

    // ── Input fallback (keyboard) ──────────────────────────────
    this.cursors = this.input.keyboard.createCursorKeys()
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      attack: Phaser.Input.Keyboard.KeyCodes.A,
      dodge: Phaser.Input.Keyboard.KeyCodes.D,
      shield: Phaser.Input.Keyboard.KeyCodes.S,
    })

    // Set game as playing
    useGameStore.getState().setGamePhase('playing')
    useGameStore.getState().startSession()
  }

  // ─────────────────────────────────────────────────────────────
  // EXPRESSION → ACTION MAPPING
  // ─────────────────────────────────────────────────────────────
  handleExpression(expression) {
    if (this.actionCooldown) return
    const store = useGameStore.getState()

    switch (expression) {
      case 'happy':
        this.playerJump()
        break
      case 'angry':
        this.playerAttack()
        break
      case 'surprised':
        this.playerDodge()
        break
      case 'sad':
        this.playerShield()
        break
      default:
        break
    }
  }

  // ─────────────────────────────────────────────────────────────
  // PLAYER ACTIONS
  // ─────────────────────────────────────────────────────────────
  playerJump() {
    const onGround = this.player.body.touching.down || this.player.body.blocked.down
    if (!onGround) return

    this.player.setVelocityY(-520)
    this.showActionText('JUMP!', '#00ff88')
    this.audio.play('jump')
    this.emitParticles(this.hitParticles, this.player.x, this.groundY, 8)

    this.triggerCombo('happy')
    this.setCooldown(600)
  }

  playerAttack() {
    const store = useGameStore.getState()
    const isRaging = store.player.isRaging
    const damage = isRaging ? 30 : 15

    // Fire punch projectile
    const punch = this.playerProjectiles.create(this.player.x + 20, this.player.y, 'punch')
    punch.setVelocityX(500)
    punch.setGravityY(-300)
    punch.damage = damage

    // Visual flash
    this.player.setTint(isRaging ? 0xff6600 : 0x00f3ff)
    this.time.delayedCall(150, () => this.player.clearTint())

    this.showActionText(isRaging ? '🔥 RAGE PUNCH!' : 'ATTACK!', isRaging ? '#ff6600' : '#ff4444')
    this.audio.play('punch')
    this.emitParticles(this.hitParticles, this.player.x + 30, this.player.y, 10)

    this.triggerCombo('angry')
    this.setCooldown(400)
  }

  playerDodge() {
    const { width } = this.scale
    const store = useGameStore.getState()

    // Dodge backward
    const direction = this.player.x > width / 2 ? 1 : -1
    this.player.setVelocityX(-250 * direction)
    this.player.setAlpha(0.4)

    // Slow motion on perfect dodge
    const enemyProjs = this.enemyProjectiles.getChildren()
    const nearby = enemyProjs.some((p) => Math.abs(p.x - this.player.x) < 100)
    if (nearby) this.triggerSlowMotion()

    this.time.delayedCall(300, () => {
      this.player.setAlpha(1)
      this.player.setVelocityX(0)
    })

    this.showActionText('DODGE!', '#00f3ff')
    this.audio.play('dodge')
    this.emitParticles(this.hitParticles, this.player.x, this.player.y, 6)

    this.triggerCombo('surprised')
    this.setCooldown(700)
  }

  playerShield() {
    const store = useGameStore.getState()
    store.activateShield()

    // Show shield visual
    this.shieldSprite.setPosition(this.player.x, this.player.y)
    this.tweens.add({
      targets: this.shieldSprite,
      alpha: { from: 0, to: 0.8 },
      duration: 200,
    })

    this.showActionText('SHIELD!', '#bf00ff')
    this.audio.play('shield')

    // Shield lasts 2 seconds
    if (this.shieldTimer) this.shieldTimer.remove()
    this.shieldTimer = this.time.delayedCall(2000, () => {
      store.deactivateShield()
      this.tweens.add({
        targets: this.shieldSprite,
        alpha: 0,
        duration: 300,
      })
    })

    this.triggerCombo('sad')
    this.setCooldown(800)
  }

  // ─────────────────────────────────────────────────────────────
  // COMBO SYSTEM
  // ─────────────────────────────────────────────────────────────
  triggerCombo(expression) {
    const store = useGameStore.getState()
    store.incrementCombo()
    store.addScore(50)
    store.recordAction(expression, true, 0)

    const combo = useGameStore.getState().player.combo
    if (combo === 3) {
      this.showComboText('COMBO x2!')
      this.audio.play('combo')
    } else if (combo === 5) {
      this.showComboText('HOT STREAK!')
    } else if (combo > 5 && combo % 5 === 0) {
      this.showComboText(`${combo} COMBO!`)
    }

    // Check rage
    const { rageBar, isRaging } = useGameStore.getState().player
    if (rageBar >= 100 && !isRaging) {
      this.triggerRage()
    }
  }

  triggerRage() {
    const store = useGameStore.getState()
    store.activateRage()

    this.showActionText('🔥 RAGE MODE!', '#ff6600')
    this.audio.play('rage')
    this.cameras.main.shake(400, 0.008)

    // Enemy takes massive damage burst
    store.damageEnemy(25)
    this.emitParticles(this.bloodParticles, this.enemy.x, this.enemy.y, 25)

    // Rage ends after 5 seconds
    if (this.rageTimer) this.rageTimer.remove()
    this.rageTimer = this.time.delayedCall(5000, () => {
      store.deactivateRage()
    })
  }

  // ─────────────────────────────────────────────────────────────
  // ENEMY AI
  // ─────────────────────────────────────────────────────────────
  updateEnemyAI(delta) {
    const store = useGameStore.getState()
    const enemyState = store.enemy

    this.enemyAttackTimer += delta
    const interval = this.enemyAttackInterval / enemyState.speed

    if (this.enemyAttackTimer >= interval) {
      this.enemyAttackTimer = 0
      this.enemyFire(enemyState.isBoss)
    }

    // Enemy subtle idle motion
    const time = this.time.now * 0.002
    this.enemy.y = this.groundY - 40 + Math.sin(time) * 4
  }

  enemyFire(isBoss) {
    const { width } = this.scale
    const count = isBoss ? 3 : 1
    const store = useGameStore.getState()

    for (let i = 0; i < count; i++) {
      const delay = i * 200
      this.time.delayedCall(delay, () => {
        if (!this.enemy?.active) return
        const proj = this.enemyProjectiles.create(this.enemy.x - 20, this.enemy.y + (i - 1) * 20, 'projectile')
        proj.setVelocityX(-300 * store.enemy.speed)
        proj.setGravityY(-300)

        // Destroy off-screen
        this.time.delayedCall(4000, () => {
          if (proj?.active) proj.destroy()
        })
      })
    }
  }

  // ─────────────────────────────────────────────────────────────
  // COLLISION HANDLERS
  // ─────────────────────────────────────────────────────────────
  onEnemyHitPlayer(player, proj) {
    const store = useGameStore.getState()
    if (store.player.isShielded) {
      // Block!
      this.showActionText('BLOCKED!', '#bf00ff')
      this.audio.play('block')
    } else {
      const damage = store.enemy.isBoss ? 18 : 12
      store.takeDamage(damage)
      store.resetCombo()
      this.audio.play('hit')
      this.cameras.main.shake(250, 0.006)
      this.emitParticles(this.bloodParticles, player.x, player.y, 12)
      this.showActionText('HIT!', '#ff4444')

      // Player flash red
      player.setTint(0xff0000)
      this.time.delayedCall(200, () => player.clearTint())

      // Check game over
      if (useGameStore.getState().player.hp <= 0) {
        this.endGame(false)
      }
    }

    proj.destroy()
  }

  onPlayerHitEnemy(enemy, proj) {
    const store = useGameStore.getState()
    const damage = proj.damage || 15

    store.damageEnemy(damage)
    this.audio.play('hit')
    this.cameras.main.shake(150, 0.004)
    this.emitParticles(this.bloodParticles, enemy.x, enemy.y, 10)

    // Enemy flash
    enemy.setTint(0xff8888)
    this.time.delayedCall(150, () => enemy?.clearTint())

    proj.destroy()

    // Check enemy defeated
    if (useGameStore.getState().enemy.hp <= 0) {
      this.nextRound()
    }
  }

  // ─────────────────────────────────────────────────────────────
  // ROUND / GAME MANAGEMENT
  // ─────────────────────────────────────────────────────────────
  nextRound() {
    const store = useGameStore.getState()
    const newRound = store.round + 1
    store.setRound(newRound)
    store.resetEnemy(newRound)
    store.addScore(200 + newRound * 50)

    const isBoss = useGameStore.getState().enemy.isBoss
    if (isBoss) {
      this.audio.play('bossWarning')
      this.showActionText(`⚡ BOSS ROUND ${newRound}!`, '#ff00a0')
      this.cameras.main.shake(600, 0.01)
    } else {
      this.audio.play('victory')
      this.showActionText(`ROUND ${newRound}!`, '#00f3ff')
    }

    // Heal player slightly
    const currentHp = store.player.hp
    store.updatePlayer({ hp: Math.min(100, currentHp + 20) })

    // Update enemy sprite
    this.time.delayedCall(1000, () => {
      if (this.enemy) {
        this.enemy.setTexture(isBoss ? 'boss' : 'enemy')
        // Speed up attack
        this.enemyAttackInterval = Math.max(1000, 2500 - newRound * 200)
      }
    })
  }

  endGame(victory) {
    const store = useGameStore.getState()
    store.finalizeAnalytics()
    this.audio.stopBGM()

    if (victory) {
      this.audio.play('victory')
    } else {
      this.audio.play('defeat')
      this.cameras.main.shake(800, 0.015)
    }

    this.time.delayedCall(1500, () => {
      store.setGamePhase('gameover')
    })
  }

  // ─────────────────────────────────────────────────────────────
  // SLOW MOTION
  // ─────────────────────────────────────────────────────────────
  triggerSlowMotion() {
    if (this.isSlowMotion) return
    this.isSlowMotion = true
    this.physics.world.timeScale = 3.5
    this.time.timeScale = 0.3
    this.showActionText('PERFECT DODGE!', '#00f3ff')

    this.time.delayedCall(1000 / 0.3, () => {
      this.physics.world.timeScale = 1
      this.time.timeScale = 1
      this.isSlowMotion = false
    })
  }

  // ─────────────────────────────────────────────────────────────
  // HELPERS
  // ─────────────────────────────────────────────────────────────
  emitParticles(emitter, x, y, count) {
    emitter.setPosition(x, y)
    emitter.explode(count)
  }

  showActionText(text, color = '#ffffff') {
    this.actionText
      .setText(text)
      .setColor(color)
      .setStyle({ stroke: '#000000', strokeThickness: 4 })
      .setAlpha(1)
      .setScale(1)

    this.tweens.add({
      targets: this.actionText,
      y: { from: this.scale.height / 2 - 40, to: this.scale.height / 2 - 100 },
      alpha: { from: 1, to: 0 },
      scaleX: { from: 1, to: 1.3 },
      scaleY: { from: 1, to: 1.3 },
      duration: 900,
      ease: 'Power2',
    })
  }

  showComboText(text) {
    this.comboText
      .setText(text)
      .setAlpha(1)
      .setScale(0.5)

    this.tweens.add({
      targets: this.comboText,
      y: { from: this.scale.height / 2 - 80, to: this.scale.height / 2 - 130 },
      alpha: { from: 1, to: 0 },
      scaleX: { from: 0.8, to: 1.4 },
      scaleY: { from: 0.8, to: 1.4 },
      duration: 1000,
      ease: 'Bounce.Out',
    })
  }

  setCooldown(ms) {
    this.actionCooldown = true
    this.time.delayedCall(ms, () => { this.actionCooldown = false })
  }

  // ─────────────────────────────────────────────────────────────
  // UPDATE LOOP
  // ─────────────────────────────────────────────────────────────
  update(time, delta) {
    const store = useGameStore.getState()
    if (store.gamePhase !== 'playing') return

    // ── Check for new expression from face detection ──────────
    const currentExpr = store.currentExpression
    if (currentExpr !== this._lastExpression) {
      this._lastExpression = currentExpr
      this.handleExpression(currentExpr)
    }

    // ── Keyboard fallback ─────────────────────────────────────
    if (this.wasd.up.isDown || this.wasd.space.isDown || this.cursors.up.isDown) {
      this.handleExpression('happy')
    } else if (this.wasd.attack.isDown) {
      this.handleExpression('angry')
    } else if (this.wasd.dodge.isDown) {
      this.handleExpression('surprised')
    } else if (this.wasd.shield.isDown) {
      this.handleExpression('sad')
    }

    // ── Enemy AI ──────────────────────────────────────────────
    this.updateEnemyAI(delta)

    // ── Shield position tracking ──────────────────────────────
    if (this.shieldSprite.alpha > 0) {
      this.shieldSprite.setPosition(this.player.x, this.player.y)
    }

    // ── Speed increase every 30 seconds ──────────────────────
    this.speedIncreaseTimer += delta
    if (this.speedIncreaseTimer >= 30000) {
      this.speedIncreaseTimer = 0
      store.updateEnemy({ speed: store.enemy.speed + 0.1 })
    }

    // ── Clean up off-screen projectiles ───────────────────────
    const { width } = this.scale
    this.enemyProjectiles.getChildren().forEach((p) => {
      if (p.x < -20 || p.x > width + 20) p.destroy()
    })
    this.playerProjectiles.getChildren().forEach((p) => {
      if (p.x > width + 20 || p.x < -20) p.destroy()
    })
  }

  // ─────────────────────────────────────────────────────────────
  // DESTROY
  // ─────────────────────────────────────────────────────────────
  destroy() {
    if (this.audio) this.audio.destroy()
    super.destroy()
  }
}

/**
 * Create and return a Phaser game instance.
 */
export function createGame(containerId) {
  const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 450,
    parent: containerId,
    backgroundColor: '#050510',
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 600 },
        debug: false,
      },
    },
    scene: [FighterScene],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
  }

  return new Phaser.Game(config)
}
