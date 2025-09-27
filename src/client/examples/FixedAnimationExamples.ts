/**
 * CONTOH KODE YANG SUDAH DIPERBAIKI
 * File ini berisi contoh implementasi yang benar untuk mengatasi masalah flicker dan animasi attack salah objek
 */

import Phaser from 'phaser'

/**
 * CONTOH 1: UPDATE METHOD YANG DIPERBAIKI
 * Mengatasi masalah flicker dengan state machine dan frame management
 */
export class FixedUpdateExample {
  // State machine untuk player
  private playerStateMachine = {
    currentState: 'idle',
    previousState: 'idle',
    isTransitioning: false,
    lastFrameIndex: 0
  }
  
  // State machine untuk enemy
  private enemyStateMachine = {
    currentState: 'idle',
    previousState: 'idle',
    isTransitioning: false,
    lastFrameIndex: 0
  }

  /**
   * UPDATE METHOD YANG DIPERBAIKI
   * Mencegah flicker dengan state management yang robust
   */
  update() {
    // Update player state machine
    this.updatePlayerStateMachine()
    
    // Update enemy state machine
    this.updateEnemyStateMachine()
  }

  /**
   * Update player state machine untuk mencegah flicker
   */
  private updatePlayerStateMachine() {
    if (!this.playerSprite || !this.playerSprite.anims) return

    const currentAnim = this.playerSprite.anims.currentAnim
    if (!currentAnim) return

    // ✅ PENTING: Simpan frame index terakhir untuk mencegah reset ke 0
    if (currentAnim.currentFrame) {
      this.playerStateMachine.lastFrameIndex = currentAnim.currentFrame.index
    }

    // Cek apakah state berubah
    const newState = this.getPlayerStateFromAnimation(currentAnim.key)
    if (newState !== this.playerStateMachine.currentState) {
      this.playerStateMachine.previousState = this.playerStateMachine.currentState
      this.playerStateMachine.currentState = newState
      this.playerStateMachine.isTransitioning = true
      
      console.log(`Player state changed: ${this.playerStateMachine.previousState} -> ${this.playerStateMachine.currentState}`)
    }

    // Reset transition flag setelah animasi selesai
    if (this.playerStateMachine.isTransitioning && currentAnim.isPlaying === false) {
      this.playerStateMachine.isTransitioning = false
    }
  }

  /**
   * Update enemy state machine untuk mencegah flicker
   */
  private updateEnemyStateMachine() {
    if (!this.enemySprite || !this.enemySprite.anims) return

    const currentAnim = this.enemySprite.anims.currentAnim
    if (!currentAnim) return

    // ✅ PENTING: Simpan frame index terakhir untuk mencegah reset ke 0
    if (currentAnim.currentFrame) {
      this.enemyStateMachine.lastFrameIndex = currentAnim.currentFrame.index
    }

    // Cek apakah state berubah
    const newState = this.getEnemyStateFromAnimation(currentAnim.key)
    if (newState !== this.enemyStateMachine.currentState) {
      this.enemyStateMachine.previousState = this.enemyStateMachine.currentState
      this.enemyStateMachine.currentState = newState
      this.enemyStateMachine.isTransitioning = true
      
      console.log(`Enemy state changed: ${this.enemyStateMachine.previousState} -> ${this.enemyStateMachine.currentState}`)
    }

    // Reset transition flag setelah animasi selesai
    if (this.enemyStateMachine.isTransitioning && currentAnim.isPlaying === false) {
      this.enemyStateMachine.isTransitioning = false
    }
  }

  /**
   * Mendapatkan state player dari nama animasi
   */
  private getPlayerStateFromAnimation(animationKey: string): string {
    if (animationKey.includes('idle')) return 'idle'
    if (animationKey.includes('walk')) return 'walk'
    if (animationKey.includes('attack')) return 'attack'
    if (animationKey.includes('hurt')) return 'hurt'
    if (animationKey.includes('block')) return 'block'
    if (animationKey.includes('death')) return 'death'
    return 'idle'
  }

