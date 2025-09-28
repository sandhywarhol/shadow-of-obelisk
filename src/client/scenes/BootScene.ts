import Phaser from 'phaser'

/**
 * BootScene - Scene untuk loading dan inisialisasi awal
 * Menangani loading assets dan setup global
 */
export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload() {
    console.log('🚀 [BOOT] Starting game initialization...')
    
    // Load background awal untuk loading screen
    this.load.image('background_awal', '/assets/map/background awal.png')
    console.log('📁 Loading background awal: /assets/map/background awal.png')
  }

  create() {
    console.log('✅ [BOOT] Boot scene created')
    
    // Setup global animations (disabled - using new system)
    this.setupGlobalAnimations()
    
    // Create loading screen
    this.createLoadingBar()
    
    // Start login scene after a short delay
    this.time.delayedCall(2000, () => {
      console.log('🔄 [BOOT] Transitioning to LoginScene...')
      this.scene.start('LoginScene')
    })
  }

  /**
   * Setup global animations - DISABLED karena menggunakan sistem animasi baru
   * Animasi sekarang dikelola oleh SamuraiAnimations dan RoninAnimations
   */
  private setupGlobalAnimations() {
    console.log('🎬 [BOOT] Global animations disabled - using new animation system')
    console.log('✅ [BOOT] Animation system ready (managed by character animation classes)')
  }

  private createLoadingBar() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    console.log('🎨 Creating loading screen with background...');
    
    // Check if background awal exists
    if (this.textures.exists('background_awal')) {
      console.log('✅ Background awal texture found');
      // Create background image that fills the screen
      const backgroundImage = this.add.image(width / 2, height / 2, 'background_awal')
        .setOrigin(0.5)
        .setDepth(0) // Background layer
      
      // Scale background to fit screen (smaller scale)
      const scaleX = width / backgroundImage.width
      const scaleY = height / backgroundImage.height
      const scale = Math.min(scaleX, scaleY) * 0.8 // Use min and reduce by 20%
      backgroundImage.setScale(scale)
      
      console.log('✅ Background awal created and scaled to fit screen');
    } else {
      console.error('❌ Background awal texture not found!');
      // Fallback to solid background
      this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a1a)
    }
    
    // No loading box, no text overlay - just clean background
    console.log('✅ Loading screen ready (clean background only)');
  }
}
