/**
 * SamuraiAnimations - Sistem animasi untuk karakter Samurai
 * State machine: Idle (idle.png) → Attack (skill 1→2→3) → kembali ke Idle
 */

import Phaser from 'phaser'

export class SamuraiAnimations {
  private scene: Phaser.Scene
  private currentState: 'idle' | 'attacking' = 'idle'
  private sprite: Phaser.GameObjects.Sprite | null = null

  constructor(scene: Phaser.Scene) {
    this.scene = scene
    this.createAnimations()
  }

  /**
   * Set sprite reference untuk event handling
   */
  setSprite(sprite: Phaser.GameObjects.Sprite) {
    this.sprite = sprite
    this.setupEventListeners()
  }

  /**
   * Setup event listeners untuk animasi
   */
  private setupEventListeners() {
    if (!this.sprite) return

    // Listen for animation complete event
    this.sprite.on('animationcomplete', (animation: Phaser.Animations.Animation) => {
      if (animation.key === 'samurai_basic_attack' || 
          animation.key === 'samurai_special_attack' || 
          animation.key === 'samurai_ultimate_attack') {
        console.log('✅ Samurai attack animation completed, returning to idle')
        this.returnToIdle()
      }
    })
  }

  /**
   * Membuat semua animasi samurai
   */
  private createAnimations() {
    console.log('🎬 Creating Samurai animations...')

    // Animasi Idle - hanya menggunakan idle.png, static
    this.createIdleAnimation()

    // Animasi Basic Attack - idle.png → skill 1 → idle.png
    this.createBasicAttackAnimation()

    // Animasi Special Attack - idle.png → skill 1 → skill 2 → idle.png
    this.createSpecialAttackAnimation()

    // Animasi Ultimate Attack - idle.png → skill 1 → skill 2 → skill 3 → idle.png
    this.createUltimateAttackAnimation()

    // Animasi Walk - untuk pergerakan
    this.createWalkAnimation()

    // Animasi Block
    this.createBlockAnimation()

    console.log('✅ Samurai animations created successfully')
  }

  /**
   * Animasi Idle - hanya menggunakan samurai_idle.png, tidak ada gerakan
   */
  private createIdleAnimation() {
    const frames = [
      { key: 'samurai_idle', frame: 0 } // Hanya frame samurai_idle.png
    ]

    this.scene.anims.create({
      key: 'samurai_idle',
      frames: frames,
      frameRate: 1, // 1 FPS untuk tetap diam
      repeat: -1 // Loop forever untuk state idle
    })

    console.log('✅ Samurai idle animation created (static samurai_idle.png)')
  }

  /**
   * Animasi Basic Attack - samurai_idle.png → skill 1 → skill 3 → samurai_idle.png
   */
  private createBasicAttackAnimation() {
    const frames = [
      { key: 'samurai_idle', frame: 0 }, // Frame idle
      { key: 'samurai_skill_1', frame: 0 }, // Frame skill 1
      { key: 'samurai_skill_3', frame: 0 }, // Frame skill 3
      { key: 'samurai_idle', frame: 0 } // Kembali ke idle
    ]

    this.scene.anims.create({
      key: 'samurai_basic_attack',
      frames: frames,
      frameRate: 8, // 8 FPS untuk animasi attack
      repeat: 0, // Tidak repeat, sekali saja
      duration: 1000 // Total durasi 1 detik
    })

    console.log('✅ Samurai basic attack animation created (samurai_idle → skill 1 → skill 3 → samurai_idle)')
  }

  /**
   * Animasi Special Attack - samurai_idle.png → skill 2 → skill 3 → samurai_idle.png
   */
  private createSpecialAttackAnimation() {
    const frames = [
      { key: 'samurai_idle', frame: 0 }, // Frame idle
      { key: 'samurai_skill_2', frame: 0 }, // Frame skill 2
      { key: 'samurai_skill_3', frame: 0 }, // Frame skill 3
      { key: 'samurai_idle', frame: 0 } // Kembali ke idle
    ]

    this.scene.anims.create({
      key: 'samurai_special_attack',
      frames: frames,
      frameRate: 8, // 8 FPS untuk animasi attack
      repeat: 0, // Tidak repeat, sekali saja
      duration: 1000 // Total durasi 1 detik
    })

    console.log('✅ Samurai special attack animation created (samurai_idle → skill 2 → skill 3 → samurai_idle)')
  }

