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
    // Load Phantom wallet icon
    this.load.image('phantom_wallet_icon', 'assets/ui/icons/phantom wallet.png')
    console.log('🔗 Loading Phantom wallet icon')
    
    // Load setting button
    this.load.image('setting_button', 'assets/ui/buttons/setting.png')
    console.log('⚙️ Loading setting button')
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
    
    // Check if background awal exists
    if (this.textures.exists('background_awal')) {
      console.log('✅ Background awal texture found in lobby');
      // Create background image that fills the screen
      const backgroundImage = this.add.image(width / 2, height / 2, 'background_awal')
        .setOrigin(0.5)
        .setDepth(0) // Background layer
      
      // Scale background to fit screen (smaller scale)
      const scaleX = width / backgroundImage.width
      const scaleY = height / backgroundImage.height
      const scale = Math.min(scaleX, scaleY) * 0.9 // Use min and reduce by 10%
      backgroundImage.setScale(scale)
      
      console.log('✅ Background awal created and scaled in lobby');
    } else {
      console.error('❌ Background awal texture not found in lobby!');
      // Fallback to gradient background
      this.add.rectangle(width / 2, height / 2, width, height, 0x2d1b69)
      this.add.rectangle(width / 2, height / 2 + 200, width, height / 2, 0x1a1a1a)
    }
  }

  private createUI() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // No title text since it's already in the background image
    // No character panel - removed as requested

    // Menu buttons
    this.createMenuButtons()
    
    // Phantom wallet button
    this.createPhantomWalletButton()
    
    // Setting button
    this.createSettingButton()
  }


  private createMenuButtons() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    const buttonStyle = {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'Arial',
      backgroundColor: '#4a4a4a',
      padding: { x: 30, y: 15 },
      stroke: '#000000',
      strokeThickness: 2
    }

    // Start Battle button - positioned exactly in center (no background circle)
    const battleBtn = this.add.text(width / 2, height / 2, 'Start Battle', buttonStyle)
      .setOrigin(0.5, 0.5) // Center the text origin
      .setDepth(10) // Above background
      .setInteractive()
      .on('pointerdown', () => this.startBattle())
      .on('pointerover', () => {
        battleBtn.setStyle({ backgroundColor: '#666666' })
      })
      .on('pointerout', () => {
        battleBtn.setStyle({ backgroundColor: '#4a4a4a' })
      })

    console.log(`✅ Start Battle button positioned at center: (${width / 2}, ${height / 2})`)
  }

  private createPhantomWalletButton() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    const buttonStyle = {
      fontSize: '20px',
      color: '#ffffff',
      fontFamily: 'Arial',
      backgroundColor: '#4a4a4a',
      padding: { x: 30, y: 15 },
      stroke: '#000000',
      strokeThickness: 2
    }

    // Phantom wallet button - positioned below Start Battle button
    const phantomBtn = this.add.text(width / 2, height / 2 + 100, 'Connect Phantom', buttonStyle)
      .setOrigin(0.5, 0.5)
      .setDepth(10)
      .setInteractive()
      .on('pointerdown', () => this.connectPhantomWallet())
      .on('pointerover', () => {
        phantomBtn.setStyle({ backgroundColor: '#666666' })
      })
      .on('pointerout', () => {
        phantomBtn.setStyle({ backgroundColor: '#4a4a4a' })
      })

    // Add Phantom wallet icon next to the button (same size as button, with proper spacing)
    if (this.textures.exists('phantom_wallet_icon')) {
      const phantomIcon = this.add.image(width / 2 - 140, height / 2 + 100, 'phantom_wallet_icon')
        .setScale(0.25) // Scale to match button size
        .setDepth(11)
        .setInteractive()
        .on('pointerdown', () => this.connectPhantomWallet())
        .on('pointerover', () => {
          phantomIcon.setTint(0xcccccc)
          phantomBtn.setStyle({ backgroundColor: '#666666' })
        })
        .on('pointerout', () => {
          phantomIcon.clearTint()
          phantomBtn.setStyle({ backgroundColor: '#4a4a4a' })
        })
      
      console.log('✅ Phantom wallet icon loaded and positioned (matching button size)')
    } else {
      console.log('⚠️ Phantom wallet icon not found, using text only')
    }

    console.log(`✅ Phantom wallet button positioned below Start Battle: (${width / 2}, ${height / 2 + 100})`)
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

  private connectPhantomWallet() {
    console.log('🔗 Connecting to Phantom wallet...')
    // TODO: Implement actual Phantom wallet connection
    // For now, just show a message
    alert('Phantom wallet connection not implemented yet!')
  }

  private loadCharacterData() {
    // Load dari localStorage atau server
    const savedData = localStorage.getItem('characterData')
    if (savedData) {
      this.characterData = JSON.parse(savedData)
    }
  }

  private startBattle() {
    if (!this.characterData) {
      // Jika belum ada character, buat default
      this.characterData = {
        id: 1,
        name: 'Ninja',
        level: 1,
        stats: { str: 10, agi: 12, vit: 8, int: 10 },
        hp: 100,
        mp: 50
      }
    }
    this.scene.start('BattleScene', { character: this.characterData })
  }


}
