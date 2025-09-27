# UI Assets

Folder ini untuk menyimpan semua asset UI (User Interface) dalam game.

## 📁 Struktur Folder

### `/buttons/`
- **button_default.png** - Button default state
- **button_hover.png** - Button hover state
- **button_pressed.png** - Button pressed state
- **button_disabled.png** - Button disabled state
- **button_primary.png** - Primary button style
- **button_secondary.png** - Secondary button style

### `/panels/`
- **panel_background.png** - Panel background
- **panel_character.png** - Character info panel
- **panel_battle.png** - Battle UI panel
- **panel_inventory.png** - Inventory panel
- **panel_shop.png** - Shop panel
- **panel_settings.png** - Settings panel

### `/icons/`
- **icon_attack.png** - Attack skill icon
- **icon_fireball.png** - Fireball skill icon
- **icon_heal.png** - Heal skill icon
- **icon_defend.png** - Defend action icon
- **icon_hp.png** - HP bar icon
- **icon_mp.png** - MP bar icon
- **icon_level.png** - Level icon
- **icon_coin.png** - Coin/currency icon
- **icon_gem.png** - Gem currency icon

## 🎨 UI Design Requirements

### Button Assets
- **Size:** 200x50 pixels (standard), 150x40 (small), 250x60 (large)
- **Format:** PNG dengan transparency
- **States:** Default, Hover, Pressed, Disabled
- **Style:** Modern, rounded corners, subtle shadows

### Panel Assets
- **Size:** 400x300 pixels (standard), 600x400 (large)
- **Format:** PNG dengan transparency
- **Style:** Semi-transparent background, border
- **Color:** Dark theme dengan accent colors

### Icon Assets
- **Size:** 32x32 pixels (standard), 24x24 (small), 48x48 (large)
- **Format:** PNG dengan transparency
- **Style:** Flat design, consistent stroke width
- **Color:** White/light colors untuk contrast

## 🎯 UI Components

### Main Menu
- **Logo** - Game title/logo
- **Background** - Main menu background
- **Navigation Buttons** - Play, Settings, Exit

### Character Creation
- **Character Preview** - Area untuk preview karakter
- **Customization Panels** - Gender, hair, outfit selection
- **Color Pickers** - UI untuk pilih warna

### Battle UI
- **HP/MP Bars** - Health dan mana bars
- **Action Buttons** - Attack, skill, defend buttons
- **Battle Log** - Area untuk menampilkan log pertarungan
- **Turn Indicator** - Indikator giliran

### Shop UI
- **Item Grid** - Grid untuk menampilkan items
- **Item Icons** - Icons untuk berbagai item
- **Currency Display** - Display untuk coins dan gems

## 🔧 Implementation

### Preload UI Assets
```typescript
// Di BootScene.ts
this.load.image('button_default', 'assets/ui/buttons/button_default.png')
this.load.image('panel_background', 'assets/ui/panels/panel_background.png')
this.load.image('icon_attack', 'assets/ui/icons/icon_attack.png')
```

### Create Interactive Buttons
```typescript
// Di scene yang menggunakan UI
const button = this.add.image(x, y, 'button_default')
  .setInteractive()
  .on('pointerdown', () => {
    // Button action
  })
  .on('pointerover', () => {
    button.setTexture('button_hover')
  })
  .on('pointerout', () => {
    button.setTexture('button_default')
  })
```

### Create Panels
```typescript
// Panel dengan background
const panel = this.add.image(x, y, 'panel_background')
  .setScale(scaleX, scaleY)

// Panel dengan text
this.add.text(x, y, 'Panel Content', {
  fontSize: '16px',
  color: '#ffffff'
}).setOrigin(0.5)
```

## 📱 Responsive Design

### Breakpoints
- **Desktop:** 1024x768 dan lebih besar
- **Tablet:** 768x1024
- **Mobile:** 375x667 dan lebih kecil

### Scaling
- **UI Scale:** 1.0 (desktop), 1.2 (tablet), 1.5 (mobile)
- **Font Size:** 16px (desktop), 18px (tablet), 20px (mobile)
- **Button Size:** 200x50 (desktop), 240x60 (tablet), 300x75 (mobile)

## 🎨 Color Scheme

### Primary Colors
- **Background:** #1a1a1a (Dark)
- **Primary:** #4CAF50 (Green)
- **Secondary:** #FF5722 (Orange)
- **Accent:** #2196F3 (Blue)

### UI Colors
- **Panel Background:** rgba(51, 51, 51, 0.9)
- **Button Default:** #4a4a4a
- **Button Hover:** #666666
- **Button Pressed:** #333333
- **Text Primary:** #ffffff
- **Text Secondary:** #cccccc

## 🔧 Asset Optimization

### File Size
- **PNG Compression:** Gunakan TinyPNG atau ImageOptim
- **Sprite Sheets:** Gabungkan multiple UI elements
- **Format:** PNG untuk transparency, JPG untuk backgrounds

### Performance
- **Texture Atlas:** Gabungkan semua UI dalam satu file
- **Lazy Loading:** Load assets saat diperlukan
- **Caching:** Cache frequently used assets

---

**Upload file UI Anda ke folder yang sesuai!** 🎨
