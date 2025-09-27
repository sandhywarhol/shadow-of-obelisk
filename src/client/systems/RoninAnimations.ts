/**
 * RoninAnimations - Sistem animasi untuk musuh Ronin
 * State machine: Idle (idle.png) → Attack (attack1.png → attack2.png) → kembali ke Idle
 */

import Phaser from 'phaser'

export class RoninAnimations {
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
      if (animation.key === 'ronin_attack') {
        console.log('✅ Attack animation completed, returning to idle')
        this.returnToIdle()
      }
    })
  }

  /**
   * Membuat semua animasi ronin
   */
  private createAnimations() {
    console.log('🎬 Creating Ronin animations...')

    // Animasi Idle - hanya menggunakan idle.png, static
    this.createIdleAnimation()

    // Animasi Attack - idle.png → attack1.png → attack2.png → idle.png
    this.createAttackAnimation()

    // Animasi Walk - untuk pergerakan
    this.createWalkAnimation()

    // Animasi Block
    this.createBlockAnimation()

    console.log('✅ Ronin animations created successfully')
  }

  /**
   * Animasi Idle - hanya menggunakan idle.png, tidak ada gerakan
   */
  private createIdleAnimation() {
    const frames = [
      { key: 'idle', frame: 0 } // Hanya frame idle.png
    ]

    this.scene.anims.create({
      key: 'ronin_idle',
      frames: frames,
      frameRate: 1, // 1 FPS untuk tetap diam
      repeat: -1 // Loop forever untuk state idle
    })

    console.log('✅ Ronin idle animation created (static idle.png)')
  }

  /**
   * Animasi Attack - idle.png → attack1.png → attack2.png → idle.png
   */
  private createAttackAnimation() {
    const frames = [
      { key: 'idle', frame: 0 }, // Frame idle
      { key: 'attack1', frame: 0 }, // Frame attack1
      { key: 'attack2', frame: 0 }, // Frame attack2
      { key: 'idle', frame: 0 } // Kembali ke idle
    ]

    this.scene.anims.create({
      key: 'ronin_attack',
      frames: frames,
      frameRate: 8, // 8 FPS untuk animasi attack
      repeat: 0, // Tidak repeat, sekali saja
      duration: 1000 // Total durasi 1 detik
    })

    console.log('✅ Ronin attack animation created (idle → attack1 → attack2 → idle)')
  }

  /**
   * Animasi Walk - untuk pergerakan
   */
  private createWalkAnimation() {
    const frames = [
      { key: 'idle', frame: 0 },
      { key: 'attack1', frame: 0 },
      { key: 'attack2', frame: 0 }
    ]

    this.scene.anims.create({
      key: 'ronin_walk',
      frames: frames,
      frameRate: 6,
      repeat: -1
    })

    console.log('✅ Ronin walk animation created')
  }

  /**
   * Animasi Block
   */
  private createBlockAnimation() {
    const frames = [
      { key: 'idle', frame: 0 },
      { key: 'attack1', frame: 0 },
      { key: 'idle', frame: 0 }
    ]

    this.scene.anims.create({
      key: 'ronin_block',
      frames: frames,
      frameRate: 8,
      repeat: 0
    })

    console.log('✅ Ronin block animation created')
  }

  /**
   * Memainkan animasi dengan state machine
   */
  playAnimation(sprite: Phaser.GameObjects.Sprite, animationKey: string): boolean {
    if (!sprite || !sprite.anims) {
      console.warn('Ronin sprite not ready for animation')
      return false
    }

    // Set sprite reference jika belum ada
    if (!this.sprite) {
      this.setSprite(sprite)
    }

    const fullKey = `ronin_${animationKey}`
    
    if (!this.scene.anims.exists(fullKey)) {
      console.warn(`Animation ${fullKey} does not exist`)
      return false
    }

    // Update state
    if (animationKey === 'attack') {
      this.currentState = 'attacking'
      console.log(`🎬 Playing ronin attack animation: ${fullKey} (State: ${this.currentState})`)
    } else if (animationKey === 'idle') {
      this.currentState = 'idle'
      console.log(`🎬 Playing ronin idle animation: ${fullKey} (State: ${this.currentState})`)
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
    
    // Set texture ke idle.png
    this.sprite.setTexture('idle')
    
    console.log('✅ Ronin returned to idle state (static idle.png)')
  }

  /**
   * Memaksa kembali ke idle state
   */
  forceIdleState() {
    if (!this.sprite) return

    console.log('🔄 Force returning to idle state')
    this.currentState = 'idle'
    this.sprite.anims.stop()
    this.sprite.setTexture('idle')
    console.log('✅ Ronin forced to idle state')
  }

  /**
   * Menghentikan animasi dan kembali ke idle
   */
  stopAnimation(sprite: Phaser.GameObjects.Sprite) {
    if (!sprite || !sprite.anims) return

    console.log('⏹️ Stopping ronin animation, returning to idle')
    sprite.anims.stop()
    this.forceIdleState()
  }

  /**
   * Memastikan sprite dalam state idle
   */
  ensureIdleState(sprite: Phaser.GameObjects.Sprite) {
    if (this.currentState !== 'idle') {
      console.log('🔄 Ensuring ronin is in idle state')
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
  createAttackEffect(scene: Phaser.Scene, x: number, y: number, attackType: 'basic' | 'special' = 'basic') {
    const effectColor = attackType === 'special' ? 0xaa0000 : 0xff4444
    const effectSize = attackType === 'special' ? 40 : 25
    const effectDuration = attackType === 'special' ? 500 : 300

    const slash = scene.add.circle(x, y, effectSize, effectColor, 0.8)
      .setScale(0.1)
      .setDepth(20)
    
    scene.tweens.add({
      targets: slash,
      scaleX: 1.8,
      scaleY: 1.8,
      alpha: 0,
      duration: effectDuration,
      ease: 'Power2',
      onComplete: () => slash.destroy()
    })

    const shakeIntensity = attackType === 'special' ? 0.02 : 0.01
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
   * Efek return - kembali ke idle setelah selesai
   */
  createReturnEffect(scene: Phaser.Scene, sprite: Phaser.GameObjects.Sprite, originalX: number, originalY: number, callback?: () => void) {
    console.log(`🔄 Ronin returning to position: (${originalX}, ${originalY})`)
    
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
        console.log(`✅ Ronin returned to position: (${sprite.x}, ${sprite.y})`)
        
        scene.tweens.add({
          targets: sprite,
          alpha: 1,
          duration: 200,
          ease: 'Power2',
          onComplete: () => {
            console.log('✅ Ronin return effect completed, ensuring idle state')
            // Pastikan kembali ke idle state
            this.forceIdleState()
            if (callback) callback()
          }
        })
      }
    })
  }

  /**
   * Efek hurt
   */
  createHurtEffect(scene: Phaser.Scene, sprite: Phaser.GameObjects.Sprite) {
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
    
    // Knockback effect - mundur sedikit ke belakang (sama dengan Samurai)
    const currentX = sprite.x
    const currentY = sprite.y
    const knockbackX = currentX + 80 // Mundur 80 pixel ke belakang (sama dengan Samurai)
    const knockbackY = currentY
    
    scene.tweens.add({
      targets: sprite,
      x: knockbackX,
      y: knockbackY,
      duration: 200,
      ease: 'Power2.easeOut',
      onComplete: () => {
        // Kembali ke posisi awal setelah knockback
        scene.time.delayedCall(200, () => {
          const roninOriginalX = scene.cameras.main.width * 0.7 // Posisi awal Ronin
          const roninOriginalY = scene.cameras.main.height / 2 + 50
          this.createReturnEffect(scene, sprite, roninOriginalX, roninOriginalY, () => {
            console.log('✅ Ronin returned to position after knockback')
            this.ensureIdleState(sprite)
          })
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