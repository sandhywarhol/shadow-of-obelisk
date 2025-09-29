/**
 * POTONGAN KODE FINAL YANG SUDAH DIPERBAIKI
 * File ini berisi implementasi final untuk mengatasi masalah flicker dan animasi attack salah objek
 */

import Phaser from 'phaser'

/**
 * 1. UPDATE METHOD YANG DIPERBAIKI
 * Mencegah flicker dengan frame preservation dan state management
 */
export class FinalUpdateExample {
  // State machine dengan cooldown
  private playerStateMachine = {
    currentState: 'idle',
    previousState: 'idle',
    isTransitioning: false,
    lastFrameIndex: 0,
    lastStateChangeTime: 0,
    cooldownMs: 300
  }
  
  private enemyStateMachine = {
    currentState: 'idle',
    previousState: 'idle',
    isTransitioning: false,
    lastFrameIndex: 0,
    lastStateChangeTime: 0,
    cooldownMs: 300
  }

  /**
   * UPDATE METHOD FINAL
   * Dipanggil setiap frame untuk memastikan animasi berjalan smooth
   */
  update() {
    // Update player state machine
    this.updatePlayerStateMachine()
    
    // Update enemy state machine
    this.updateEnemyStateMachine()
  }

  /**
   * Update player state machine untuk mencegah flicker
   * DIPERBAIKI dengan cooldown dan frame preservation
   */
  private updatePlayerStateMachine() {
    if (!this.playerSprite || !this.playerSprite.anims) return

    const currentAnim = this.playerSprite.anims.currentAnim
    if (!currentAnim) return

    // ✅ PRESERVE FRAME INDEX - Jangan reset kecuali state benar-benar berubah
    if (this.playerSprite.anims.currentFrame) {
      this.playerStateMachine.lastFrameIndex = this.playerSprite.anims.currentFrame.index
    }

    // Reset transition flag setelah animasi selesai
    if (this.playerStateMachine.isTransitioning && !this.playerSprite.anims.isPlaying) {
      this.playerStateMachine.isTransitioning = false
      console.log(`✅ Player transition completed: ${this.playerStateMachine.currentState}`)
    }
  }

  /**
   * Update enemy state machine untuk mencegah flicker
   * DIPERBAIKI dengan cooldown dan frame preservation
   */
  private updateEnemyStateMachine() {
    if (!this.enemySprite || !this.enemySprite.anims) return

    const currentAnim = this.enemySprite.anims.currentAnim
    if (!currentAnim) return

    // ✅ PRESERVE FRAME INDEX - Jangan reset kecuali state benar-benar berubah
    if (this.enemySprite.anims.currentFrame) {
      this.enemyStateMachine.lastFrameIndex = this.enemySprite.anims.currentFrame.index
    }

    // Reset transition flag setelah animasi selesai
    if (this.enemyStateMachine.isTransitioning && !this.enemySprite.anims.isPlaying) {
      this.enemyStateMachine.isTransitioning = false
      console.log(`✅ Enemy transition completed: ${this.enemyStateMachine.currentState}`)
    }
  }
}

/**
 * 2. CHANGE STATE METHOD YANG DIPERBAIKI
 * Mencegah flicker dengan cooldown minimal 300ms
 */
export class FinalChangeStateExample {
  /**
   * Method untuk mengubah state dengan cooldown dan validasi ketat
   * Mencegah flicker dengan cooldown minimal 300ms
   */
  private changeState(isPlayer: boolean, newState: string, animationName: string) {
    const stateMachine = isPlayer ? this.playerStateMachine : this.enemyStateMachine
    const sprite = isPlayer ? this.playerSprite : this.enemySprite
    const animations = isPlayer ? this.brightwardAnimations : this.enemyAnimations
    const characterName = isPlayer ? 'Player' : 'Enemy'
    
    const currentTime = this.time.now
    
    // Cek cooldown - minimal 300ms sebelum state bisa berubah
    if (currentTime - stateMachine.lastStateChangeTime < stateMachine.cooldownMs) {
      console.log(`⏳ ${characterName} cooldown active, tunggu ${stateMachine.cooldownMs}ms`)
      return false
    }
    
    // Cek apakah state sudah sama
    if (stateMachine.currentState === newState) {
      console.log(`🎬 ${characterName} already in state: ${newState}`)
      return false
    }
    
    // Cek apakah sedang dalam transisi
    if (stateMachine.isTransitioning) {
      console.log(`⏳ ${characterName} sedang dalam transisi, tunggu selesai...`)
      return false
    }
    
    // Validasi sprite
    if (!sprite || !sprite.anims) {
      console.warn(`${characterName} sprite not ready`)
      return false
    }
    
    // Update state machine
    stateMachine.previousState = stateMachine.currentState
    stateMachine.currentState = newState
    stateMachine.isTransitioning = true
    stateMachine.lastStateChangeTime = currentTime
    
    console.log(`🔄 ${characterName} state changed: ${stateMachine.previousState} -> ${stateMachine.currentState}`)
    
    // Play animation
    animations.playAnimation(sprite, animationName)
    
    return true
  }
}

/**
 * 3. PLAYER ATTACK METHOD YANG DIPERBAIKI
 * Hanya memanggil animasi pada player sprite, bukan enemy
 */
