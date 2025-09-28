import Phaser from 'phaser'

/**
 * LobbyScene - Scene utama untuk menu dan navigasi
 * Menampilkan opsi: Create Character, Battle, Shop, dll
 */
export default class LobbyScene extends Phaser.Scene {
  private characterData: any = null

  constructor() {
    super({ key: 'LobbyScene' })
  }

  preload() {
    console.log('🔄 Loading lobby assets...')
    
    // Add error handling for asset loading
    this.load.on('loaderror', (file: any) => {
      console.error(`❌ Failed to load: ${file.key} from ${file.url}`)
    })
    
    this.load.on('filecomplete', (key: string, type: string) => {
      console.log(`✅ Asset loaded: ${key} (${type})`)
    })
    
    this.load.on('complete', () => {
      console.log('✅ All lobby assets loaded successfully')
    })
    
    // Load lobby background
    this.load.image('background_lobby', '/assets/map/background lobby.png')
    console.log('🏛️ Loading lobby background')
    
    // Load lobby button assets
    this.load.image('button_adventure', '/assets/ui/buttons/adventure button.png')
    this.load.image('button_pvp', '/assets/ui/buttons/PVP button.png')
    this.load.image('button_shop', '/assets/ui/buttons/shop button.png')
    this.load.image('button_training', '/assets/ui/buttons/training button.png')
    this.load.image('button_profile', '/assets/ui/buttons/profile button.png')
    this.load.image('button_minigame', '/assets/ui/buttons/mini game button.png')
    this.load.image('button_options', '/assets/ui/buttons/option button.png')
    this.load.image('button_setting', '/assets/ui/buttons/setting.png')
    
    console.log('🎮 Loading lobby button assets')
  }

  create() {
    this.createBackground()
    this.createUI()
    this.loadCharacterData()
  }

  private createBackground() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    console.log('🎨 Creating lobby background...');
    
    // Check if lobby background exists
    if (this.textures.exists('background_lobby')) {
      console.log('✅ Background lobby texture found in lobby');
      // Create background image that fills the screen
      const backgroundImage = this.add.image(width / 2, height / 2, 'background_lobby')
        .setOrigin(0.5)
        .setDepth(0) // Background layer
      
      // Scale background to fit screen (smaller scale)
      const scaleX = width / backgroundImage.width
      const scaleY = height / backgroundImage.height
      const scale = Math.min(scaleX, scaleY) * 0.9 // Use min and reduce by 10%
      backgroundImage.setScale(scale)
      
      console.log('✅ Background lobby created and scaled in lobby');
    } else {
      console.warn('⚠️ Background lobby texture not found, using fallback');
      // Fallback to gradient background
      this.add.rectangle(width / 2, height / 2, width, height, 0x2d1b69)
      this.add.rectangle(width / 2, height / 2 + 200, width, height / 2, 0x1a1a1a)
      
      // Add lobby text overlay
      this.add.text(width / 2, height / 2, 'LOBBY', {
        fontSize: '48px',
        color: '#ff6600',
        fontFamily: 'Arial',
        stroke: '#000000',
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(1)
    }
  }

  private createUI() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // No title text since it's already in the background image
    // No character panel - removed as requested

    // Lobby feature buttons
    this.createLobbyButtons()
    
    // Logout button
    this.createLogoutButton()
    
    // Setting button
    this.createSettingButton()
  }


  private createLobbyButtons() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Create responsive grid layout for lobby buttons (7 buttons in 3x3 grid)
    const buttonSize = Math.min(100, width / 8) // Larger button size
    const spacing = 100 // Fixed 100px spacing between buttons
    
    // Calculate proper center position for 3x3 grid
    const totalGridWidth = (buttonSize * 3) + (spacing * 2) // 3 buttons + 2 spaces
    const totalGridHeight = (buttonSize * 3) + (spacing * 2) // 3 rows + 2 spaces
    const startX = (width - totalGridWidth) / 2 + buttonSize / 2 // Center horizontally
    const startY = (height - totalGridHeight) / 2 + buttonSize / 2 // Center vertically

    // Define all lobby features with their corresponding button assets
    // Layout: 3 columns, 3 rows with better distribution
    const lobbyFeatures = [
      { text: 'Start Adventure', action: 'startAdventure', asset: 'button_adventure', x: 0, y: 0 },
      { text: 'PvP Arena', action: 'pvpArena', asset: 'button_pvp', x: 1, y: 0 },
      { text: 'Shop', action: 'shop', asset: 'button_shop', x: 2, y: 0 },
      { text: 'Training', action: 'training', asset: 'button_training', x: 0, y: 1 },
      { text: 'Profile', action: 'profile', asset: 'button_profile', x: 1, y: 1 },
      { text: 'Mini Games', action: 'miniGames', asset: 'button_minigame', x: 2, y: 1 },
      { text: 'Options', action: 'options', asset: 'button_options', x: 1, y: 2 } // Center the last button
    ]

