import Phaser from 'phaser'
// import { TurnManager } from '../systems/TurnManager' // Unused for now
import { CombatResolver } from '../systems/CombatResolver'
import { EnemyAI } from '../systems/EnemyAI'
import { SamuraiAnimations } from '../systems/SamuraiAnimations'
import { RoninAnimations } from '../systems/RoninAnimations'

interface Character {
  id: number
  name: string
  level: number
  stats: { str: number, agi: number, vit: number, int: number }
  hp: number
  maxHp: number
  mp: number
  maxMp: number
  skills: string[]
}

interface Enemy {
  id: number
  name: string
  level: number
  stats: { str: number, agi: number, vit: number, int: number }
  hp: number
  maxHp: number
  mp: number
  maxMp: number
  skills: string[]
}

/**
 * BattleScene - Scene untuk pertarungan turn-based
 * Menampilkan sistem combat dengan HP/MP bars, action buttons, dan battle log
 */
export default class BattleScene extends Phaser.Scene {
  private player!: Character
  private enemy!: Enemy
  // private turnManager!: TurnManager // Unused for now
  private combatResolver!: CombatResolver
  private enemyAI!: EnemyAI
  private samuraiAnimations!: SamuraiAnimations
  private roninAnimations!: RoninAnimations
  private isPlayerTurn: boolean = true
  private currentTurn: number = 0
  private actionTimer!: Phaser.Time.TimerEvent
  private actionButtons: Phaser.GameObjects.Image[] = []
  private turnText!: Phaser.GameObjects.Text
  private countdownText!: Phaser.GameObjects.Text
  // Player defense is now automatic
  // Dodge and block are now automatic mechanics
  private isAutoBattle: boolean = false
  private isPlayerActionCompleted: boolean = false
  private isUltimateCutsceneActive: boolean = false
  private isSpecialCutsceneActive: boolean = false
  
  // Cooldown system
  // Basic attack: No cooldown (can be used anytime)
  // Special attack: 3 turn cooldown
  // Ultimate attack: 5 turn cooldown
  private skillCooldowns: { [key: string]: number } = {
    'special_attack': 0,
    'ultimate_attack': 0
  }

  constructor() {
    super({ key: 'BattleScene' })
  }

  init(_data: { character: Character }) {
    // Create Samurai character
    this.player = {
      id: 1,
      name: 'Samurai',
      level: 1,
      stats: { str: 12, agi: 15, vit: 10, int: 12 },
      hp: 100,
      maxHp: 100,
      mp: 25, // Setengah dari maxMp (50/2 = 25)
      maxMp: 50,
      skills: ['basic_attack', 'special_attack', 'ultimate_attack']
    }

    // Create Ronin enemy - lebih tangguh
    this.enemy = {
      id: 2,
      name: 'Ronin',
      level: 1,
      stats: { str: 12, agi: 14, vit: 15, int: 12 }, // Stats lebih tinggi
      hp: 180, // HP lebih banyak
      maxHp: 180, // Max HP lebih banyak
      mp: 60, // MP lebih banyak untuk skill
      maxMp: 60,
      skills: ['basic_attack', 'shadow_strike', 'dark_blast', 'shadow_storm']
    }
  }

  preload() {
    console.log('🔄 Loading battle assets...');
    
    // Add error handling for asset loading
    this.load.on('loaderror', (file: any) => {
      console.error(`❌ Failed to load: ${file.key} from ${file.url}`)
      // Continue loading other assets even if one fails
    })
    
    this.load.on('filecomplete', (key: string, type: string) => {
      console.log(`✅ Asset loaded: ${key} (${type})`)
    })
    
    this.load.on('complete', () => {
      console.log('✅ All battle assets loaded successfully')
    })
    
    // Load battle background
    this.load.image('battleBackground', '/assets/map/Map.png');
    console.log('📁 Loading battle background: /assets/map/Map.png');
    
    // Load character images (Samurai) - sprite baru
    this.load.image('samurai_idle', '/assets/characters/idle.png');
    this.load.image('samurai_skill_1', '/assets/characters/samurai skill 1.png');
    this.load.image('samurai_skill_2', '/assets/characters/samurai skill 2.png');
    this.load.image('samurai_skill_3', '/assets/characters/samurai skill 3.png');
    console.log('📁 Loading samurai sprites: idle.png, samurai skill 1.png, samurai skill 2.png, samurai skill 3.png');

    // Load enemy images (Ronin) - sprite baru
    this.load.image('idle', '/assets/enemies/idle.png');
    this.load.image('attack1', '/assets/enemies/attack1.png');
    this.load.image('attack2', '/assets/enemies/attack2.png');
    console.log('📁 Loading ronin sprites: idle.png, attack1.png, attack2.png');

    // Load custom button images
    this.load.image('button_basic', '/assets/ui/buttons/basic attack button.png');
    this.load.image('button_special', '/assets/ui/buttons/special attack button.png');
    this.load.image('button_ultimate', '/assets/ui/buttons/ultimatel attack button.png');
    this.load.image('button_auto', '/assets/ui/buttons/auto battle button.png');
    this.load.image('button_run', '/assets/ui/buttons/run button.png');
    this.load.image('button_manual', '/assets/ui/buttons/manual battle button.png');
    this.load.image('button_default', '/assets/ui/buttons/button_default.png');
    this.load.image('button_setting', '/assets/ui/buttons/setting.png');
    console.log('📁 Loading custom button images');

    // Load SFX (Sound Effects) - using your actual files
    this.load.audio('sfx_basic_attack', '/assets/sfx/basic attack sfx.mp3');
    this.load.audio('sfx_special_attack', '/assets/sfx/special attack sfx.mp3');
    this.load.audio('sfx_ultimate_attack', '/assets/sfx/ultimate attack sfx.mp3');
    this.load.audio('sfx_dodge', '/assets/sfx/dodge attack sfx.mp3');
    this.load.audio('sfx_block', '/assets/sfx/block attack sfx.mp3');
    this.load.audio('sfx_cutscene_ultimate', '/assets/sfx/cut scene ultimate sfx.mp3');
    this.load.audio('sfx_cutscene_special', '/assets/sfx/cut scene special attack.mp3');
    console.log('🔊 Loading all SFX files from your assets');

    // Load Background Music - using your actual file
    this.load.audio('bgm_battle', '/assets/bgm/japanese-dark-temple-amp-samurai-yokai-287068.mp3');
    console.log('🎵 Loading BGM file from your assets');

    // Load cutscene ultimate image
    this.load.image('cutscene_ultimate', '/assets/characters/cut scene ultimate.png');
    console.log('🎬 Loading cutscene ultimate image from /assets/characters/');
    
    // Load cutscene special attack image
    this.load.image('cutscene_special', '/assets/characters/cut scene special attack.png');
    console.log('🎬 Loading cutscene special attack image from /assets/characters/');
    
    // Load block attack image
    this.load.image('block_attack', '/assets/ui/icons/block attack.png');
    console.log('🛡️ Loading block attack image from /assets/ui/icons/');
    
    // Load miss attack image
    this.load.image('miss_attack', '/assets/ui/icons/miss attack.png');
    console.log('❌ Loading miss attack image from /assets/ui/icons/');
    
    // Load triple slash attack image for Ronin special attack
    this.load.image('triple_slash_attack', '/assets/ui/icons/triple slash attack.png');
    console.log('⚔️ Loading triple slash attack image from /assets/ui/icons/');
    
    // Load ultimate attack image for Samurai ultimate attack
    this.load.image('ultimate_attack', '/assets/ui/icons/ultimate attack.png');
    console.log('💥 Loading ultimate attack image from /assets/ui/icons/');
    
    // Load special attack image for Samurai special attack
    this.load.image('special_attack', '/assets/ui/icons/special attack.png');
    console.log('🔥 Loading special attack image from /assets/ui/icons/');
  }

  create() {
    // this.turnManager = new TurnManager([this.player, this.enemy]) // Unused for now
    this.combatResolver = new CombatResolver()
    this.enemyAI = new EnemyAI(this.enemy, this.player)
    this.samuraiAnimations = new SamuraiAnimations(this)
    this.roninAnimations = new RoninAnimations(this)

    this.createBackground()
    this.createUI()
    this.createActionButtons()
    this.createSprites()

    // Start background music
    this.startBackgroundMusic()

    // Start with player turn
    this.isPlayerTurn = true
    this.isPlayerActionCompleted = false
    this.currentTurn = 1

    // Add resize listener for responsive background
    this.scale.on('resize', this.handleResize, this)

    console.log('✅ Battle scene created successfully!')
    console.log('📁 Audio files status:')
    console.log('🔊 Sound manager type:', this.sound.constructor.name)
    
    // Check if sounds property exists
    if ('sounds' in this.sound && Array.isArray((this.sound as any).sounds)) {
      console.log('🔊 All loaded sounds:', (this.sound as any).sounds.map((s: any) => s.key))
      console.log('🔊 SFX available:', (this.sound as any).sounds.map((s: any) => s.key).filter((key: string) => key.startsWith('sfx_')))
      console.log('🎵 BGM available:', (this.sound as any).sounds.map((s: any) => s.key).filter((key: string) => key.startsWith('bgm_')))
    } else {
      console.log('⚠️ Sounds property not available on this sound manager')
    }
    
    // Test audio immediately
    this.time.delayedCall(1000, () => {
      console.log('🧪 Testing audio system...')
      this.testAudioSystem()
    })
  }

  private createBackground() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    console.log('🎨 Creating battle background...');
    console.log(`📐 Screen dimensions: ${width}x${height}`);
    
    // Check if battle background exists
    if (this.textures.exists('battleBackground')) {
      console.log('✅ Battle background texture found');
      
      // Get texture dimensions
      const texture = this.textures.get('battleBackground')
      const textureWidth = texture.source[0].width
      const textureHeight = texture.source[0].height
      
      console.log(`📐 Texture dimensions: ${textureWidth}x${textureHeight}`);
      
      // Calculate scale to fill screen while maintaining aspect ratio
      const scaleX = width / textureWidth
      const scaleY = height / textureHeight
      const scale = Math.max(scaleX, scaleY) // Use max to ensure full coverage
      
      console.log(`📏 Calculated scale: ${scale} (scaleX: ${scaleX}, scaleY: ${scaleY})`);
      
      // Create battle background image that fills the entire screen
      const backgroundImage = this.add.image(width / 2, height / 2, 'battleBackground')
        .setOrigin(0.5)
        .setDepth(0) // Background layer
        .setScale(scale) // Scale to fill screen
      
      console.log(`✅ Battle background created at center with scale ${scale}`);
      console.log(`🎯 Background position: (${backgroundImage.x}, ${backgroundImage.y})`);
      console.log(`🎯 Background scale: ${backgroundImage.scaleX}x${backgroundImage.scaleY}`);
    } else {
      console.warn('⚠️ Battle background texture not found, using fallback');
      // Fallback to ninja-themed gradient background
      this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a1a)
      this.add.rectangle(width / 2, height / 2 + 200, width, height / 2, 0x2d1b69)
      
