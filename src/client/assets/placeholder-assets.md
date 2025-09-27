# Placeholder Assets

File ini berisi informasi tentang placeholder assets yang digunakan dalam development.

## 🎨 Sprites yang Diperlukan

### Characters
- `hero.png` - Player character sprite (32x32 atau 64x64)
- `enemy.png` - Enemy character sprite
- `npc.png` - NPC character sprite

### UI Elements
- `button.png` - Button background
- `panel.png` - Panel background
- `logo.png` - Game logo
- `icon_*.png` - Skill dan item icons

### Backgrounds
- `bg_lobby.png` - Lobby background
- `bg_battle.png` - Battle arena background
- `bg_character.png` - Character creation background

## 🔊 Audio yang Diperlukan

### Music
- `bgm_lobby.mp3` - Lobby background music
- `bgm_battle.mp3` - Battle background music
- `bgm_victory.mp3` - Victory music

### Sound Effects
- `sfx_attack.wav` - Attack sound
- `sfx_skill.wav` - Skill cast sound
- `sfx_hit.wav` - Hit sound
- `sfx_critical.wav` - Critical hit sound
- `sfx_button.wav` - Button click sound

## 📝 Implementasi Asset

### 1. Tambahkan ke Preload
```typescript
// Di BootScene.ts
this.load.image('hero', 'assets/sprites/hero.png')
this.load.image('enemy', 'assets/sprites/enemy.png')
this.load.image('button', 'assets/ui/button.png')
```

### 2. Gunakan dalam Scene
```typescript
// Di BattleScene.ts
this.add.image(x, y, 'hero')
this.add.image(x, y, 'enemy')
```

### 3. Audio Implementation
```typescript
// Preload audio
this.load.audio('bgm_battle', 'assets/audio/bgm_battle.mp3')

// Play audio
this.sound.play('bgm_battle', { loop: true })
```

## 🎯 Asset Specifications

### Sprite Requirements
- Format: PNG dengan transparency
- Size: 32x32, 64x64, atau 128x128 pixels
- Color depth: 32-bit RGBA
- Animation: Sprite sheets untuk animations

### Audio Requirements
- Music: MP3 atau OGG format
- Sound effects: WAV atau MP3 format
- Bitrate: 128kbps untuk music, 44.1kHz untuk SFX
- Length: 2-5 menit untuk music, < 2 detik untuk SFX

## 🔧 Asset Pipeline

### 1. Create Assets
- Gunakan tools seperti Aseprite, Photoshop, atau GIMP
- Export dalam format yang sesuai
- Optimize file size

### 2. Add to Project
- Copy ke folder `src/client/assets/`
- Update preload di BootScene
- Test di browser

### 3. Optimization
- Compress images (TinyPNG, ImageOptim)
- Optimize audio (Audacity, FFmpeg)
- Use sprite sheets untuk animations

## 📁 Folder Structure

```
src/client/assets/
├── sprites/
│   ├── characters/
│   │   ├── hero.png
│   │   ├── enemy.png
│   │   └── npc.png
│   └── effects/
│       ├── fireball.png
│       └── lightning.png
├── ui/
│   ├── button.png
│   ├── panel.png
│   └── icons/
├── backgrounds/
│   ├── lobby.png
│   └── battle.png
└── audio/
    ├── music/
    └── sfx/
```

## 🎨 Color Palette

### Primary Colors
- Background: `#1a1a1a` (Dark)
- Primary: `#4CAF50` (Green)
- Secondary: `#FF5722` (Orange)
- Accent: `#2196F3` (Blue)

### Element Colors
- Fire: `#FF4500`
- Water: `#1E90FF`
- Wind: `#32CD32`
- Earth: `#8B4513`
- Lightning: `#FFD700`

## 🚀 Production Assets

Untuk production, ganti placeholder assets dengan:

1. **Professional Sprites** - Hire artist atau gunakan asset store
2. **High-quality Audio** - Professional music dan sound effects
3. **Optimized Files** - Compressed dan optimized untuk web
4. **Multiple Resolutions** - Support untuk berbagai screen sizes
5. **Animation Sprites** - Sprite sheets untuk smooth animations

## 📱 Mobile Considerations

- Touch-friendly button sizes (min 44x44px)
- High DPI support (@2x, @3x assets)
- Compressed audio untuk bandwidth
- Optimized sprites untuk performance

---

**Note**: Asset ini adalah placeholder untuk development. Untuk production, gunakan assets berkualitas tinggi yang sesuai dengan tema game.