  /**
   * Animasi Ultimate Attack - samurai_idle.png → skill 1 → skill 2 → skill 3 → samurai_idle.png
   * (Tetap sama seperti sebelumnya - menggunakan semua skill secara berurutan)
   */
  private createUltimateAttackAnimation() {
    const frames = [
      { key: 'samurai_idle', frame: 0 }, // Frame idle
      { key: 'samurai_skill_1', frame: 0 }, // Frame skill 1
      { key: 'samurai_skill_2', frame: 0 }, // Frame skill 2
      { key: 'samurai_skill_3', frame: 0 }, // Frame skill 3
      { key: 'samurai_idle', frame: 0 } // Kembali ke idle
    ]

    this.scene.anims.create({
      key: 'samurai_ultimate_attack',
      frames: frames,
      frameRate: 8, // 8 FPS untuk animasi attack
      repeat: 0, // Tidak repeat, sekali saja
      duration: 1200 // Total durasi 1.2 detik
    })

    console.log('✅ Samurai ultimate attack animation created (samurai_idle → skill 1 → skill 2 → skill 3 → samurai_idle)')
  }

  /**
   * Animasi Walk - untuk pergerakan
   */
  private createWalkAnimation() {
    const frames = [
      { key: 'samurai_idle', frame: 0 },
      { key: 'samurai_skill_1', frame: 0 },
      { key: 'samurai_skill_2', frame: 0 }
    ]

    this.scene.anims.create({
      key: 'samurai_walk',
      frames: frames,
      frameRate: 6,
      repeat: -1
    })

    console.log('✅ Samurai walk animation created')
  }

  /**
   * Animasi Block
   */
  private createBlockAnimation() {
    const frames = [
      { key: 'samurai_idle', frame: 0 },
      { key: 'samurai_skill_1', frame: 0 },
      { key: 'samurai_idle', frame: 0 }
    ]

    this.scene.anims.create({
      key: 'samurai_block',
      frames: frames,
      frameRate: 8,
      repeat: 0
    })

    console.log('✅ Samurai block animation created')
  }

  /**
   * Memainkan animasi dengan state machine
   */
  playAnimation(sprite: Phaser.GameObjects.Sprite, animationKey: string): boolean {
    if (!sprite || !sprite.anims) {
      console.warn('Samurai sprite not ready for animation')
      return false
    }

    // Set sprite reference jika belum ada
    if (!this.sprite) {
      this.setSprite(sprite)
    }

    const fullKey = `samurai_${animationKey}`
    
    if (!this.scene.anims.exists(fullKey)) {
      console.warn(`Animation ${fullKey} does not exist`)
      return false
    }

    // Update state
    if (animationKey === 'basic_attack' || animationKey === 'special_attack' || animationKey === 'ultimate_attack') {
      this.currentState = 'attacking'
      console.log(`🎬 Playing samurai attack animation: ${fullKey} (State: ${this.currentState})`)
    } else if (animationKey === 'idle') {
      this.currentState = 'idle'
      console.log(`🎬 Playing samurai idle animation: ${fullKey} (State: ${this.currentState})`)
    }

    sprite.play(fullKey)
    return true
  }

  /**
   * Kembali ke state idle
   */
  private returnToIdle() {
    if (!this.sprite) return

    console.log('🔄 Returning to idle state')
    this.currentState = 'idle'
    
    // Stop current animation
    this.sprite.anims.stop()
    
    // Set texture ke samurai_idle.png
    this.sprite.setTexture('samurai_idle')
    
    console.log('✅ Samurai returned to idle state (static samurai_idle.png)')
  }

  /**
   * Memaksa kembali ke idle state
   */
  forceIdleState() {
    if (!this.sprite) return

    console.log('🔄 Force returning to idle state')
    this.currentState = 'idle'
    this.sprite.anims.stop()
    this.sprite.setTexture('samurai_idle')
    console.log('✅ Samurai forced to idle state')
  }

  /**
   * Menghentikan animasi dan kembali ke idle
   */
  stopAnimation(sprite: Phaser.GameObjects.Sprite) {
    if (!sprite || !sprite.anims) return

    console.log('⏹️ Stopping samurai animation, returning to idle')
    sprite.anims.stop()
    this.forceIdleState()
  }

  /**
   * Memastikan sprite dalam state idle
   */
  ensureIdleState(sprite: Phaser.GameObjects.Sprite) {
    if (this.currentState !== 'idle') {
      console.log('🔄 Ensuring samurai is in idle state')
      this.forceIdleState()
    }
  }

  /**
   * Mendapatkan state saat ini
   */
  getCurrentState(): 'idle' | 'attacking' {
    return this.currentState
  }