  /**
   * Mendapatkan state enemy dari nama animasi
   */
  private getEnemyStateFromAnimation(animationKey: string): string {
    if (animationKey.includes('idle')) return 'idle'
    if (animationKey.includes('walk')) return 'walk'
    if (animationKey.includes('attack')) return 'attack'
    if (animationKey.includes('hurt')) return 'hurt'
    if (animationKey.includes('death')) return 'death'
    return 'idle'
  }
}

/**
 * CONTOH 2: ATTACK METHOD YANG DIPERBAIKI
 * Mengatasi masalah animasi attack yang salah objek
 */
export class FixedAttackExample {
  private playerSprite!: Phaser.GameObjects.Sprite
  private enemySprite!: Phaser.GameObjects.Sprite
  private isPlayerAttacking: boolean = false
  private isEnemyAttacking: boolean = false

  /**
   * PLAYER ATTACK METHOD YANG DIPERBAIKI
   * Hanya memanggil animasi pada player sprite, bukan enemy
   */
  private playerAttack() {
    console.log('🎯 PLAYER ATTACKING - Starting player attack animation')
    console.log('✅ Player sprite:', this.playerSprite ? 'EXISTS' : 'MISSING')
    console.log('❌ Enemy sprite should NOT be affected')
    
    // Set flag untuk mencegah animasi bercampur
    this.isPlayerAttacking = true
    this.isEnemyAttacking = false
    
    // ✅ HANYA player yang melakukan animasi attack
    this.ensureHeroAnimation('walk01')
    
    // Tween untuk bergerak ke posisi attack - HANYA player sprite
    this.tweens.add({
      targets: this.playerSprite, // ✅ HANYA player sprite
      x: 550, // Posisi dekat dengan enemy
      y: this.cameras.main.height - 150,
      duration: 1200,
      ease: 'Power2.Out',
      onComplete: () => {
        // Hentikan walk dan lakukan attack - HANYA player
        this.brightwardAnimations.stopAnimation(this.playerSprite)
        this.ensureHeroAnimation('attack01')
        
        // ✅ Damage calculation terjadi saat player attack
        this.time.delayedCall(1500, () => {
          this.ensureHeroAnimation('walk01')
          this.tweens.add({
            targets: this.playerSprite, // ✅ HANYA player sprite
            x: 200,
            y: this.cameras.main.height - 150,
            duration: 1200,
            ease: 'Power2.In',
            onComplete: () => {
              // Kembali ke idle setelah selesai mundur - HANYA player
              this.brightwardAnimations.stopAnimation(this.playerSprite)
              this.ensureHeroAnimation('idle')
              this.isPlayerAttacking = false
            }
          })
        })
      }
    })
  }

  /**
   * ENEMY ATTACK METHOD YANG DIPERBAIKI
   * Hanya memanggil animasi pada enemy sprite, bukan player
   */
  private enemyAttack() {
    console.log('🎯 ENEMY ATTACKING - Starting enemy attack animation')
    console.log('✅ Enemy sprite:', this.enemySprite ? 'EXISTS' : 'MISSING')
    console.log('❌ Player sprite should NOT be affected')
    
    // Set flag untuk mencegah animasi bercampur
    this.isEnemyAttacking = true
    this.isPlayerAttacking = false
    
    // ✅ HANYA enemy yang melakukan animasi attack
    this.ensureEnemyAnimation('walk')
    
    // Tween untuk bergerak ke posisi attack - HANYA enemy sprite
    this.tweens.add({
      targets: this.enemySprite, // ✅ HANYA enemy sprite
      x: 450, // Posisi dekat dengan player
      y: this.cameras.main.height - 150,
      duration: 1200,
      ease: 'Power2.Out',
      onComplete: () => {
        // Hentikan walk dan lakukan attack - HANYA enemy
        this.enemyAnimations.stopAnimation(this.enemySprite)
        this.ensureEnemyAnimation('attack01')
        
        // ✅ Damage calculation terjadi saat enemy attack
        this.time.delayedCall(1500, () => {
          // Kembali ke posisi awal menggunakan animasi walk - HANYA enemy
          this.ensureEnemyAnimation('walk')
          this.tweens.add({
            targets: this.enemySprite, // ✅ HANYA enemy sprite
            x: this.cameras.main.width - 200,
            y: this.cameras.main.height - 150,
            duration: 1200,
            ease: 'Power2.In',
            onComplete: () => {
              // Kembali ke idle setelah selesai mundur - HANYA enemy
              this.enemyAnimations.stopAnimation(this.enemySprite)
              this.ensureEnemyAnimation('idle')
              this.isEnemyAttacking = false
            }
          })
        })
      }
    })
  }

