import Phaser from 'phaser'

interface CharacterOptions {
  gender: 'male' | 'female'
  hairColor: string
  outfitColor: string
  name: string
}

/**
 * CharacterCreateScene - Scene untuk membuat karakter baru
 * Memungkinkan customisasi gender, warna rambut, baju, dan nama
 */
export default class CharacterCreateScene extends Phaser.Scene {
  private options: CharacterOptions = {
    gender: 'male',
    hairColor: '#8B4513',
    outfitColor: '#4169E1',
    name: ''
  }

  constructor() {
    super({ key: 'CharacterCreateScene' })
  }

  create() {
    this.createBackground()
    this.createUI()
    this.createCharacterPreview()
  }

  private createBackground() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height
    
    this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e)
  }

  private createUI() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Title
    this.add.text(width / 2, 80, 'Create Character', {
      fontSize: '36px',
      color: '#ffffff',
      fontFamily: 'Arial'
    }).setOrigin(0.5)

    // Back button
    const backBtn = this.add.text(50, 50, '← Back', {
      fontSize: '20px',
      color: '#ffffff',
      fontFamily: 'Arial'
    }).setInteractive()
    .on('pointerdown', () => this.scene.start('LobbyScene'))

    // Gender selection
    this.createGenderSelection()
    
    // Color selection
    this.createColorSelection()
    
    // Name input
    this.createNameInput()
    
    // Create button
    this.createCreateButton()
  }

  private createGenderSelection() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    this.add.text(width / 2, 200, 'Gender:', {
      fontSize: '24px',
      color: '#ffffff',
      fontFamily: 'Arial'
    }).setOrigin(0.5)

    const maleBtn = this.add.text(width / 2 - 100, 250, 'Male', {
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: '#4a4a4a',
      padding: { x: 15, y: 8 }
    }).setInteractive()
    .on('pointerdown', () => {
      this.options.gender = 'male'
      this.updateCharacterPreview()
    })

    const femaleBtn = this.add.text(width / 2 + 100, 250, 'Female', {
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: '#4a4a4a',
      padding: { x: 15, y: 8 }
    }).setInteractive()
    .on('pointerdown', () => {
      this.options.gender = 'female'
      this.updateCharacterPreview()
    })
  }

  private createColorSelection() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Hair color
    this.add.text(width / 2, 320, 'Hair Color:', {
      fontSize: '20px',
      color: '#ffffff',
      fontFamily: 'Arial'
    }).setOrigin(0.5)

    const hairColors = ['#8B4513', '#FFD700', '#FF0000', '#000000', '#FFFFFF']
    hairColors.forEach((color, index) => {
      const btn = this.add.rectangle(width / 2 - 100 + (index * 40), 360, 30, 30, Phaser.Display.Color.HexStringToColor(color).color)
        .setInteractive()
        .on('pointerdown', () => {
          this.options.hairColor = color
          this.updateCharacterPreview()
        })
    })

    // Outfit color
    this.add.text(width / 2, 420, 'Outfit Color:', {
      fontSize: '20px',
      color: '#ffffff',
      fontFamily: 'Arial'
    }).setOrigin(0.5)

    const outfitColors = ['#4169E1', '#FF6347', '#32CD32', '#FFD700', '#8A2BE2']
    outfitColors.forEach((color, index) => {
      const btn = this.add.rectangle(width / 2 - 100 + (index * 40), 460, 30, 30, Phaser.Display.Color.HexStringToColor(color).color)
        .setInteractive()
        .on('pointerdown', () => {
          this.options.outfitColor = color
          this.updateCharacterPreview()
        })
    })
  }

  private createNameInput() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    this.add.text(width / 2, 520, 'Character Name:', {
      fontSize: '20px',
      color: '#ffffff',
      fontFamily: 'Arial'
    }).setOrigin(0.5)

    // Placeholder untuk input field (dalam implementasi nyata bisa pakai HTML input)
    const nameDisplay = this.add.text(width / 2, 560, 'Ninja', {
      fontSize: '18px',
      color: '#ffffff',
      backgroundColor: '#333333',
      padding: { x: 10, y: 5 }
    }).setOrigin(0.5)
    .setInteractive()
    .on('pointerdown', () => {
      const name = prompt('Enter character name:')
      if (name) {
        this.options.name = name
        nameDisplay.setText(name)
      }
    })
  }

  private createCreateButton() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    const createBtn = this.add.text(width / 2, height - 100, 'Create Character', {
      fontSize: '24px',
      color: '#ffffff',
      backgroundColor: '#4CAF50',
      padding: { x: 20, y: 10 }
    }).setOrigin(0.5)
    .setInteractive()
    .on('pointerdown', () => this.createCharacter())
    .on('pointerover', () => createBtn.setStyle({ backgroundColor: '#45a049' }))
    .on('pointerout', () => createBtn.setStyle({ backgroundColor: '#4CAF50' }))
  }

  private createCharacterPreview() {
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Preview area
    this.add.rectangle(width - 200, height / 2, 300, 400, 0x333333, 0.8)
      .setStrokeStyle(2, 0x666666)

    this.add.text(width - 200, height / 2 - 150, 'Preview', {
      fontSize: '20px',
      color: '#ffffff',
      fontFamily: 'Arial'
    }).setOrigin(0.5)

    this.updateCharacterPreview()
  }

  private updateCharacterPreview() {
    // Update preview character berdasarkan pilihan
    // Dalam implementasi nyata, ini akan menggambar karakter dengan warna yang dipilih
    const width = this.cameras.main.width
    const height = this.cameras.main.height

    // Placeholder untuk preview character
    this.add.text(width - 200, height / 2, `Gender: ${this.options.gender}\nHair: ${this.options.hairColor}\nOutfit: ${this.options.outfitColor}`, {
      fontSize: '14px',
      color: '#cccccc',
      fontFamily: 'Arial',
      align: 'center'
    }).setOrigin(0.5)
  }

  private createCharacter() {
    // Simpan data karakter
    const characterData = {
      id: Date.now(),
      name: this.options.name || 'Ninja',
      gender: this.options.gender,
      hairColor: this.options.hairColor,
      outfitColor: this.options.outfitColor,
      level: 1,
      stats: { str: 10, agi: 12, vit: 8, int: 10 },
      hp: 100,
      mp: 50,
      skills: ['basic_attack', 'fireball']
    }

    localStorage.setItem('characterData', JSON.stringify(characterData))
    
    // Kembali ke lobby
    this.scene.start('LobbyScene')
  }
}