  /**
   * Membuat efek attack
   */
  createAttackEffect(scene: Phaser.Scene, x: number, y: number, attackType: 'basic' | 'special' | 'ultimate') {
    let effectColor: number
    let effectSize: number
    let effectDuration: number

    switch (attackType) {
      case 'basic':
        effectColor = 0xffffff // Putih untuk basic attack
        effectSize = 30
        effectDuration = 300
        break
      case 'special':
        effectColor = 0xff6600 // Orange untuk special attack
        effectSize = 50
        effectDuration = 500
        break
      case 'ultimate':
        effectColor = 0xff0000 // Merah untuk ultimate attack
        effectSize = 80
        effectDuration = 800
        break
    }

    const slash = scene.add.circle(x, y, effectSize, effectColor, 0.8)
      .setScale(0.1)
      .setDepth(20)
    
    scene.tweens.add({
      targets: slash,
      scaleX: 2,
      scaleY: 2,
      alpha: 0,
      duration: effectDuration,
      ease: 'Power2',
      onComplete: () => slash.destroy()
    })

    const shakeIntensity = attackType === 'ultimate' ? 0.03 : attackType === 'special' ? 0.02 : 0.01
    scene.cameras.main.shake(effectDuration, shakeIntensity)
  }

  /**
   * Efek teleport (tanpa animasi walk)
   */
  createTeleportEffect(scene: Phaser.Scene, sprite: Phaser.GameObjects.Sprite, targetX: number, targetY: number, callback?: () => void) {
    // Langsung ke idle state tanpa animasi walk
    this.forceIdleState()
    
    scene.tweens.add({
      targets: sprite,
      alpha: 0,
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        sprite.x = targetX
        sprite.y = targetY
        
        scene.tweens.add({
          targets: sprite,
          alpha: 1,
          duration: 200,
          ease: 'Power2',
          onComplete: callback
        })
      }
    })
  }

  /**
   * Efek return - kembali ke idle setelah selesai (tanpa animasi walk)
   */
  createReturnEffect(scene: Phaser.Scene, sprite: Phaser.GameObjects.Sprite, originalX: number, originalY: number, callback?: () => void) {
    console.log(`🔄 Samurai returning to position: (${originalX}, ${originalY})`)
    
    // Langsung ke idle state tanpa animasi walk
    this.forceIdleState()
    
    scene.tweens.add({
      targets: sprite,
      alpha: 0,
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        sprite.x = originalX
        sprite.y = originalY
        console.log(`✅ Samurai returned to position: (${sprite.x}, ${sprite.y})`)
        
        scene.tweens.add({
          targets: sprite,
          alpha: 1,
          duration: 200,
          ease: 'Power2',
          onComplete: () => {
            console.log('✅ Samurai return effect completed, ensuring idle state')
            // Pastikan kembali ke idle state
            this.forceIdleState()
            if (callback) callback()
          }
        })
      }
    })
  }

  /**
   * Efek dodge
   */
  createDodgeEffect(scene: Phaser.Scene, sprite: Phaser.GameObjects.Sprite) {
    scene.tweens.add({
      targets: sprite,
      alpha: 0.3,
      duration: 200,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        sprite.setAlpha(1)
      }
    })
    
    const dodgeText = scene.add.text(sprite.x, sprite.y - 50, 'DODGE!', {
      fontSize: '20px',
      color: '#00ff00',
      fontFamily: 'Arial',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(25)
    
    scene.tweens.add({
      targets: dodgeText,
      y: dodgeText.y - 30,
      alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => dodgeText.destroy()
    })
  }

  /**
   * Efek hurt untuk samurai
   */
  createHurtEffect(scene: Phaser.Scene, sprite: Phaser.GameObjects.Sprite) {
    // Flash merah effect pada sprite samurai
    scene.tweens.add({
      targets: sprite,
      tint: 0xff0000,
      duration: 100,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        sprite.clearTint()
      }
    })
    
    // Shake effect (tetap ada untuk feedback visual)
    scene.tweens.add({
      targets: sprite,
      x: sprite.x - 5,
      duration: 50,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        // Reset position
        sprite.x = 200
      }
    })
  }

  /**
   * Efek block
   */
  createBlockEffect(scene: Phaser.Scene, sprite: Phaser.GameObjects.Sprite) {
    this.playAnimation(sprite, 'block')
    
    const shield = scene.add.circle(sprite.x, sprite.y, 40, 0x00ffff, 0.6)
      .setDepth(15)
      .setScale(0.1)
    
    scene.tweens.add({
      targets: shield,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 500,
      ease: 'Power2',
      onComplete: () => shield.destroy()
    })
    
    const blockText = scene.add.text(sprite.x, sprite.y - 50, 'BLOCK!', {
      fontSize: '20px',
      color: '#00ffff',
      fontFamily: 'Arial',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(25)
    
    scene.tweens.add({
      targets: blockText,
      y: blockText.y - 30,
      alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => blockText.destroy()
    })
  }
}