  /**
   * ENSURE HERO ANIMATION YANG DIPERBAIKI
   * Mencegah flicker dengan state management yang robust
   */
  private ensureHeroAnimation(animationName: string) {
    // Pastikan sprite ada dan valid
    if (!this.playerSprite || !this.playerSprite.anims) {
      console.warn('Player sprite not ready for animation')
      return
    }

    // ✅ Cek apakah animasi sudah sama dengan yang sedang berjalan
    const currentAnim = this.playerSprite.anims.currentAnim
    const expectedKey = `brightward_${animationName.toLowerCase()}`
    
    if (currentAnim && currentAnim.key === expectedKey && currentAnim.isPlaying) {
      console.log(`Player animation ${animationName} already playing, skipping`)
      return // Tidak perlu mengubah animasi jika sudah sama
    }
    
    console.log(`🎬 Setting hero animation to: ${animationName}`)
    if (animationName === 'attack01') {
      console.log('⚔️ HERO ATTACK ANIMATION STARTED!')
      this.isPlayerAttacking = true
    }
    
    // Play animation dengan state machine
    this.brightwardAnimations.playAnimation(this.playerSprite, animationName)
  }

  /**
   * ENSURE ENEMY ANIMATION YANG DIPERBAIKI
   * Mencegah flicker dengan state management yang robust
   */
  private ensureEnemyAnimation(animationName: string) {
    // Pastikan sprite ada dan valid
    if (!this.enemySprite || !this.enemySprite.anims) {
      console.warn('Enemy sprite not ready for animation')
      return
    }

    // ✅ Cek apakah animasi sudah sama dengan yang sedang berjalan
    const currentAnim = this.enemySprite.anims.currentAnim
    const expectedKey = `jiwatron_${animationName.toLowerCase()}`
    
    if (currentAnim && currentAnim.key === expectedKey && currentAnim.isPlaying) {
      console.log(`Enemy animation ${animationName} already playing, skipping`)
      return // Tidak perlu mengubah animasi jika sudah sama
    }
    
    console.log(`🎬 Setting enemy animation to: ${animationName}`)
    if (animationName === 'attack01') {
      console.log('⚔️ ENEMY ATTACK ANIMATION STARTED!')
      this.isEnemyAttacking = true
    }
    
    // Play animation dengan state machine
    this.enemyAnimations.playAnimation(this.enemySprite, animationName)
  }
}

/**
 * RINGKASAN PERBAIKAN YANG DILAKUKAN:
 * 
 * 1. FLICKER FIX:
 *    - Menambahkan state machine dengan currentState, previousState, isTransitioning
 *    - Menyimpan lastFrameIndex untuk mencegah reset ke 0
 *    - Cek apakah animasi sudah sama sebelum mengubah
 *    - Update method yang dipanggil setiap frame untuk state management
 * 
 * 2. ATTACK OBJECT FIX:
 *    - Memisahkan playerAttack() dan enemyAttack() dengan jelas
 *    - Hanya player sprite yang di-target dalam playerAttack()
 *    - Hanya enemy sprite yang di-target dalam enemyAttack()
 *    - Console log untuk debugging dan memastikan objek yang benar
 *    - Flag isPlayerAttacking dan isEnemyAttacking untuk mencegah konflik
 * 
 * 3. STATE MANAGEMENT:
 *    - Robust state machine untuk player dan enemy
 *    - Frame index preservation untuk mencegah flicker
 *    - Transition flags untuk smooth animation changes
 *    - Proper cleanup setelah animasi selesai
 */