    // Create image buttons in grid layout
    lobbyFeatures.forEach(feature => {
      const x = startX + feature.x * (buttonSize + spacing)
      const y = startY + feature.y * (buttonSize + spacing)

      let button: Phaser.GameObjects.GameObject

      // Try to create image button first
      if (this.textures.exists(feature.asset)) {
        button = this.add.image(x, y, feature.asset)
          .setScale(buttonSize / 250) // Better scale ratio for compact buttons
          .setInteractive()
          .setDepth(10)
      } else {
        // Fallback to text button if image not found
        console.warn(`⚠️ Button image ${feature.asset} not found, using text fallback`)
        button = this.add.text(x, y, feature.text, {
          fontSize: `${Math.min(16, width / 40)}px`,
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
      }

      // Add event handlers with hover effects
      button.on('pointerdown', () => this.handleLobbyAction(feature.action))
        .on('pointerover', () => {
          // Scale up button on hover
          if ('setScale' in button) {
            (button as any).setScale((buttonSize / 250) * 1.1) // 10% larger
          }
          
          // Add soft golden outer glow effect
          const glow1 = this.add.circle(x, y, buttonSize * 0.6, 0xffd700, 0.15)
            .setDepth(9) // Behind button
            .setName(`glow1_${feature.action}`)
          
          const glow2 = this.add.circle(x, y, buttonSize * 0.8, 0xffaa00, 0.08)
            .setDepth(8) // Behind first glow
            .setName(`glow2_${feature.action}`)
          
          const glow3 = this.add.circle(x, y, buttonSize * 1.0, 0xff6600, 0.04)
            .setDepth(7) // Behind second glow
            .setName(`glow3_${feature.action}`)
          
          // Add subtle pulsing glow animation
          this.tweens.add({
            targets: [glow1, glow2, glow3],
            scaleX: 1.1,
            scaleY: 1.1,
            alpha: 0.08,
            duration: 800,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
          })
          
          // Tint effect for image buttons
          if ('setTint' in button) {
            (button as any).setTint(0xffffff)
          } else if ('setStyle' in button) {
            (button as any).setStyle({ backgroundColor: '#666666' })
          }
        })
        .on('pointerout', () => {
          // Scale back to normal
          if ('setScale' in button) {
            (button as any).setScale(buttonSize / 250)
          }
          
          // Remove all glow effects
          const glow1 = this.children.getByName(`glow1_${feature.action}`)
          const glow2 = this.children.getByName(`glow2_${feature.action}`)
          const glow3 = this.children.getByName(`glow3_${feature.action}`)
          
          if (glow1) glow1.destroy()
          if (glow2) glow2.destroy()
          if (glow3) glow3.destroy()
          
          // Clear tint
          if ('clearTint' in button) {
            (button as any).clearTint()
          } else if ('setStyle' in button) {
            (button as any).setStyle({ backgroundColor: '#4a4a4a' })
          }
        })

      console.log(`✅ ${feature.text} button created at (${x}, ${y}) using ${feature.asset}`)
    })

    console.log('✅ All lobby image buttons created in grid layout')
  }

  private createLogoutButton() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Logout button - positioned at top left
    const logoutBtn = this.add.text(50, 50, 'Logout', {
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
      .on('pointerdown', () => this.logout())
      .on('pointerover', () => {
        logoutBtn.setStyle({ backgroundColor: '#666666' })
      })
      .on('pointerout', () => {
        logoutBtn.setStyle({ backgroundColor: '#4a4a4a' })
      })

    console.log('✅ Logout button created at top left')
  }

  private handleLobbyAction(action: string) {
    console.log(`🎮 Lobby action: ${action}`)
    
    switch (action) {
      case 'startAdventure':
        this.startAdventure()
        break
      case 'pvpArena':
        this.openPvPArena()
        break
      case 'shop':
        this.openShop()
        break
      case 'training':
        this.openTraining()
        break
      case 'profile':
        this.openProfile()
        break
      case 'miniGames':
        this.openMiniGames()
        break
      case 'options':
        this.openOptions()
        break
      default:
        console.log(`❌ Unknown lobby action: ${action}`)
    }
  }

  private createSettingButton() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    console.log('🔍 Checking for setting button texture...')
    console.log('Available textures:', Object.keys(this.textures.list))

    // Setting button - positioned at top right
    if (this.textures.exists('setting_button')) {
      console.log('✅ Setting button texture found!')
      const settingBtn = this.add.image(width - 50, 50, 'setting_button')
        .setScale(0.3)
        .setDepth(10)
        .setInteractive()
        .on('pointerdown', () => this.openSettings())
        .on('pointerover', () => {
          settingBtn.setTint(0xcccccc)
        })
        .on('pointerout', () => {
          settingBtn.clearTint()
        })
      
      console.log('✅ Setting button positioned at top right')
    } else {
      console.log('⚠️ Setting button texture not found, using text fallback')
      
      // Fallback text button
      const settingBtn = this.add.text(width - 50, 50, '⚙️', {
        fontSize: '24px',
        color: '#ffffff',
        fontFamily: 'Arial',
        backgroundColor: '#4a4a4a',
        padding: { x: 10, y: 5 },
        stroke: '#000000',
        strokeThickness: 2
      })
        .setOrigin(0.5, 0.5)
        .setDepth(10)
        .setInteractive()
        .on('pointerdown', () => this.openSettings())
        .on('pointerover', () => {
          settingBtn.setStyle({ backgroundColor: '#666666' })
        })
        .on('pointerout', () => {
          settingBtn.setStyle({ backgroundColor: '#4a4a4a' })
        })
      
      console.log('✅ Setting button (text fallback) created at top right')
    }
  }

  private openSettings() {
    console.log('⚙️ Opening settings...')
    // TODO: Implement settings panel
    // For now, just show a message
    alert('Settings panel not implemented yet!\nWill include:\n- Background music volume\n- Sound effects volume\n- Music on/off toggle')
  }


  private loadCharacterData() {
    // Load dari localStorage atau server
    const savedData = localStorage.getItem('characterData')
    if (savedData) {
      this.characterData = JSON.parse(savedData)
    }
  }

  private startAdventure() {
    console.log('🎮 Starting adventure...')
    
    try {
      if (!this.characterData) {
        // Jika belum ada character, buat default
        this.characterData = {
          id: 1,
          name: 'Samurai',
          level: 1,
          stats: { str: 12, agi: 15, vit: 10, int: 12 },
          hp: 100,
          maxHp: 100,
          mp: 25,
          maxMp: 50,
          skills: ['basic_attack', 'special_attack', 'ultimate_attack']
        }
        console.log('✅ Default character created for adventure')
      }
      
      // Transisi ke BattleScene dengan data character
      console.log('🔄 Transitioning to BattleScene...')
      this.scene.start('BattleScene', { character: this.characterData })
    } catch (error) {
      console.error('❌ Error in startAdventure:', error)
      // Fallback: try to start battle anyway
      this.scene.start('BattleScene')
    }
  }

  private logout() {
    console.log('🚪 Logging out...')
    
    try {
      // Clear stored data
      localStorage.removeItem('username')
      localStorage.removeItem('characterData')
      
      // Return to login scene
      console.log('🔄 Returning to LoginScene...')
      this.scene.start('LoginScene')
    } catch (error) {
      console.error('❌ Error in logout:', error)
      // Fallback: try to start login anyway
      this.scene.start('LoginScene')
    }
  }

  // Lobby feature functions
  private openPvPArena() {
    console.log('⚔️ Opening PvP Arena...')
    alert('PvP Arena not implemented yet!\nWill include:\n- Player vs Player battles\n- Ranking system\n- Tournament mode')
  }

  private openShop() {
    console.log('🛒 Opening Shop...')
    alert('Shop not implemented yet!\nWill include:\n- Weapons and armor\n- Consumables\n- Cosmetics\n- Special items')
  }

  private openTraining() {
    console.log('🎓 Opening Training...')
    alert('Training not implemented yet!\nWill include:\n- Skill training\n- Jutsu learning\n- Character progression\n- Tutorials')
  }

  private openProfile() {
    console.log('👤 Opening Profile...')
    alert('Profile not implemented yet!\nWill include:\n- Character stats\n- Achievements\n- Progress tracking\n- Personal settings')
  }

  private openMiniGames() {
    console.log('🎮 Opening Mini Games...')
    alert('Mini Games not implemented yet!\nWill include:\n- Puzzle games\n- Card games\n- Racing\n- Events')
  }

  private openOptions() {
    console.log('⚙️ Opening Options...')
    alert('Options not implemented yet!\nWill include:\n- Audio settings\n- Graphics settings\n- Controls\n- Account settings')
  }


}