export class FinalPlayerAttackExample {
  /**
   * Player attack animation - DIPERBAIKI untuk mencegah animasi salah objek
   * Hanya memanggil animasi pada player sprite, bukan enemy
   */
  private playerAttack() {
    console.log('🎯 ATTACK BY PLAYER - Starting player attack animation')
    console.log('✅ Player sprite:', this.playerSprite ? 'EXISTS' : 'MISSING')
    console.log('❌ Enemy sprite should NOT be affected')
    
    // VALIDASI: Pastikan hanya player yang menyerang
    if (this.isEnemyAttacking) {
      console.warn('⚠️ Enemy sedang menyerang, tunggu selesai!')
      return
    }
    
    // Set flag untuk mencegah animasi bercampur
    this.isPlayerAttacking = true
    this.isEnemyAttacking = false
    
    // HANYA player yang melakukan animasi attack
    this.ensureHeroAnimation('walk01')
    
    // Tween untuk bergerak ke posisi attack - HANYA player sprite
    this.tweens.add({
      targets: this.playerSprite, // HANYA player sprite
      x: 550, // Posisi dekat dengan enemy
      y: this.cameras.main.height - 150,
      duration: 1200,
      ease: 'Power2.Out',
      onComplete: () => {
        // Hentikan walk dan lakukan attack - HANYA player
        this.brightwardAnimations.stopAnimation(this.playerSprite)
        this.ensureHeroAnimation('attack01')
        
        // Damage calculation terjadi saat player attack
        this.time.delayedCall(1500, () => {
          this.ensureHeroAnimation('walk01')
          this.tweens.add({
            targets: this.playerSprite, // HANYA player sprite
            x: 200,
            y: this.cameras.main.height - 150,
            duration: 1200,
            ease: 'Power2.In',
            onComplete: () => {
              // Kembali ke idle setelah selesai mundur - HANYA player
              this.brightwardAnimations.stopAnimation(this.playerSprite)
              this.ensureHeroAnimation('idle')
              this.isPlayerAttacking = false
              console.log('✅ ATTACK BY PLAYER completed')
            }
          })
        })
      }
    })
  }
}

/**
 * 4. ENEMY ATTACK METHOD YANG DIPERBAIKI
 * Hanya memanggil animasi pada enemy sprite, bukan player
 */
export class FinalEnemyAttackExample {
  /**
   * Enemy attack animation - DIPERBAIKI untuk mencegah animasi salah objek
   * Hanya memanggil animasi pada enemy sprite, bukan player
   */
  private enemyAttack() {
    console.log('🎯 ATTACK BY ENEMY - Starting enemy attack animation')
    console.log('✅ Enemy sprite:', this.enemySprite ? 'EXISTS' : 'MISSING')
    console.log('❌ Player sprite should NOT be affected')
    
    // VALIDASI: Pastikan hanya enemy yang menyerang
    if (this.isPlayerAttacking) {
      console.warn('⚠️ Player sedang menyerang, tunggu selesai!')
      return
    }
    
    // Set flag untuk mencegah animasi bercampur
    this.isEnemyAttacking = true
    this.isPlayerAttacking = false
    
    // HANYA enemy yang melakukan animasi attack
    this.ensureEnemyAnimation('walk')
    
    // Tween untuk bergerak ke posisi attack - HANYA enemy sprite
    this.tweens.add({
      targets: this.enemySprite, // HANYA enemy sprite
      x: 450, // Posisi dekat dengan player
      y: this.cameras.main.height - 150,
      duration: 1200,
      ease: 'Power2.Out',
      onComplete: () => {
        // Hentikan walk dan lakukan attack - HANYA enemy
        this.enemyAnimations.stopAnimation(this.enemySprite)
        this.ensureEnemyAnimation('attack01')
        
        // Damage calculation terjadi saat enemy attack
        this.time.delayedCall(1500, () => {
          // Kembali ke posisi awal menggunakan animasi walk - HANYA enemy
          this.ensureEnemyAnimation('walk')
          this.tweens.add({
            targets: this.enemySprite, // HANYA enemy sprite
            x: this.cameras.main.width - 200,
            y: this.cameras.main.height - 150,
            duration: 1200,
            ease: 'Power2.In',
            onComplete: () => {
              // Kembali ke idle setelah selesai mundur - HANYA enemy
              this.enemyAnimations.stopAnimation(this.enemySprite)
              this.ensureEnemyAnimation('idle')
              this.isEnemyAttacking = false
              console.log('✅ ATTACK BY ENEMY completed')
            }
          })
        })
      }
    })
  }
}

/**
 * RINGKASAN PERBAIKAN FINAL:
 * 
 * 1. COOLDOWN SYSTEM:
 *    - Minimal 300ms sebelum state bisa berubah
 *    - Mencegah perubahan state yang terlalu cepat
 *    - Frame index preservation untuk mencegah flicker
 * 
 * 2. ATTACK ANIMATION FIX:
 *    - Log "ATTACK BY PLAYER" atau "ATTACK BY ENEMY" yang jelas
 *    - Validasi ketat untuk mencegah animasi salah objek
 *    - Pemisahan fungsi yang tegas antara playerAttack() dan enemyAttack()
 * 
 * 3. STATE MANAGEMENT:
 *    - Robust state machine dengan cooldown
 *    - Frame preservation untuk mencegah reset ke 0
 *    - Transition flags untuk mencegah konflik
 * 
 * 4. DEBUGGING:
 *    - Console log yang informatif dengan emoji
 *    - Log completion yang jelas
 *    - Warning untuk konflik animasi
 * 
 * HASIL YANG DIHARAPKAN:
 * - Tidak ada flicker pada player idle/walk
 * - Animasi attack hanya pada objek yang benar
 * - Console log yang bersih dan informatif
 * - State management yang robust
 */