      // Add ninja-themed text overlay
      this.add.text(width / 2, height / 2, 'BATTLE ARENA', {
        fontSize: '48px',
        color: '#ff6600',
        fontFamily: 'Arial',
        stroke: '#000000',
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(1)
    }
  }

  private createUI() {
    // HP/MP bars
    this.createStatusBars()
    
    // Turn indicator
    this.createTurnIndicator()
  }



  private createStatusBars() {
    const width = this.cameras.main.width

    // Player status panel removed - no background box

    // Player name with pixel font - posisi sesuai dengan Samurai
    this.add.text(width * 0.3, 50, 'SAMURAI', {
      fontSize: '18px',
      color: '#4CAF50',
      fontFamily: 'Courier New, monospace',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(5)

    // Player HP bar with background
    this.add.rectangle(width * 0.3, 80, 300, 20, 0x333333, 0.8)
      .setStrokeStyle(3, 0x000000)
      .setDepth(5)
    this.add.rectangle(width * 0.3, 80, 300, 20, 0x4CAF50, 0.8).setName('playerHpBar').setDepth(6)

    // Player MP bar removed - using cooldown system instead

    // Enemy status panel removed - no background box

    // Enemy name with pixel font - posisi sesuai dengan Ronin
    this.add.text(width * 0.7, 50, 'RONIN', {
      fontSize: '18px',
      color: '#FF5722',
      fontFamily: 'Courier New, monospace',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(5)

    // Enemy HP bar with background
    this.add.rectangle(width * 0.7, 80, 300, 20, 0x333333, 0.8)
      .setStrokeStyle(3, 0x000000)
      .setDepth(5)
    this.add.rectangle(width * 0.7, 80, 300, 20, 0xFF0000, 0.8).setName('enemyHpBar').setDepth(6)

    this.updateStatusBars()
  }

  private createTurnIndicator() {
    const width = this.cameras.main.width

    // Turn text with pixel font
    this.turnText = this.add.text(width / 2, 150, 'YOUR TURN', {
      fontSize: '24px',
      color: '#00ff00',
      fontFamily: 'Courier New, monospace',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5)

    // Countdown text with pixel font
    this.countdownText = this.add.text(width / 2, 180, '', {
      fontSize: '18px',
      color: '#ffff00',
      fontFamily: 'Courier New, monospace',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5)
  }

  private createActionButtons() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Clear existing buttons
    this.actionButtons.forEach(btn => btn.destroy())
    this.actionButtons = []

    // Create custom image buttons with proper spacing
    this.createCustomImageButtons(width, height)
    
    // Add Back/Exit button
    this.createBackButton(width, height)
  }


  private createCustomImageButtons(width: number, height: number) {
    // Create custom image buttons at the bottom with smaller scale and closer spacing
    const buttonPositions = [
      { x: width / 2 - 200, action: 'basic_attack', text: 'Basic' },
      { x: width / 2 - 100, action: 'special_attack', text: 'Special' },
      { x: width / 2, action: 'ultimate_attack', text: 'Ultimate' },
      { x: width / 2 + 100, action: 'auto_battle', text: 'Auto' },
      { x: width / 2 + 200, action: 'run', text: 'Run' }
    ]

    buttonPositions.forEach((pos, index) => {
      let button: Phaser.GameObjects.GameObject
      
      // Try to create image button first
      const imageKey = this.getButtonImageKey(pos.action)
      if (this.textures.exists(imageKey)) {
        button = this.add.image(pos.x, height - 80, imageKey)
          .setScale(0.25)
          .setInteractive()
      } else {
        // Fallback to text button
        console.warn(`⚠️ Button image ${imageKey} not found, using text fallback`)
        button = this.add.text(pos.x, height - 80, pos.text, {
          fontSize: '16px',
          color: '#ffffff',
          fontFamily: 'Arial',
          backgroundColor: '#4a4a4a',
          padding: { x: 15, y: 8 },
          stroke: '#000000',
          strokeThickness: 2
        })
          .setOrigin(0.5)
          .setInteractive()
      }
      
      // Add event handlers
      button.on('pointerdown', () => {
        if (pos.action === 'auto_battle') {
          this.toggleAutoBattle()
        } else {
          this.playerAction(pos.action)
        }
      })
      .on('pointerover', () => {
        if ('setTint' in button) {
          (button as any).setTint(0xffffff, 0.2)
        } else if ('setStyle' in button) {
          (button as any).setStyle({ backgroundColor: '#666666' })
        }
      })
      .on('pointerout', () => {
        if ('clearTint' in button) {
          (button as any).clearTint()
        } else if ('setStyle' in button) {
          (button as any).setStyle({ backgroundColor: '#4a4a4a' })
        }
      })
      
      this.actionButtons.push(button as Phaser.GameObjects.Image)
    })
  }

  private getButtonImageKey(action: string): string {
    switch (action) {
      case 'basic_attack': return 'button_basic'
      case 'special_attack': return 'button_special'
      case 'ultimate_attack': return 'button_ultimate'
      case 'auto_battle': return 'button_auto'
      case 'run': return 'button_run'
      default: return 'button_default'
    }
  }

  private createBackButton(width: number, height: number) {
    // Back/Exit button - positioned at top left
    const backBtn = this.add.text(50, 50, '← Back to Lobby', {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: 'Arial',
      backgroundColor: '#4a4a4a',
      padding: { x: 15, y: 8 },
      stroke: '#000000',
      strokeThickness: 2
    })
      .setOrigin(0.5)
      .setDepth(10)
      .setInteractive()
      .on('pointerdown', () => this.returnToLobby())
      .on('pointerover', () => {
        backBtn.setStyle({ backgroundColor: '#666666' })
      })
      .on('pointerout', () => {
        backBtn.setStyle({ backgroundColor: '#4a4a4a' })
      })

    console.log('✅ Back button created at top left')
  }

  private startBackgroundMusic() {
    try {
      // Try to play BGM directly
      this.sound.play('bgm_battle', {
        loop: true,
        volume: 0.3
      })
      console.log('🎵 Started battle background music')
    } catch (error) {
      console.log('❌ Failed to start background music:', error)
    }
  }

  private playSFX(soundKey: string, volume: number = 0.5) {
    try {
      // Try to play the sound directly
      this.sound.play(soundKey, {
        volume: volume
      })
      console.log(`🔊 Playing SFX: ${soundKey} at volume ${volume}`)
    } catch (error) {
      console.log(`❌ Failed to play SFX: ${soundKey}`, error)
      // Create a simple beep sound as fallback
      this.createPlaceholderSound(soundKey, volume)
    }
  }

  private testAudioSystem() {
    console.log('🧪 Testing audio system...')
    console.log('🔊 Sound manager state:', this.sound)
    
    // Check if sounds property exists
    if ('sounds' in this.sound && Array.isArray((this.sound as any).sounds)) {
      console.log('🔊 Available sounds:', (this.sound as any).sounds.map((s: any) => ({ key: s.key, isPlaying: s.isPlaying })))
    }
    
    // Test basic attack sound
    this.playSFX('sfx_basic_attack', 0.3)
    
    // Test if we can create audio context
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      console.log('✅ Web Audio API is available')
      console.log('🔊 Audio context state:', audioContext.state)
    } catch (error) {
      console.log('❌ Web Audio API not available:', error)
    }
  }

  private createPlaceholderSound(soundKey: string, volume: number) {
    try {
      // Create a simple beep sound using Web Audio API
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
      oscillator.type = 'square'
      
      gainNode.gain.setValueAtTime(0, audioContext.currentTime)
      gainNode.gain.linearRampToValueAtTime(volume * 0.1, audioContext.currentTime + 0.01)
      gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.1)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.1)
      
      console.log(`🔊 Playing placeholder sound for: ${soundKey}`)
    } catch (error) {
      console.log(`❌ Failed to create placeholder sound: ${soundKey}`, error)
    }
  }

  private showUltimateCutscene(callback: () => void) {
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    console.log('🎬 Starting ultimate cutscene...')
    
    // Set cutscene flag to prevent enemy turn
    this.isUltimateCutsceneActive = true
    
    // Create dark overlay
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.8)
      .setDepth(50)
      .setAlpha(0)
    
    // Create cutscene image with larger scale
    const cutsceneImage = this.add.image(width / 2, height / 2, 'cutscene_ultimate')
      .setDepth(51)
      .setScale(0.1)
      .setAlpha(0)
    
    // No glow effect - only shake animation
    
    // Animate overlay fade in
    this.tweens.add({
      targets: overlay,
      alpha: 1,
      duration: 500,
      ease: 'Power2'
    })
    
    // No glow effect animation
    
    // Animate cutscene image entrance with larger scale
    this.tweens.add({
      targets: cutsceneImage,
      alpha: 1,
      scaleX: 1.5, // Perbesar dari 1 ke 1.5
      scaleY: 1.5,
      duration: 800,
      ease: 'Back.easeOut',
      delay: 200
    })
    
    // No pulsing glow effect
    
    // Add shaking effect to cutscene image
    this.tweens.add({
      targets: cutsceneImage,
      x: cutsceneImage.x + 5,
      duration: 100,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    })
    
    // Add screen shake effect (reduced intensity)
    this.cameras.main.shake(1000, 0.01)
    
    // Particle effects removed - no more ugly particles
    
    // Get duration of cutscene ultimate SFX (estimate 3-4 seconds)
    const cutsceneDuration = 4000
    
    // After cutscene duration, fade out and execute callback
    this.time.delayedCall(cutsceneDuration, () => {
      console.log('🎬 Cutscene ending...')
      
      // Fade out cutscene
      this.tweens.add({
        targets: [cutsceneImage, overlay],
        alpha: 0,
        duration: 500,
        ease: 'Power2',
        onComplete: () => {
          cutsceneImage.destroy()
          overlay.destroy()
          // Clear cutscene flag
          this.isUltimateCutsceneActive = false
          console.log('🎬 Cutscene completed, executing callback')
          callback()
        }
      })
    })
  }


  private disableButtons() {
    console.log('🔒 [UI] Disabling all action buttons')
    this.actionButtons.forEach((btn, index) => {
      if (btn && btn.setInteractive) {
        btn.setInteractive(false)
        btn.setAlpha(0.5)
        console.log(`🔒 [UI] Button ${index} disabled`)
      }
    })
    
    // Also disable any other interactive elements
    this.children.list.forEach(child => {
      if (child && child.setInteractive && child.name && child.name.includes('button')) {
        child.setInteractive(false)
        if ('setAlpha' in child && typeof child.setAlpha === 'function') {
          child.setAlpha(0.5)
        }
        console.log(`🔒 [UI] Additional button ${child.name} disabled`)
      }
    })
  }

  private enableButtons() {
    console.log('🔓 [UI] Enabling all action buttons')
    this.actionButtons.forEach((btn, index) => {
      if (btn && btn.setInteractive) {
        btn.setInteractive(true)
        btn.setAlpha(1)
        console.log(`🔓 [UI] Button ${index} enabled`)
      }
    })
    
    // Also enable any other interactive elements
    this.children.list.forEach(child => {
      if (child && child.setInteractive && child.name && child.name.includes('button')) {
        child.setInteractive(true)
        if ('setAlpha' in child && typeof child.setAlpha === 'function') {
          child.setAlpha(1)
        }
        console.log(`🔓 [UI] Additional button ${child.name} enabled`)
      }
    })
  }

  private createSprites() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    console.log('🎨 Creating sprites...');
    console.log(`📐 Screen size: ${width}x${height}`);

    // Check if textures exist
    if (this.textures.exists('samurai_idle')) {
      console.log('✅ Samurai idle texture found');
            // Create samurai sprite (player) - posisi lebih dekat ke tengah
            const samuraiSprite = this.add.sprite(width * 0.3, height / 2 + 100, 'samurai_idle')
              .setScale(0.3) // Scale lebih kecil lagi
              .setOrigin(0.5)
              .setDepth(10) // Pastikan di atas layer lain
              .setVisible(true) // Pastikan visible
              .setAlpha(1) // Pastikan tidak transparan
              .setName('samurai') // Set name for easy access
      console.log('✅ Samurai sprite created at (' + (width * 0.3) + ', ' + (height/2 + 100) + ') with scale 0.3');
      console.log('🎯 Samurai sprite properties:', {
        x: samuraiSprite.x,
        y: samuraiSprite.y,
        scaleX: samuraiSprite.scaleX,
        scaleY: samuraiSprite.scaleY,
        visible: samuraiSprite.visible,
        alpha: samuraiSprite.alpha,
        depth: samuraiSprite.depth
      });
    } else {
      console.warn('⚠️ Samurai idle texture not found, using fallback');
      // Create fallback samurai representation
      const samuraiSprite = this.add.rectangle(width * 0.3, height / 2 + 100, 60, 80, 0x4CAF50)
        .setName('samurai')
        .setDepth(10)
      
      // Add samurai label
      this.add.text(width * 0.3, height / 2 + 140, 'SAMURAI', {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'Arial',
        stroke: '#000000',
        strokeThickness: 2
      }).setOrigin(0.5).setDepth(11)
    }
    
    if (this.textures.exists('idle')) {
      console.log('✅ Ronin idle texture found');
      // Create ronin sprite - posisi lebih dekat ke tengah (flipped to face left)
      const roninSprite = this.add.sprite(width * 0.7, height / 2 + 100, 'idle')
        .setScale(-0.3, 0.3) // Scale lebih kecil + flip horizontal (negative X)
        .setOrigin(0.5)
        .setDepth(10) // Pastikan di atas layer lain
        .setVisible(true) // Pastikan visible
        .setAlpha(1) // Pastikan tidak transparan
        .setName('ronin') // Set name for easy access
      console.log('✅ Ronin sprite created at (' + (width * 0.7) + ', ' + (height/2 + 100) + ') with scale -0.3, 0.3 (flipped)');
      console.log('🎯 Ronin sprite properties:', {
        x: roninSprite.x,
        y: roninSprite.y,
        scaleX: roninSprite.scaleX,
        scaleY: roninSprite.scaleY,
        visible: roninSprite.visible,
        alpha: roninSprite.alpha,
        depth: roninSprite.depth
      });
    } else {
      console.warn('⚠️ Ronin idle texture not found, using fallback');
      // Create fallback ronin representation
      const roninSprite = this.add.rectangle(width * 0.7, height / 2 + 100, 60, 80, 0xFF5722)
        .setName('ronin')
        .setDepth(10)
      
      // Add ronin label
      this.add.text(width * 0.7, height / 2 + 140, 'RONIN', {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'Arial',
        stroke: '#000000',
        strokeThickness: 2
      }).setOrigin(0.5).setDepth(11)
    }

    console.log('✅ Static sprites creation complete');
  }


