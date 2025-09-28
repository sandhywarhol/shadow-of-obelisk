import Phaser from 'phaser'

/**
 * LoginScene - Halaman awal untuk login/authentication
 * Menampilkan form login dan tombol untuk masuk ke Lobby
 */
export default class LoginScene extends Phaser.Scene {
  private usernameInput!: Phaser.GameObjects.DOMElement
  private passwordInput!: Phaser.GameObjects.DOMElement
  private loginButton!: Phaser.GameObjects.Text

  constructor() {
    super({ key: 'LoginScene' })
  }

  preload() {
    // Load assets untuk login scene
    this.load.image('phantom_wallet_icon', '/assets/ui/icons/phantom wallet.png')
    this.load.image('setting_button', '/assets/ui/buttons/setting.png')
    
    // Load background awal untuk login
    this.load.image('background_awal', '/assets/map/background awal.png')
    
    console.log('🔐 Loading login assets...')
  }

  create() {
    this.createBackground()
    this.createLoginForm()
    this.createUI()
  }

  private createBackground() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    console.log('🎨 Creating login background...')
    
    // Check if background awal exists
    if (this.textures.exists('background_awal')) {
      console.log('✅ Background awal texture found in login')
      const backgroundImage = this.add.image(width / 2, height / 2, 'background_awal')
        .setOrigin(0.5)
        .setDepth(0)
      
      // Scale background to fit screen
      const scaleX = width / backgroundImage.width
      const scaleY = height / backgroundImage.height
      const scale = Math.min(scaleX, scaleY) * 0.9
      backgroundImage.setScale(scale)
      
      console.log('✅ Background awal created and scaled in login')
    } else {
      console.warn('⚠️ Background awal texture not found, using fallback')
      // Fallback gradient background
      this.add.rectangle(width / 2, height / 2, width, height, 0x2d1b69)
      this.add.rectangle(width / 2, height / 2 + 200, width, height / 2, 0x1a1a1a)
    }
  }

  private createLoginForm() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Title
    this.add.text(width / 2, height / 2 - 150, 'SHADOW OF OBELISK', {
      fontSize: '36px',
      color: '#ffffff',
      fontFamily: 'Arial',
      stroke: '#000000',
      strokeThickness: 3
    }).setOrigin(0.5).setDepth(10)

    // Subtitle
    this.add.text(width / 2, height / 2 - 100, 'Enter the Battle Arena', {
      fontSize: '20px',
      color: '#cccccc',
      fontFamily: 'Arial',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(10)

    // Username input (simplified - just a text box)
    this.add.text(width / 2, height / 2 - 30, 'Username:', {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: 'Arial',
      stroke: '#000000',
      strokeThickness: 2
    }).setOrigin(0.5).setDepth(10)

    // Username input box
    const usernameBox = this.add.rectangle(width / 2, height / 2 + 10, 300, 40, 0x333333, 0.8)
      .setStrokeStyle(2, 0x666666)
      .setDepth(10)
      .setInteractive()
      .on('pointerdown', () => this.showUsernameInput())

    this.add.text(width / 2, height / 2 + 10, 'Click to enter username', {
      fontSize: '16px',
      color: '#cccccc',
      fontFamily: 'Arial'
    }).setOrigin(0.5).setDepth(11)

    // Enter button
    this.loginButton = this.add.text(width / 2, height / 2 + 80, 'ENTER', {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'Arial',
      backgroundColor: '#4a4a4a',
      padding: { x: 30, y: 15 },
      stroke: '#000000',
      strokeThickness: 2
    })
      .setOrigin(0.5)
      .setDepth(10)
      .setInteractive()
      .on('pointerdown', () => this.enterGame())
      .on('pointerover', () => {
        this.loginButton.setStyle({ backgroundColor: '#666666' })
      })
      .on('pointerout', () => {
        this.loginButton.setStyle({ backgroundColor: '#4a4a4a' })
      })

    console.log('✅ Login form created')
  }

  private createUI() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Phantom wallet button
    this.createPhantomWalletButton()
    
    // Setting button
    this.createSettingButton()
  }

  private createPhantomWalletButton() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Phantom wallet button - positioned at bottom center
    const phantomBtn = this.add.text(width / 2, height - 100, 'Connect Phantom Wallet', {
      fontSize: '18px',
      color: '#ffffff',
      fontFamily: 'Arial',
      backgroundColor: '#4a4a4a',
      padding: { x: 20, y: 10 },
      stroke: '#000000',
      strokeThickness: 2
    })
      .setOrigin(0.5)
      .setDepth(10)
      .setInteractive()
      .on('pointerdown', () => this.connectPhantomWallet())
      .on('pointerover', () => {
        phantomBtn.setStyle({ backgroundColor: '#666666' })
      })
      .on('pointerout', () => {
        phantomBtn.setStyle({ backgroundColor: '#4a4a4a' })
      })

    // Add Phantom wallet icon next to the button
    if (this.textures.exists('phantom_wallet_icon')) {
      const phantomIcon = this.add.image(width / 2 - 120, height - 100, 'phantom_wallet_icon')
        .setScale(0.2)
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
      
      console.log('✅ Phantom wallet icon loaded and positioned')
    }

    console.log('✅ Phantom wallet button positioned at bottom center')
  }

  private createSettingButton() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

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
        .setOrigin(0.5)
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

  private showUsernameInput() {
    // Simple prompt for username (in real app, this would be a proper input field)
    const username = prompt('Enter your username:') || 'Player'
    console.log(`👤 Username entered: ${username}`)
    
    // Store username in localStorage
    localStorage.setItem('username', username)
  }

  private connectPhantomWallet() {
    console.log('🔗 Connecting to Phantom wallet...')
    // TODO: Implement actual Phantom wallet connection
    alert('Phantom wallet connection not implemented yet!')
  }

  private openSettings() {
    console.log('⚙️ Opening settings...')
    alert('Settings panel not implemented yet!')
  }

  private enterGame() {
    console.log('🎮 Entering game from login...')
    
    try {
      // Get username from localStorage or use default
      const username = localStorage.getItem('username') || 'Player'
      console.log(`👤 Logging in as: ${username}`)
      
      // Create default character data
      const characterData = {
        id: 1,
        name: username,
        level: 1,
        stats: { str: 12, agi: 15, vit: 10, int: 12 },
        hp: 100,
        maxHp: 100,
        mp: 25,
        maxMp: 50,
        skills: ['basic_attack', 'special_attack', 'ultimate_attack']
      }
      
      // Store character data
      localStorage.setItem('characterData', JSON.stringify(characterData))
      
      // Transition to LobbyScene
      console.log('🔄 Transitioning to LobbyScene...')
      this.scene.start('LobbyScene', { character: characterData })
    } catch (error) {
      console.error('❌ Error in enterGame:', error)
      // Fallback: try to start lobby anyway
      this.scene.start('LobbyScene')
    }
  }
}