  private playerAction(action: string) {
    try {
      // Enhanced turn validation with better debugging
      if (!this.isPlayerTurn) {
        console.log('❌ Action blocked: Not player turn. Current turn:', this.isPlayerTurn ? 'Player' : 'Enemy')
        console.log('🔒 [UI] Buttons should be disabled during enemy turn')
        return
      }
      
      if (this.isPlayerActionCompleted) {
        console.log('❌ Action blocked: Action already completed this turn')
        return
      }

      // Check if any cutscene is active
      if (this.isUltimateCutsceneActive || this.isSpecialCutsceneActive) {
        console.log('❌ Action blocked: Cutscene is active')
        return
      }

      console.log(`🎮 [PLAYER] Action: ${action}`)

      // Clear any existing timers
      if (this.actionTimer) {
        this.actionTimer.destroy()
      }

      // Disable all buttons during action
      this.disableButtons()

      // Mark player action as completed BEFORE performing action
      this.isPlayerActionCompleted = true
      console.log('✅ [PLAYER] Action marked as completed, turn should end after action')

      switch (action) {
        case 'basic_attack':
          this.performBasicAttack()
          break
        case 'special_attack':
          this.performSpecialAttack()
          break
        case 'ultimate_attack':
          this.performUltimateAttack()
          break
        // Dodge and block are automatic mechanics, not player actions
        case 'run':
          this.performRun()
          break
        default:
          console.log(`❌ Unknown action: ${action}`)
          // Reset action completion flag if action is invalid
          this.isPlayerActionCompleted = false
          this.enableButtons()
          return
      }
    } catch (error) {
      console.error('❌ Error in playerAction:', error)
      // Reset action completion flag on error
      this.isPlayerActionCompleted = false
      this.enableButtons()
    }

    // End turn is now handled by individual skill methods
    
    // Add safety check to ensure turn ends after action
    this.time.delayedCall(3000, () => {
      if (this.isPlayerActionCompleted && this.isPlayerTurn) {
        console.log('⚠️ [SAFETY] Player action completed but turn not ended, forcing end turn')
        this.endTurn()
      }
    })
  }

  private showSpecialCutscene(callback: () => void) {
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    console.log('🎬 Starting special attack cutscene...')
    
    // Set cutscene flag to prevent enemy turn
    this.isSpecialCutsceneActive = true
    
    // Create dark overlay
    const overlay = this.add.rectangle(width / 2, height / 2, width, height, 0x000000, 0.6)
      .setDepth(50)
      .setAlpha(0)
    
    // Create special attack cutscene image using the new special attack image
    const cutsceneImage = this.add.image(width / 2, height / 2, 'cutscene_special')
      .setDepth(51)
      .setScale(0.1)
      .setAlpha(0)
    
    // Animate overlay fade in
    this.tweens.add({
      targets: overlay,
      alpha: 1,
      duration: 300,
      ease: 'Power2'
    })
    
    // Animate cutscene image entrance (similar to ultimate but slightly smaller)
    this.tweens.add({
      targets: cutsceneImage,
      alpha: 1,
      scaleX: 1.3, // Slightly smaller than ultimate (1.5) but bigger than before (1.2)
      scaleY: 1.3,
      duration: 600,
      ease: 'Back.easeOut',
      delay: 100
    })
    
    // Add shaking effect to cutscene image (similar to ultimate)
    this.tweens.add({
      targets: cutsceneImage,
      x: cutsceneImage.x + 4,
      duration: 100,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    })
    
    // Add screen shake effect (similar to ultimate but slightly lighter)
    this.cameras.main.shake(800, 0.008)
    
    // Special attack cutscene duration (2 seconds only)
    const cutsceneDuration = 2000
    
    // After cutscene duration, fade out and execute callback
    this.time.delayedCall(cutsceneDuration, () => {
      console.log('🎬 Special cutscene ending...')
      
      // Fade out cutscene
      this.tweens.add({
        targets: [cutsceneImage, overlay],
        alpha: 0,
        duration: 400,
        ease: 'Power2',
        onComplete: () => {
          cutsceneImage.destroy()
          overlay.destroy()
          // Clear cutscene flag
          this.isSpecialCutsceneActive = false
          console.log('🎬 Special cutscene completed, executing callback')
          callback()
        }
      })
    })
  }

  private performBasicAttack() {
    console.log('⚔️ Player performing basic attack with samurai animation');
    
    // Basic attack doesn't require energy - always available
    
    // Check for automatic dodge/block mechanics
    const enemyDefense = this.checkEnemyDefense()
    
    if (enemyDefense.type === 'dodge') {
      console.log('✅ Enemy dodged the attack!')
      
      // Show miss image with animation and cleanup
      const enemySprite = this.children.getByName('ronin') as Phaser.GameObjects.Sprite
      if (enemySprite) {
        const missImage = this.add.image(enemySprite.x, enemySprite.y - 50, 'miss_attack')
          .setOrigin(0.5)
          .setDepth(25)
          .setScale(0.15) // Much smaller scale so it doesn't cover the character
        
        // Animate and destroy image after 2 seconds
        this.tweens.add({
          targets: missImage,
          y: missImage.y - 30,
          alpha: 0,
          duration: 2000,
          ease: 'Power2',
          onComplete: () => missImage.destroy()
        })
      }
      
      // Still perform attack animation even if miss
      const characterSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
      if (characterSprite) {
        this.performAttackAnimation(characterSprite, enemySprite, false)
        
        // Add dodge effect for enemy (disappear temporarily)
        this.createDodgeEffect(enemySprite)
      }
      return
    }

    let damageMultiplier = 1
    if (enemyDefense.type === 'block') {
      console.log('🛡️ Enemy blocked the attack!')
      damageMultiplier = 0.5 // Reduce damage by 50%
      
      // Show block image with animation and cleanup
      const enemySprite = this.children.getByName('ronin') as Phaser.GameObjects.Sprite
      if (enemySprite) {
        const blockImage = this.add.image(enemySprite.x, enemySprite.y - 50, 'block_attack')
          .setOrigin(0.5)
          .setDepth(25)
          .setScale(0.15) // Much smaller scale so it doesn't cover the character
        
        // Animate and destroy image after 2 seconds
        this.tweens.add({
          targets: blockImage,
          y: blockImage.y - 30,
          alpha: 0,
          duration: 2000,
          ease: 'Power2',
          onComplete: () => blockImage.destroy()
        })
      }
    }
    
    // Play basic attack SFX
    this.playSFX('sfx_basic_attack', 0.6)
    
    // Get character sprite
    const characterSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
    if (!characterSprite) return
    
    const originalX = this.cameras.main.width * 0.3 // Posisi awal Samurai
    const originalY = this.cameras.main.height / 2 + 100
    const targetX = this.cameras.main.width * 0.7 - 50 // Posisi dekat dengan Ronin
    const targetY = this.cameras.main.height / 2 + 100
    
    // Basic attack - no special effects
    
    // Teleport ke posisi enemy
    this.samuraiAnimations.createTeleportEffect(this, characterSprite, targetX, targetY, () => {
      // Play basic attack animation
      this.samuraiAnimations.playAnimation(characterSprite, 'basic_attack')
      
      // Attack effect dengan timing yang tepat (disesuaikan dengan animasi yang lebih cepat)
      this.time.delayedCall(400, () => {
        this.samuraiAnimations.createAttackEffect(this, characterSprite.x, characterSprite.y, 'basic')
        
        // Calculate damage with ronin defense bonus
        const attackResult = this.combatResolver.calculateDamage(this.player, this.enemy, 'basic_attack')
        const baseDamage = Math.floor(attackResult.damage * damageMultiplier)
        // Ronin defense bonus - mengurangi damage yang diterima
        const roninDefenseBonus = 0.7 // 30% damage reduction
        const damage = Math.floor(baseDamage * roninDefenseBonus)
        this.enemy.hp = Math.max(0, this.enemy.hp - damage)
        
        // Play hit SFX (using basic attack sound as hit sound)
        this.playSFX('sfx_basic_attack', 0.3)
        
        // Show damage number
        this.showDamageNumber(characterSprite.x, characterSprite.y - 50, damage)
        
        // Enemy hurt effect
        this.createEnemyHurtEffect()
        
        this.updateStatusBars()
        
        // Return to original position after animation completes
        this.time.delayedCall(1000, () => {
          this.samuraiAnimations.createReturnEffect(this, characterSprite, originalX, originalY, () => {
            // Kembali ke idle animation
            this.samuraiAnimations.playAnimation(characterSprite, 'idle')
          })
        })
        
        if (this.enemy.hp <= 0) {
          console.log('💀 [ENEMY] Enemy defeated!')
          this.createEnemyDeathEffect()
          this.endBattle(true)
          return
        }
        
        // End turn after basic attack completes
        this.time.delayedCall(500, () => {
          console.log('🔄 [BASIC ATTACK] Ending turn after attack completion')
          this.endTurn()
        })
      })
    })
  }

  private performSpecialAttack() {
    // Check if special attack is on cooldown
    if (!this.canUseSkill('special_attack')) {
      console.log('❌ Special attack is on cooldown!')
      
      // Reset action completion flag so buttons work again
      this.isPlayerActionCompleted = false
      
      // Re-enable buttons
      this.enableButtons()
      
      // Show cooldown message
      this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, `Special Attack on cooldown!\n${this.skillCooldowns['special_attack']} turns remaining`, {
        fontSize: '24px',
        color: '#ff6600',
        fontFamily: 'Arial',
        stroke: '#000000',
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(30)
      
      // Remove message after 2 seconds
      this.time.delayedCall(2000, () => {
        this.children.list.forEach(child => {
          if (child instanceof Phaser.GameObjects.Text && child.text.includes('Special Attack on cooldown')) {
            child.destroy()
          }
        })
      })
      
      return
    }
    
    console.log('🔥 Player performing special attack with cutscene!')
    
    // Set cooldown for special attack (3 turns)
    this.setSkillCooldown('special_attack', 3)
    
    // Play special attack cutscene SFX
    this.playSFX('sfx_cutscene_special', 0.8)
    
    // Get character sprite
    const characterSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
    if (!characterSprite) return
    
    const originalX = this.cameras.main.width * 0.3 // Posisi awal Samurai
    const originalY = this.cameras.main.height / 2 + 100
    const targetX = this.cameras.main.width * 0.7 + 50 // Behind enemy, posisi yang tepat
    const targetY = this.cameras.main.height / 2 + 100
    
    // Show special attack cutscene first
    this.showSpecialCutscene(() => {
      console.log('🎬 Special cutscene completed, starting special attack!')
      
      // Teleport behind enemy
    this.samuraiAnimations.createTeleportEffect(this, characterSprite, targetX, targetY, () => {
      // Flip character to face the opposite direction (backstab)
      characterSprite.setScale(-0.3, 0.3) // Negative X scale to flip horizontally
      
      // Play special attack animation
      this.samuraiAnimations.playAnimation(characterSprite, 'special_attack')
      
      // Add glow effect for special attack
      this.createSpecialAttackGlow(characterSprite)
      
      // Add special attack effect with blinking animation
      this.createSpecialAttackEffect(characterSprite.x, characterSprite.y)
      
      // Attack effect dengan timing yang tepat (disesuaikan dengan animasi yang lebih cepat)
      this.time.delayedCall(600, () => {
        this.samuraiAnimations.createAttackEffect(this, characterSprite.x, characterSprite.y, 'special')
        
        // Calculate damage (backstab = more damage) with ronin defense bonus
        const fireballResult = this.combatResolver.calculateDamage(this.player, this.enemy, 'fireball')
        const baseDamage = Math.floor(fireballResult.damage * 1.5) // 50% more damage for backstab
        // Ronin defense bonus - mengurangi damage yang diterima
        const roninDefenseBonus = 0.7 // 30% damage reduction
        const damage = Math.floor(baseDamage * roninDefenseBonus)
        this.enemy.hp = Math.max(0, this.enemy.hp - damage)
        // MP system removed - using cooldown system instead
        
        // Show damage number with backstab indicator
        this.showDamageNumber(characterSprite.x, characterSprite.y - 50, damage, true)
        
        // Enemy hurt effect
        this.createEnemyHurtEffect()
        
        this.updateStatusBars()
        
        // Return to original position after animation completes
        this.time.delayedCall(1500, () => {
          this.samuraiAnimations.createReturnEffect(this, characterSprite, originalX, originalY, () => {
            // Reset scale to normal (facing right)
            characterSprite.setScale(0.3, 0.3)
            // Kembali ke idle animation
            this.samuraiAnimations.playAnimation(characterSprite, 'idle')
          })
        })
        
        if (this.enemy.hp <= 0) {
          this.createEnemyDeathEffect()
          this.endBattle(true)
          return
        }
        
        // End turn after special attack completes
        this.time.delayedCall(500, () => {
          this.endTurn()
        })
      })
    })
    }) // Close cutscene callback
  }

  private performUltimateAttack() {
    // Check if ultimate attack is on cooldown
    if (!this.canUseSkill('ultimate_attack')) {
      console.log('❌ Ultimate attack is on cooldown!')
      
      // Reset action completion flag so buttons work again
      this.isPlayerActionCompleted = false
      
      // Re-enable buttons
      this.enableButtons()
      
      // If auto battle is ON, try again with a different action
      if (this.isAutoBattle) {
        this.time.delayedCall(500, () => {
          this.performAutoAction()
        })
      }
      
      // Show cooldown message
      this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, `Ultimate Attack on cooldown!\n${this.skillCooldowns['ultimate_attack']} turns remaining`, {
        fontSize: '24px',
        color: '#ff0000',
        fontFamily: 'Arial',
        stroke: '#000000',
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(30)
      
      // Remove message after 2 seconds
      this.time.delayedCall(2000, () => {
        this.children.list.forEach(child => {
          if (child instanceof Phaser.GameObjects.Text && child.text.includes('Ultimate Attack on cooldown')) {
            child.destroy()
          }
        })
      })
      return
    }

    console.log('💥 Player performing ultimate attack with cutscene!');
    
    // Set cooldown for ultimate attack (5 turns)
    this.setSkillCooldown('ultimate_attack', 5)
    
    // Play cutscene ultimate SFX
    this.playSFX('sfx_cutscene_ultimate', 0.8)
    
    // Get character sprite
    const characterSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
    if (!characterSprite) return
    
    const originalX = this.cameras.main.width * 0.3 // Posisi awal Samurai
    const originalY = this.cameras.main.height / 2 + 100
    const targetX = this.cameras.main.width * 0.7 - 50 // Ultimate attack, jarak yang tepat untuk combo
    const targetY = this.cameras.main.height / 2 + 100
    
    // Show ultimate cutscene first
    this.showUltimateCutscene(() => {
      console.log('🎬 Cutscene completed, starting ultimate attack!')
      
      // Play ultimate attack SFX after cutscene
      this.playSFX('sfx_ultimate_attack', 0.6)
    
    // Teleport to enemy position
    this.samuraiAnimations.createTeleportEffect(this, characterSprite, targetX, targetY, () => {
      // Play ultimate attack animation
      this.samuraiAnimations.playAnimation(characterSprite, 'ultimate_attack')
        
        // Add orange aura effect to character
        this.createCharacterAura(characterSprite)
      
      // Add multiple glow effects for ultimate
      this.createUltimateAttackGlow(characterSprite)
      
      // Add ultimate attack effect with blinking animation
      this.createUltimateAttackEffect(characterSprite.x, characterSprite.y)
      
      // COMBO ATTACK - Multiple strikes
      this.performUltimateCombo(characterSprite, originalX, originalY)
      })
    })
  }

  private performUltimateCombo(characterSprite: Phaser.GameObjects.Sprite, originalX: number, originalY: number) {
    console.log('⚔️ Starting Ultimate Combo Attack!')
    
    let totalDamage = 0
    const comboHits = 9 // 9 hits combo (3 cycles of skill 1,2,3)
    let currentHit = 0
    
    const performComboHit = () => {
      if (currentHit >= comboHits) {
        // Combo finished
        console.log('🎯 Ultimate Combo completed!')
        
        // Show total damage
        this.showDamageNumber(characterSprite.x, characterSprite.y - 50, totalDamage, true)
        
        // Enemy hurt effect
        this.createEnemyHurtEffect()
        
        // Apply total damage
        this.enemy.hp = Math.max(0, this.enemy.hp - totalDamage)
        // MP system removed - using cooldown system instead
        
        this.updateStatusBars()
        
        // Return to original position after combo completes
        this.time.delayedCall(300, () => {
          this.samuraiAnimations.createReturnEffect(this, characterSprite, originalX, originalY, () => {
            // Kembali ke idle animation
            this.samuraiAnimations.ensureIdleState(characterSprite)
            
            // End turn after ultimate combo completes
            this.time.delayedCall(500, () => {
              this.endTurn()
            })
          })
        })
        
        if (this.enemy.hp <= 0) {
          this.createEnemyDeathEffect()
          this.endBattle(true)
          return
        }
        
        return
      }
      
      currentHit++
      console.log(`⚔️ Combo Hit ${currentHit}/${comboHits}`)
      
      // Determine which skill animation to use (1, 2, 3 cycle)
      const skillCycle = (currentHit - 1) % 3
      let skillAnimation = ''
      
      switch (skillCycle) {
        case 0:
          skillAnimation = 'basic_attack' // skill 1
          break
        case 1:
          skillAnimation = 'special_attack' // skill 2
          break
        case 2:
          skillAnimation = 'ultimate_attack' // skill 3
          break
      }
      
      // Play the specific skill animation
      this.samuraiAnimations.playAnimation(characterSprite, skillAnimation)
      
      // Create attack effect for each hit
      this.samuraiAnimations.createAttackEffect(this, characterSprite.x, characterSprite.y, 'ultimate')
      
      // Calculate damage for this hit with ronin defense bonus
      const hitResult = this.combatResolver.calculateDamage(this.player, this.enemy, 'fireball')
      const baseHitDamage = Math.floor(hitResult.damage * 0.3) // 30% damage per hit (9 hits total)
      // Ronin defense bonus - mengurangi damage yang diterima
      const roninDefenseBonus = 0.7 // 30% damage reduction
      const hitDamage = Math.floor(baseHitDamage * roninDefenseBonus)
      totalDamage += hitDamage
      
      // Show individual hit damage
      this.showDamageNumber(characterSprite.x + (Math.random() - 0.5) * 100, 
                           characterSprite.y - 50 - (currentHit * 15), 
                           hitDamage, false)
      
      // Screen shake for each hit (minimal intensity for combo)
      this.cameras.main.shake(30, 0.002)
      
      // Play hit SFX for each hit
      this.playSFX('sfx_basic_attack', 0.3)
      
      // Next hit after delay (much faster for rapid combo)
      this.time.delayedCall(80, performComboHit)
    }
    
    // Start combo
    performComboHit()
  }

  private performDodge() {
    console.log(this.player.name + ' dodges!')
    
    // Play dodge SFX
    this.playSFX('sfx_dodge', 0.6)
    
    // Get character sprite
    const characterSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
    if (!characterSprite) return
    
    // Dodge is now automatic
    
    // Make character disappear (fade out)
    this.tweens.add({
      targets: characterSprite,
      alpha: 0,
      duration: 300,
      ease: 'Power2'
    })
    
    // Show dodge text
    this.add.text(characterSprite.x, characterSprite.y - 50, 'DODGE!', {
      fontSize: '20px',
      color: '#00ff00',
      fontFamily: 'Arial',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(25)
    
    console.log('✅ Player is now dodging - will avoid next attack')
  }

  private performBlock() {
    console.log(this.player.name + ' blocks!')
    
    // Play block SFX
    this.playSFX('sfx_block', 0.6)
    
    // Get character sprite
    const characterSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
    if (!characterSprite) return
    
    // Block is now automatic
    
    // Use SamuraiAnimations block effect
    this.samuraiAnimations.createBlockEffect(this, characterSprite)
    
    console.log('✅ Player is now blocking - will reduce next attack damage')
  }

  private toggleAutoBattle() {
    this.isAutoBattle = !this.isAutoBattle
    console.log(`🤖 Auto Battle: ${this.isAutoBattle ? 'ON' : 'OFF'}`)
    
    // Update button visual feedback
    const autoBattleBtn = this.actionButtons[3] // Auto battle button is at index 3
    if (autoBattleBtn) {
      // Change tint to indicate state
      autoBattleBtn.setTint(this.isAutoBattle ? 0xff6600 : 0xffffff)
    }
    
    // If auto battle is ON and it's player turn, perform auto action
    if (this.isAutoBattle && this.isPlayerTurn && !this.isPlayerActionCompleted) {
      // Delay auto action to ensure UI is ready
      this.time.delayedCall(100, () => {
        this.performAutoAction()
      })
    }
  }

  private performAutoAction() {
    if (!this.isPlayerTurn || this.isPlayerActionCompleted) return
    
    // Simple AI: prioritize available skills based on cooldown
    let action = 'basic_attack'
    
    // Check which skills are available
    if (this.canUseSkill('ultimate_attack')) {
      action = 'ultimate_attack'
    } else if (this.canUseSkill('special_attack')) {
      action = 'special_attack'
    } else {
      action = 'basic_attack'
    }
    
    console.log(`🤖 Auto Battle: Performing ${action}`)
    
    // If auto battle is still ON, perform the action
    if (this.isAutoBattle) {
      this.playerAction(action)
    }
  }

  private performRun() {
    console.log(`${this.player.name} runs away!`)
    
    // Play run SFX (using dodge sound as run sound)
    this.playSFX('sfx_dodge', 0.4)
    
    // TODO: Implement run logic (escape battle)
    this.endBattle(false) // For now, just end battle
  }

  private endTurn() {
    // Don't end turn if any cutscene is active
    if (this.isUltimateCutsceneActive || this.isSpecialCutsceneActive) {
      console.log('🎬 Cutscene is active, skipping turn end')
      return
    }
    
    console.log('🔄 [END TURN] Starting turn end process')

    // Reset action completion flag before switching turns
    this.isPlayerActionCompleted = false
    
    this.isPlayerTurn = !this.isPlayerTurn
    this.currentTurn++
    
    // Update cooldowns at the end of each turn
    this.updateCooldowns()
    
    console.log(`🔄 Turn ${this.currentTurn} ended. Player turn: ${this.isPlayerTurn}`)
    console.log(`🔍 [DEBUG] Turn state - isPlayerTurn: ${this.isPlayerTurn}, isPlayerActionCompleted: ${this.isPlayerActionCompleted}`)
    console.log(`🔍 [DEBUG] Cutscene state - isUltimateCutsceneActive: ${this.isUltimateCutsceneActive}, isSpecialCutsceneActive: ${this.isSpecialCutsceneActive}`)
    this.updateStatusBars()

    if (!this.isPlayerTurn) {
      // Enemy turn
      this.turnText.setText('ENEMY TURN')
      this.turnText.setStyle({ color: '#ff0000' })
      this.countdownText.setText('')
      
      // Disable action buttons immediately
      this.disableButtons()
      console.log('🔒 [TURN] Enemy turn - all buttons disabled')
      
      // Ensure enemy turn starts properly
      this.time.delayedCall(1000, () => {
        console.log('🎯 [ENEMY] Starting enemy turn with delay')
        this.enemyTurn()
      })
      
      // Safety timeout: if enemy turn doesn't complete within 10 seconds, force reset
      this.time.delayedCall(10000, () => {
        if (!this.isPlayerTurn) {
          console.log('⚠️ [TIMEOUT] Enemy turn taking too long, forcing reset')
          this.forceResetTurnSystem()
          this.endTurn()
        }
      })
    } else {
      // Player turn - ensure action completion flag is reset
      this.isPlayerActionCompleted = false
      this.turnText.setText('YOUR TURN')
      this.turnText.setStyle({ color: '#00ff00' })
      
      // Enable action buttons immediately
      this.enableButtons()
      console.log('🔓 [TURN] Player turn - all buttons enabled')
      
      // If auto battle is ON, perform auto action immediately
      if (this.isAutoBattle) {
        this.time.delayedCall(500, () => {
          this.performAutoAction()
        })
      } else {
        // Manual battle - no countdown, player has full control
        this.countdownText.setText('Choose your action...')
      }
      
      console.log('🎮 [PLAYER] Your turn - choose your action!')
      
      // Validate button state after turn switch
      this.validateButtonState()
      
      // Add safety check to ensure turn system doesn't get stuck
      this.time.delayedCall(2000, () => {
        if (this.isPlayerTurn && this.isPlayerActionCompleted) {
          console.log('⚠️ [SAFETY] Player turn stuck with completed action, forcing end turn')
          this.endTurn()
        }
      })
    }
  }

  /**
   * Force reset turn system if it gets stuck
   */
  private forceResetTurnSystem() {
    console.log('🔄 [FORCE RESET] Resetting turn system')
    this.isPlayerActionCompleted = false
    this.isUltimateCutsceneActive = false
    this.isSpecialCutsceneActive = false
    
    if (this.isPlayerTurn) {
      this.turnText.setText('YOUR TURN')
      this.turnText.setStyle({ color: '#00ff00' })
      this.enableButtons()
      this.countdownText.setText('Choose your action...')
      console.log('🔓 [FORCE RESET] Player turn - buttons enabled')
    } else {
      this.turnText.setText('ENEMY TURN')
      this.turnText.setStyle({ color: '#ff0000' })
      this.disableButtons()
      this.countdownText.setText('')
      console.log('🔒 [FORCE RESET] Enemy turn - buttons disabled')
    }
  }

  /**
   * Validate button state based on current turn
   */
  private validateButtonState() {
    const shouldBeEnabled = this.isPlayerTurn && !this.isPlayerActionCompleted && 
                           !this.isUltimateCutsceneActive && !this.isSpecialCutsceneActive
    
    if (shouldBeEnabled) {
      this.enableButtons()
      console.log('🔓 [VALIDATION] Buttons should be enabled')
    } else {
      this.disableButtons()
      console.log('🔒 [VALIDATION] Buttons should be disabled')
    }
  }

  /**
   * Create triple slash attack effect with blinking animation
   */
  private createTripleSlashEffect(x: number, y: number) {
    console.log('⚔️ Creating triple slash attack effect')
    
    const tripleSlashImage = this.add.image(x, y, 'triple_slash_attack')
      .setOrigin(0.5)
      .setDepth(30)
      .setScale(0.25) // Smaller size for triple slash
      .setFlipX(true) // Flip horizontally to face left (towards left)
    
    // Quick blinking animation - flash briefly
    this.tweens.add({
      targets: tripleSlashImage,
      alpha: 0,
      duration: 80,
      ease: 'Power2',
      yoyo: true,
      repeat: 2, // Flash only 2 times for quick effect
      onComplete: () => {
        // Quick fade out
        this.tweens.add({
          targets: tripleSlashImage,
          alpha: 0,
          duration: 150,
          ease: 'Power2',
          onComplete: () => tripleSlashImage.destroy()
        })
      }
    })
  }

  /**
   * Create ultimate attack effect with blinking animation
   */
  private createUltimateAttackEffect(x: number, y: number) {
    console.log('💥 Creating ultimate attack effect')
    
    const ultimateImage = this.add.image(x, y, 'ultimate_attack')
      .setOrigin(0.5)
      .setDepth(30)
      .setScale(0.3) // Smaller size for ultimate attack
    
    // Longer blinking animation for ultimate attack
    this.tweens.add({
      targets: ultimateImage,
      alpha: 0,
      duration: 100,
      ease: 'Power2',
      yoyo: true,
      repeat: 6, // Flash 6 times for longer ultimate effect
      onComplete: () => {
        // Longer fade out for dramatic effect
        this.tweens.add({
          targets: ultimateImage,
          alpha: 0,
          duration: 500,
          ease: 'Power2',
          onComplete: () => ultimateImage.destroy()
        })
      }
    })
  }

  /**
   * Create special attack effect with blinking animation
   */
  private createSpecialAttackEffect(x: number, y: number) {
    console.log('🔥 Creating special attack effect')
    
    const specialImage = this.add.image(x, y, 'special_attack')
      .setOrigin(0.5)
      .setDepth(30)
      .setScale(0.25) // Small size for special attack
    
    // Quick blinking animation - flash briefly
    this.tweens.add({
      targets: specialImage,
      alpha: 0,
      duration: 80,
      ease: 'Power2',
      yoyo: true,
      repeat: 2, // Flash only 2 times for quick effect
      onComplete: () => {
        // Quick fade out
        this.tweens.add({
          targets: specialImage,
          alpha: 0,
          duration: 150,
          ease: 'Power2',
          onComplete: () => specialImage.destroy()
        })
      }
    })
  }

  private enemyTurn() {
    console.log('🎯 [ENEMY] Starting enemy turn')
    
    // Ensure enemy turn is properly set
    if (this.isPlayerTurn) {
      console.log('❌ [ENEMY] Error: Enemy turn called but it\'s player turn!')
      return
    }
    
    // Update AI dengan data terbaru
    this.enemyAI.updateCombatants(this.enemy, this.player)
    
    // Pilih aksi menggunakan AI
    const action = this.enemyAI.chooseAction()
    console.log(`🎯 [ENEMY] AI chose action: ${action.type}`)

    // Ensure enemy always performs an action
    let actionPerformed = false

    switch (action.type) {
      case 'attack':
        console.log('⚔️ [ENEMY] Starting attack action')
        this.performEnemyAttack()
        actionPerformed = true
        break

      case 'skill':
        if (action.skillId && this.enemy.mp >= 10) {
          this.performEnemySkill(action.skillId)
          this.enemy.mp -= 10
          actionPerformed = true
        } else {
          console.log(`${this.enemy.name} doesn't have enough MP! Falling back to attack`)
          this.performEnemyAttack()
          actionPerformed = true
        }
        break

      // Ronin tidak melakukan defend/dodge/block - selalu menyerang
      default:
        console.log('⚔️ [ENEMY] Fallback to attack action')
        this.performEnemyAttack()
        actionPerformed = true
        break
    }

    // Fallback: if no action was performed, force an attack
    if (!actionPerformed) {
      console.log('⚠️ [ENEMY] No action performed, forcing attack')
      this.performEnemyAttack()
    }

    this.updateStatusBars()
    
    // Note: endTurn() is now handled by individual attack/skill methods
    // to ensure proper timing with animations
  }

  private performEnemyAttack() {
    console.log('⚔️ Enemy performing attack with movement and animation');
    
    // Play enemy attack SFX
    this.playSFX('sfx_basic_attack', 0.5)
    
    // Check for automatic player defense (30% chance each)
    const playerDefense = this.checkPlayerDefense()
    
    if (playerDefense.type === 'dodge') {
      console.log('✅ Player dodged the attack!')
      
      // Show miss image with animation and cleanup
      const playerSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
      if (playerSprite) {
        const missImage = this.add.image(playerSprite.x, playerSprite.y - 50, 'miss_attack')
          .setOrigin(0.5)
          .setDepth(25)
          .setScale(0.15) // Much smaller scale so it doesn't cover the character
        
        // Animate and destroy image after 2 seconds
        this.tweens.add({
          targets: missImage,
          y: missImage.y - 30,
          alpha: 0,
          duration: 2000,
          ease: 'Power2',
          onComplete: () => missImage.destroy()
        })
      }
      
      // Still perform attack animation even if miss
      const enemySprite = this.children.getByName('ronin') as Phaser.GameObjects.Sprite
      if (enemySprite) {
        this.performEnemyAttackAnimation(enemySprite, playerSprite, false)
        
        // Add dodge effect for player (disappear temporarily)
        this.createDodgeEffect(playerSprite)
      }
      return
    }

    // Check if player blocked
    let damageMultiplier = 1
    if (playerDefense.type === 'block') {
      console.log('🛡️ Player blocked the attack!')
      damageMultiplier = 0.5 // Reduce damage by 50%
      
      // Show block image with animation and cleanup
      const playerSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
      if (playerSprite) {
        const blockImage = this.add.image(playerSprite.x, playerSprite.y - 50, 'block_attack')
          .setOrigin(0.5)
          .setDepth(25)
          .setScale(0.15) // Much smaller scale so it doesn't cover the character
        
        // Animate and destroy image after 2 seconds
        this.tweens.add({
          targets: blockImage,
          y: blockImage.y - 30,
          alpha: 0,
          duration: 2000,
          ease: 'Power2',
          onComplete: () => blockImage.destroy()
        })
      }
    }
    
    // Get enemy sprite
    const enemySprite = this.children.getByName('ronin') as Phaser.GameObjects.Sprite
    if (!enemySprite) {
      console.error('❌ [ENEMY] Ronin sprite not found! Cannot perform attack.')
      return
    }
    console.log('✅ [ENEMY] Ronin sprite found, proceeding with attack')
    
    const originalX = this.cameras.main.width * 0.7 // Posisi awal Ronin
    const originalY = this.cameras.main.height / 2 + 100
    const targetX = this.cameras.main.width * 0.3 + 50 // Posisi dekat dengan player
    const targetY = this.cameras.main.height / 2 + 100
    
    // Teleport ke posisi dekat player
    console.log('🔄 [ENEMY] Starting teleport to attack position')
    this.roninAnimations.createTeleportEffect(this, enemySprite, targetX, targetY, () => {
      console.log('✅ [ENEMY] Teleport completed, starting attack animation')
      // Play attack animation dengan state machine
      this.roninAnimations.playAnimation(enemySprite, 'attack')
      
      // Attack effect dengan timing yang tepat (disesuaikan dengan animasi yang lebih cepat)
      this.time.delayedCall(400, () => {
        this.roninAnimations.createAttackEffect(this, enemySprite.x, enemySprite.y, 'basic')
        
        // Calculate damage
        const attackResult = this.combatResolver.calculateDamage(this.enemy, this.player, 'basic_attack')
        const damage = Math.floor(attackResult.damage * damageMultiplier)
        this.player.hp = Math.max(0, this.player.hp - damage)
        
        // Player hurt effect
        this.createPlayerHurtEffect()
        
        // Show damage number on player
        const playerSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
        if (playerSprite) {
          this.showDamageNumber(playerSprite.x, playerSprite.y - 50, damage)
        }
        
        // Samurai knockback effect - mundur sedikit ke belakang lalu kembali
        this.time.delayedCall(300, () => {
          console.log('🔄 Starting Samurai knockback effect')
          const currentX = playerSprite.x
          const currentY = playerSprite.y
          const knockbackX = currentX - 80 // Mundur 80 pixel ke belakang
          const knockbackY = currentY
          
          // Mundur ke belakang
          this.tweens.add({
            targets: playerSprite,
            x: knockbackX,
            y: knockbackY,
            duration: 200,
            ease: 'Power2.easeOut',
            onComplete: () => {
              console.log('🔄 Samurai knocked back, now returning to original position')
              // Kembali ke posisi awal setelah knockback
              this.time.delayedCall(200, () => {
                const samuraiOriginalX = this.cameras.main.width * 0.3 // Posisi awal Samurai
                const samuraiOriginalY = this.cameras.main.height / 2 + 100
                this.samuraiAnimations.createReturnEffect(this, playerSprite, samuraiOriginalX, samuraiOriginalY, () => {
                  console.log('✅ Samurai returned to position after knockback')
                  this.samuraiAnimations.ensureIdleState(playerSprite)
                })
              })
            }
          })
        })
        
        this.updateStatusBars()
        
        // Return to original position after animation completes
        this.time.delayedCall(1000, () => {
          console.log('🔄 Starting Ronin return to original position')
          this.roninAnimations.createReturnEffect(this, enemySprite, originalX, originalY, () => {
            // Kembali ke idle animation seperti Samurai
            console.log('✅ Ronin returned to position without idle animation')
            // Kembali ke idle state setelah return
            this.roninAnimations.ensureIdleState(enemySprite)
            
            // End enemy turn after return to position
            this.time.delayedCall(500, () => {
              console.log('🔄 Enemy turn completed, ending turn')
              this.endTurn()
            })
          })
        })
        
        if (this.player.hp <= 0) {
          console.log('💀 [PLAYER] Player defeated!')
          this.createPlayerDeathEffect()
          this.endBattle(false)
          return
        }
      })
    })
  }

  private performEnemySkill(skillId: string) {
    console.log(`🔥 Enemy performing skill: ${skillId} with movement and animation`);
    
    // Play enemy skill SFX
    this.playSFX('sfx_special_attack', 0.5)
    
    // Get enemy sprite
    const enemySprite = this.children.getByName('ronin') as Phaser.GameObjects.Sprite
    if (!enemySprite) return
    
    const originalX = this.cameras.main.width * 0.7 // Posisi awal Ronin
    const originalY = this.cameras.main.height / 2 + 100
    const targetX = this.cameras.main.width * 0.3 + 50 // Posisi dekat dengan player
    const targetY = this.cameras.main.height / 2 + 100
    
    // Teleport ke posisi dekat player
    this.roninAnimations.createTeleportEffect(this, enemySprite, targetX, targetY, () => {
      // Play attack animation dengan state machine
      this.roninAnimations.playAnimation(enemySprite, 'attack')
      
      // Attack effect dengan timing yang tepat (disesuaikan dengan animasi yang lebih cepat)
      this.time.delayedCall(600, () => {
        this.roninAnimations.createAttackEffect(this, enemySprite.x, enemySprite.y, 'special')
        
        // Add triple slash attack effect with blinking animation
        this.createTripleSlashEffect(enemySprite.x, enemySprite.y)
        
        // Calculate damage
        const skillResult = this.combatResolver.calculateDamage(this.enemy, this.player, skillId)
        const damage = skillResult.damage
        this.player.hp = Math.max(0, this.player.hp - damage)
        
        // Player hurt effect
        this.createPlayerHurtEffect()
        
        // Show damage number on player
        const playerSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
        if (playerSprite) {
          this.showDamageNumber(playerSprite.x, playerSprite.y - 50, damage)
        }
        
        // Samurai knockback effect - mundur sedikit ke belakang lalu kembali
        this.time.delayedCall(300, () => {
          console.log('🔄 Starting Samurai knockback effect from skill')
          const currentX = playerSprite.x
          const currentY = playerSprite.y
          const knockbackX = currentX - 100 // Mundur 100 pixel ke belakang (lebih jauh untuk skill)
          const knockbackY = currentY
          
          // Mundur ke belakang
          this.tweens.add({
            targets: playerSprite,
            x: knockbackX,
            y: knockbackY,
            duration: 250,
            ease: 'Power2.easeOut',
            onComplete: () => {
              console.log('🔄 Samurai knocked back by skill, now returning to original position')
              // Kembali ke posisi awal setelah knockback
              this.time.delayedCall(250, () => {
                const samuraiOriginalX = this.cameras.main.width * 0.3 // Posisi awal Samurai
                const samuraiOriginalY = this.cameras.main.height / 2 + 100
                this.samuraiAnimations.createReturnEffect(this, playerSprite, samuraiOriginalX, samuraiOriginalY, () => {
                  console.log('✅ Samurai returned to position after skill knockback')
                  this.samuraiAnimations.ensureIdleState(playerSprite)
                })
              })
            }
          })
        })
        
        this.updateStatusBars()
        
        // Return to original position after animation completes
        this.time.delayedCall(1000, () => {
          console.log('🔄 Starting Ronin return to original position')
          this.roninAnimations.createReturnEffect(this, enemySprite, originalX, originalY, () => {
            // Kembali ke idle animation seperti Samurai
            console.log('✅ Ronin returned to position without idle animation')
            // Kembali ke idle state setelah return
            this.roninAnimations.ensureIdleState(enemySprite)
            
            // End enemy turn after return to position
            this.time.delayedCall(500, () => {
              console.log('🔄 Enemy turn completed, ending turn')
              this.endTurn()
            })
          })
        })
        
        if (this.player.hp <= 0) {
          console.log('💀 [PLAYER] Player defeated!')
          this.createPlayerDeathEffect()
          this.endBattle(false)
          return
        }
      })
    })
  }

  private performEnemyDodge() {
    console.log(this.enemy.name + ' dodges!')
    
    // Get enemy sprite
    const enemySprite = this.children.getByName('ronin') as Phaser.GameObjects.Sprite
    if (!enemySprite) return
    
    // Use RoninAnimations dodge effect
    this.roninAnimations.createDodgeEffect(this, enemySprite)
    
    console.log('✅ Enemy is now dodging - will avoid next attack')
  }

  private performEnemyBlock() {
    console.log(this.enemy.name + ' blocks!')
    
    // Get enemy sprite
    const enemySprite = this.children.getByName('ronin') as Phaser.GameObjects.Sprite
    if (!enemySprite) return
    
    // Use RoninAnimations block effect
    this.roninAnimations.createBlockEffect(this, enemySprite)
    
    console.log('✅ Enemy is now blocking - will reduce next attack damage')
  }

  private updateStatusBars() {
    // Update HP bars only (MP bar removed - using cooldown system)
    const playerHpPercent = this.player.hp / this.player.maxHp
    const enemyHpPercent = this.enemy.hp / this.enemy.maxHp

    const playerHpBar = this.children.getByName('playerHpBar') as Phaser.GameObjects.Rectangle
    const enemyHpBar = this.children.getByName('enemyHpBar') as Phaser.GameObjects.Rectangle

    if (playerHpBar) {
      playerHpBar.setScale(playerHpPercent, 1)
      playerHpBar.setOrigin(0.5, 0.5)
    }
    if (enemyHpBar) {
      enemyHpBar.setScale(enemyHpPercent, 1)
      enemyHpBar.setOrigin(0.5, 0.5)
    }
    
    // Update cooldown visual effects
    this.updateCooldownVisuals()
  }
  
  private updateCooldowns() {
    // Decrease cooldowns by 1 turn
    for (const skill in this.skillCooldowns) {
      if (this.skillCooldowns[skill] > 0) {
        this.skillCooldowns[skill]--
        console.log(`⏰ ${skill} cooldown: ${this.skillCooldowns[skill]} turns remaining`)
      }
    }
  }
  
  private canUseSkill(skill: string): boolean {
    return this.skillCooldowns[skill] === 0
  }
  
  private setSkillCooldown(skill: string, turns: number) {
    this.skillCooldowns[skill] = turns
    console.log(`⏰ ${skill} cooldown set to ${turns} turns`)
  }
  
  private updateCooldownVisuals() {
    // Update button visuals based on cooldowns
    this.actionButtons.forEach((btn, index) => {
      if (!btn || !btn.active) return
      
      let skillName = ''
      let cooldownTurns = 0
      
      // Map button index to skill
      switch (index) {
        case 0: // Basic Attack
          skillName = 'basic_attack'
          break
        case 1: // Special Attack
          skillName = 'special_attack'
          cooldownTurns = this.skillCooldowns['special_attack']
          break
        case 2: // Ultimate Attack
          skillName = 'ultimate_attack'
          cooldownTurns = this.skillCooldowns['ultimate_attack']
          break
        case 3: // Auto Battle
          return // No cooldown for auto battle
        case 4: // Run
          return // No cooldown for run
      }
      
      if (skillName === 'basic_attack') {
        // Basic attack is always available
        btn.setAlpha(1)
        btn.clearTint()
        return
      }
      
      if (cooldownTurns > 0) {
        // Skill is on cooldown
        btn.setAlpha(0.5)
        btn.setTint(0x666666) // Gray tint
        
        // Add cooldown text
        const cooldownText = this.add.text(btn.x, btn.y + 30, `${cooldownTurns}`, {
          fontSize: '16px',
          color: '#ff0000',
          fontFamily: 'Arial',
          stroke: '#ffffff',
          strokeThickness: 2
        }).setOrigin(0.5).setDepth(15)
        
        // Remove old cooldown text
        this.children.list.forEach(child => {
          if (child instanceof Phaser.GameObjects.Text && 
              child.text === `${cooldownTurns}` && 
              Math.abs(child.x - btn.x) < 10 && 
              Math.abs(child.y - (btn.y + 30)) < 10) {
            child.destroy()
          }
        })
        
        console.log(`⏰ ${skillName} on cooldown: ${cooldownTurns} turns`)
      } else {
        // Skill is available
        btn.setAlpha(1)
        btn.clearTint()
        
        // Remove any cooldown text
        this.children.list.forEach(child => {
          if (child instanceof Phaser.GameObjects.Text && 
              Math.abs(child.x - btn.x) < 10 && 
              Math.abs(child.y - (btn.y + 30)) < 10) {
            child.destroy()
          }
        })
      }
    })
  }


  private createSpecialAttackGlow(characterSprite: Phaser.GameObjects.Image) {
    // Create golden glow effect around character
    const glow = this.add.circle(characterSprite.x, characterSprite.y, 60, 0xffd700, 0.6)
      .setDepth(12)
      .setScale(0.1)
    
    // Animate glow effect
    this.tweens.add({
      targets: glow,
      scaleX: 1.5,
      scaleY: 1.5,
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => glow.destroy()
    })
    
    // Create multiple glow rings
    for (let i = 0; i < 3; i++) {
      const ring = this.add.circle(characterSprite.x, characterSprite.y, 40, 0xffaa00, 0.4)
        .setDepth(11)
        .setScale(0.1)
      
      this.tweens.add({
        targets: ring,
        scaleX: 2,
        scaleY: 2,
        alpha: 0,
        duration: 600,
        delay: i * 200,
        ease: 'Power2',
        onComplete: () => ring.destroy()
      })
    }
  }

  private createCharacterAura(characterSprite: Phaser.GameObjects.Sprite) {
    // Create subtle orange aura around character (like hurt effect)
    const aura = this.add.circle(characterSprite.x, characterSprite.y, 60, 0xff6600, 0.3)
      .setDepth(12)
      .setScale(1.0)
    
    // Animate aura briefly (like hurt animation)
    this.tweens.add({
      targets: aura,
      scaleX: 1.2,
      scaleY: 1.2,
      alpha: 0.1,
      duration: 800,
      ease: 'Power2',
      onComplete: () => {
        // Fade out and destroy
        this.tweens.add({
          targets: aura,
          alpha: 0,
          duration: 400,
          ease: 'Power2',
          onComplete: () => aura.destroy()
        })
      }
    })
    
    // Create one subtle ring
    const ring = this.add.circle(characterSprite.x, characterSprite.y, 40, 0xffaa00, 0.2)
      .setDepth(11)
      .setScale(1.0)
    
    this.tweens.add({
      targets: ring,
      scaleX: 1.3,
      scaleY: 1.3,
      alpha: 0,
      duration: 600,
      ease: 'Power2',
      onComplete: () => ring.destroy()
    })
  }

  private createUltimateAttackGlow(characterSprite: Phaser.GameObjects.Sprite) {
    // Create massive golden glow effect around character
    const glow = this.add.circle(characterSprite.x, characterSprite.y, 100, 0xff0000, 0.8)
      .setDepth(12)
      .setScale(0.1)
    
    // Animate glow effect
    this.tweens.add({
      targets: glow,
      scaleX: 3,
      scaleY: 3,
      alpha: 0,
      duration: 1200,
      ease: 'Power2',
      onComplete: () => glow.destroy()
    })
    
    // Create multiple glow rings for ultimate effect
    for (let i = 0; i < 5; i++) {
      const ring = this.add.circle(characterSprite.x, characterSprite.y, 60, 0xffaa00, 0.6)
        .setDepth(11)
        .setScale(0.1)
      
      this.tweens.add({
        targets: ring,
        scaleX: 3.5,
        scaleY: 3.5,
        alpha: 0,
        duration: 1000,
        delay: i * 150,
        ease: 'Power2',
        onComplete: () => ring.destroy()
      })
    }

    // Create energy particles
    for (let i = 0; i < 8; i++) {
      const particle = this.add.circle(
        characterSprite.x + (Math.random() - 0.5) * 100,
        characterSprite.y + (Math.random() - 0.5) * 100,
        5, 0xffff00, 0.8
      ).setDepth(13)
      
      this.tweens.add({
        targets: particle,
        scaleX: 2,
        scaleY: 2,
        alpha: 0,
        duration: 800,
        delay: i * 100,
        ease: 'Power2',
        onComplete: () => particle.destroy()
      })
    }
  }

  private showDamageNumber(x: number, y: number, damage: number, isBackstab: boolean = false) {
    // Create damage text with different colors
    const color = isBackstab ? '#ff6600' : '#ff0000' // Orange for backstab, red for normal
    const prefix = isBackstab ? 'BACKSTAB!' : '-'
    
    const damageText = this.add.text(x, y, `${prefix}${damage}`, {
      fontSize: isBackstab ? '28px' : '24px',
      color: color,
      fontFamily: 'Arial',
      stroke: '#ffffff',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(25)
    
    // Animate damage number
    this.tweens.add({
      targets: damageText,
      y: y - 50,
      alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => damageText.destroy()
    })
  }


  private createEnemyHurtEffect() {
    const enemySprite = this.children.getByName('ronin') as Phaser.GameObjects.Sprite
    if (!enemySprite) return
    
    // Tidak memanggil animasi hurt yang bergerak, hanya efek visual
    // this.roninAnimations.playAnimation(enemySprite, 'hurt') // Dihapus
    
    // Use RoninAnimations hurt effect (hanya flash merah + shake)
    this.roninAnimations.createHurtEffect(this, enemySprite)
  }

  private createPlayerHurtEffect() {
    const playerSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
    if (!playerSprite) return
    
    // Use SamuraiAnimations hurt effect (flash merah pada sprite)
    this.samuraiAnimations.createHurtEffect(this, playerSprite)
    
    // Add energy when taking damage
    this.addEnergyOnDamage()
  }
  
  private addEnergyOnDamage() {
    // Add 5 energy points when taking damage
    const energyGain = 5
    // MP system removed - using cooldown system instead
    console.log(`⚡ Energy system removed - using cooldown system instead`)
    
    // Energy gain is silent - no visual text
    this.updateStatusBars()
  }
  
  private checkEnemyDefense() {
    // Random chance for enemy to dodge or block (30% each)
    const random = Math.random()
    
    if (random < 0.3) {
      return { type: 'dodge' }
    } else if (random < 0.6) {
      return { type: 'block' }
    } else {
      return { type: 'none' }
    }
  }
  
  private checkPlayerDefense() {
    // Random chance for player to dodge or block (30% each)
    const random = Math.random()
    
    if (random < 0.3) {
      return { type: 'dodge' }
    } else if (random < 0.6) {
      return { type: 'block' }
    } else {
      return { type: 'none' }
    }
  }

  private createPlayerDeathEffect() {
    const playerSprite = this.children.getByName('samurai') as Phaser.GameObjects.Image
    if (!playerSprite) return
    
    // Death animation - fade out and fall
    this.tweens.add({
      targets: playerSprite,
      alpha: 0,
      y: playerSprite.y + 50,
      rotation: Math.PI / 4, // Rotate 45 degrees
      duration: 1000,
      ease: 'Power2'
    })
    
    // Death text
    const deathText = this.add.text(playerSprite.x, playerSprite.y - 100, 'DEFEATED!', {
      fontSize: '32px',
      color: '#ff0000',
      fontFamily: 'Arial',
      stroke: '#ffffff',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(30)
    
    this.tweens.add({
      targets: deathText,
      y: deathText.y - 50,
      alpha: 0,
      duration: 2000,
      ease: 'Power2',
      onComplete: () => deathText.destroy()
    })
  }

  private createEnemyDeathEffect() {
    const enemySprite = this.children.getByName('ronin') as Phaser.GameObjects.Sprite
    if (!enemySprite) return
    
    // Stop any current animation
    this.roninAnimations.stopAnimation(enemySprite)
    
    // Death animation - fade out and fall
    this.tweens.add({
      targets: enemySprite,
      alpha: 0,
      y: enemySprite.y + 50,
      rotation: -Math.PI / 4, // Rotate -45 degrees
      duration: 1000,
      ease: 'Power2'
    })
    
    // Victory text
    const victoryText = this.add.text(enemySprite.x, enemySprite.y - 100, 'VICTORY!', {
      fontSize: '32px',
      color: '#00ff00',
      fontFamily: 'Arial',
      stroke: '#ffffff',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(30)
    
    this.tweens.add({
      targets: victoryText,
      y: victoryText.y - 50,
      alpha: 0,
      duration: 2000,
      ease: 'Power2',
      onComplete: () => victoryText.destroy()
    })
  }

  // Method startActionCountdown dihapus karena tidak diperlukan lagi
  // Player sekarang memiliki kontrol penuh tanpa countdown

  private performAttackAnimation(characterSprite: Phaser.GameObjects.Sprite, _targetSprite: Phaser.GameObjects.Sprite, _isHit: boolean) {
    const originalX = this.cameras.main.width * 0.3 // Posisi awal Samurai
    const originalY = this.cameras.main.height / 2 + 100
    const targetX = this.cameras.main.width * 0.7 - 50 // Jarak yang tepat untuk basic attack
    const targetY = this.cameras.main.height / 2 + 100
    
    // Move character to attack position
    this.tweens.add({
      targets: characterSprite,
      x: targetX,
      y: targetY,
      duration: 300,
      ease: 'Power2',
      onComplete: () => {
        // Play attack animation
        this.samuraiAnimations.playAnimation(characterSprite, 'basic_attack')
        
        // Play attack SFX
        this.playSFX('sfx_basic_attack', 0.6)
        
        // Create attack effect
        this.samuraiAnimations.createAttackEffect(this, characterSprite.x, characterSprite.y, 'basic')
        
        // Return to original position after attack
        this.time.delayedCall(500, () => {
          this.tweens.add({
            targets: characterSprite,
            x: originalX,
            y: originalY,
            duration: 300,
            ease: 'Power2'
          })
        })
      }
    })
  }

  private createDodgeEffect(targetSprite: Phaser.GameObjects.Sprite) {
    // Create dodge effect - character disappears temporarily
    this.tweens.add({
      targets: targetSprite,
      alpha: 0,
      duration: 200,
      ease: 'Power2',
      onComplete: () => {
        // Make character reappear after dodge
        this.time.delayedCall(300, () => {
          this.tweens.add({
            targets: targetSprite,
            alpha: 1,
            duration: 200,
            ease: 'Power2'
          })
        })
      }
    })
  }

  private performEnemyAttackAnimation(enemySprite: Phaser.GameObjects.Sprite, _targetSprite: Phaser.GameObjects.Sprite, _isHit: boolean) {
    const originalX = this.cameras.main.width * 0.7 // Posisi awal Ronin
    const originalY = this.cameras.main.height / 2 + 100
    const targetX = this.cameras.main.width * 0.3 + 50 // Posisi dekat dengan player
    const targetY = this.cameras.main.height / 2 + 100
    
    // Teleport to attack position
    this.roninAnimations.createTeleportEffect(this, enemySprite, targetX, targetY)
    
    this.time.delayedCall(200, () => {
      // Play attack animation
      this.roninAnimations.playAnimation(enemySprite, 'attack')
      
      // Play attack SFX
      this.playSFX('sfx_basic_attack', 0.5)
      
      // Create attack effect
      this.roninAnimations.createAttackEffect(this, enemySprite.x, enemySprite.y, 'basic')
      
      // Return to original position after attack
      this.time.delayedCall(500, () => {
        this.roninAnimations.createTeleportEffect(this, enemySprite, originalX, originalY)
      })
    })
  }

  private handleResize(gameSize: Phaser.Structs.Size, _baseSize: Phaser.Structs.Size, _displaySize: Phaser.Structs.Size, _resolution: number) {
    console.log('🔄 Battle scene resize detected')
    console.log(`📐 New size: ${gameSize.width}x${gameSize.height}`)
    
    // Update camera bounds
    this.cameras.main.setBounds(0, 0, gameSize.width, gameSize.height)
    
    // Find and update background image
    const backgroundImages = this.children.list.filter(child => 
      child instanceof Phaser.GameObjects.Image && 
      child.texture && 
      child.texture.key === 'battleBackground'
    ) as Phaser.GameObjects.Image[]
    
    if (backgroundImages.length > 0) {
      const backgroundImage = backgroundImages[0]
      
      // Get texture dimensions
      const texture = this.textures.get('battleBackground')
      const textureWidth = texture.source[0].width
      const textureHeight = texture.source[0].height
      
      // Calculate new scale to fill screen
      const scaleX = gameSize.width / textureWidth
      const scaleY = gameSize.height / textureHeight
      const scale = Math.max(scaleX, scaleY)
      
      // Update background position and scale
      backgroundImage.setPosition(gameSize.width / 2, gameSize.height / 2)
      backgroundImage.setScale(scale)
      
      console.log(`✅ Background updated: scale ${scale}, position (${backgroundImage.x}, ${backgroundImage.y})`)
    }
    
    // Update UI elements
    this.updateUIForResize(gameSize.width, gameSize.height)
    
    // Update character positions to correct positions
    this.updateCharacterPositions(gameSize.width, gameSize.height)
  }
  
  private updateUIForResize(width: number, height: number) {
    // Update action buttons position
    this.actionButtons.forEach((btn, index) => {
      if (btn && btn.active) {
        const buttonSpacing = 100
        const startX = width / 2 - (this.actionButtons.length - 1) * buttonSpacing / 2
        btn.setPosition(startX + index * buttonSpacing, height - 80)
      }
    })
    
    // Update turn indicator position
    if (this.turnText) {
      this.turnText.setPosition(width / 2, 150)
    }
    if (this.countdownText) {
      this.countdownText.setPosition(width / 2, 180)
    }
    
    // Update status bars position
    const playerHpBar = this.children.getByName('playerHpBar') as Phaser.GameObjects.Rectangle
    const enemyHpBar = this.children.getByName('enemyHpBar') as Phaser.GameObjects.Rectangle
    const playerMpBar = this.children.getByName('playerMpBar') as Phaser.GameObjects.Rectangle
    
    if (playerHpBar) {
      playerHpBar.setPosition(width * 0.3, 80)
    }
    if (enemyHpBar) {
      enemyHpBar.setPosition(width * 0.7, 80)
    }
    if (playerMpBar) {
      playerMpBar.setPosition(width * 0.3, 100)
    }
    
    console.log(`✅ UI elements updated for new size: ${width}x${height}`)
  }
  
  private updateCharacterPositions(width: number, height: number) {
    // Update Samurai position
    const samuraiSprite = this.children.getByName('samurai') as Phaser.GameObjects.Sprite
    if (samuraiSprite) {
      samuraiSprite.setPosition(width * 0.3, height / 2 + 100)
      console.log(`✅ Samurai position updated to (${width * 0.3}, ${height / 2 + 100})`)
    }
    
    // Update Ronin position
    const roninSprite = this.children.getByName('ronin') as Phaser.GameObjects.Sprite
    if (roninSprite) {
      roninSprite.setPosition(width * 0.7, height / 2 + 100)
      console.log(`✅ Ronin position updated to (${width * 0.7}, ${height / 2 + 100})`)
    }
    
    console.log(`✅ Character positions updated for new size: ${width}x${height}`)
  }

  destroy() {
    // Clean up resize listener
    this.scale.off('resize', this.handleResize, this)
    console.log('🧹 Battle scene cleanup completed')
  }

  private returnToLobby() {
    console.log('🔄 Returning to Lobby...')
    
    // Clear any existing timers
    if (this.actionTimer) {
      this.actionTimer.destroy()
    }
    
    // Stop background music
    try {
      this.sound.stopAll()
    } catch (error) {
      console.log('⚠️ Error stopping audio:', error)
    }
    
    // Return to lobby immediately
    this.scene.start('LobbyScene')
  }

  private endBattle(playerWon: boolean) {
    console.log(`🏆 Battle ended! Player ${playerWon ? 'won' : 'lost'}`)
    
    // Clear any existing timers
    if (this.actionTimer) {
      this.actionTimer.destroy()
    }
    
    // Show battle result
    const resultText = this.add.text(this.cameras.main.width / 2, this.cameras.main.height / 2, 
      playerWon ? 'VICTORY!' : 'DEFEAT!', {
      fontSize: '48px',
      color: playerWon ? '#00ff00' : '#ff0000',
      fontFamily: 'Arial',
      stroke: '#ffffff',
      strokeThickness: 4
    }).setOrigin(0.5).setDepth(50)
    
    // Return to lobby after showing result
    this.time.delayedCall(3000, () => {
      this.returnToLobby()
    })
  }
}