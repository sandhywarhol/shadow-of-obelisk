import Phaser from 'phaser'
import BootScene from './scenes/BootScene'
import LoginScene from './scenes/LoginScene'
import LobbyScene from './scenes/LobbyScene'
import CharacterCreateScene from './scenes/CharacterCreateScene'
import BattleScene from './scenes/BattleScene'
import ResponsiveUtils from './utils/ResponsiveUtils'
import TouchControls from './utils/TouchControls'
import BrowserUtils from './utils/BrowserUtils'
import CrossBrowserCompatibility from './utils/CrossBrowserCompatibility'

/**
 * Konfigurasi utama game Shadow of Obelisk
 * Menggunakan Phaser 3 dengan TypeScript untuk turn-based RPG
 * Responsive untuk semua device dan browser
 */

// Inisialisasi utilities
const responsiveUtils = ResponsiveUtils.getInstance()
const touchControls = TouchControls.getInstance()
const browserUtils = BrowserUtils.getInstance()
const crossBrowserCompat = CrossBrowserCompatibility.getInstance()

// Update device info saat resize
const updateDeviceInfo = () => {
  responsiveUtils.updateDeviceInfo()
}

// Dapatkan konfigurasi optimal
const deviceInfo = responsiveUtils.getDeviceInfo()
const optimalSize = responsiveUtils.getOptimalGameSize()
const browserSettings = browserUtils.getOptimalSettings()
const compatibilitySettings = crossBrowserCompat.getOptimalSettings()

// Apply fallbacks jika diperlukan
crossBrowserCompat.applyFallbacks()

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: optimalSize.width,
  height: optimalSize.height,
  parent: 'game-container',
  backgroundColor: 'transparent',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: window.innerWidth,
    height: window.innerHeight,
    min: {
      width: 320,
      height: 240
    },
    max: {
      width: 1920,
      height: 1080
    },
    zoom: 1,
    fullscreenTarget: 'game-container',
    parent: 'game-container'
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false
    }
  },
  scene: [
    BootScene,
    LoginScene,
    LobbyScene,
    CharacterCreateScene,
    BattleScene
  ],
  render: {
    antialias: browserSettings.antialias,
    pixelArt: false,
    powerPreference: browserSettings.powerPreference
  },
  audio: {
    disableWebAudio: compatibilitySettings.audio === 'html5'
  },
  input: {
    activePointers: deviceInfo.isTouchDevice ? 10 : 1,
    smoothFactor: responsiveUtils.getTouchSensitivity()
  },
  fps: {
    target: browserSettings.fps,
    forceSetTimeOut: deviceInfo.isMobile
  }
}

// Inisialisasi game
const game = new Phaser.Game(config)

// Force resize game to fill entire screen on load
window.addEventListener('load', () => {
  setTimeout(() => {
    if (game && game.scale) {
      game.scale.resize(window.innerWidth, window.innerHeight)
      game.scale.refresh()
    }
  }, 100)
})

// Event listeners untuk responsive behavior
window.addEventListener('resize', () => {
  updateDeviceInfo()
  if (game && game.scale) {
    game.scale.refresh()
  }
})

window.addEventListener('orientationchange', () => {
  setTimeout(() => {
    updateDeviceInfo()
    if (game && game.scale) {
      game.scale.refresh()
    }
  }, 100)
})

// Setup touch controls
if (deviceInfo.isTouchDevice) {
  touchControls.onGesture('tap', (event) => {
    console.log('Tap detected:', event.x, event.y)
  })
  
  touchControls.onGesture('double-tap', (event) => {
    console.log('Double tap detected:', event.x, event.y)
  })
  
  touchControls.onGesture('long-press', (event) => {
    console.log('Long press detected:', event.x, event.y)
  })
}

// Browser optimizations
browserUtils.optimizeForBrowser()
crossBrowserCompat.optimizeForBrowser()

// Show compatibility warnings if needed
crossBrowserCompat.showCompatibilityWarning()

// Fullscreen support
browserUtils.addFullscreenChangeListener(() => {
  if (game && game.scale) {
    // Delay untuk memastikan fullscreen transition selesai
    setTimeout(() => {
      game.scale.refresh()
      
      // Force resize untuk fullscreen
      if (browserUtils.isFullscreen()) {
        game.scale.resize(window.innerWidth, window.innerHeight)
      } else {
        game.scale.resize(optimalSize.width, optimalSize.height)
      }
    }, 100)
  }
})

// Handle window resize untuk fullscreen
window.addEventListener('resize', () => {
  updateDeviceInfo()
  if (game && game.scale) {
    // Delay untuk memastikan resize selesai
    setTimeout(() => {
      game.scale.refresh()
      
      // Always resize to full screen dimensions
      const screenWidth = window.innerWidth
      const screenHeight = window.innerHeight
      
      // Resize game to fill entire screen
      game.scale.resize(screenWidth, screenHeight)
      
      // Update game world bounds to match screen
      if (game.scene && game.scene.scenes) {
        game.scene.scenes.forEach(scene => {
          if (scene.cameras && scene.cameras.main) {
            scene.cameras.main.setBounds(0, 0, screenWidth, screenHeight)
            scene.cameras.main.setSize(screenWidth, screenHeight)
          }
        })
      }
    }, 100)
  }
})

// Fullscreen utility functions
const enterFullscreen = async () => {
  try {
    const gameContainer = document.getElementById('game-container')
    if (gameContainer) {
      await browserUtils.requestFullscreen(gameContainer)
    }
  } catch (error) {
    console.warn('Fullscreen not supported:', error)
  }
}

const exitFullscreen = async () => {
  try {
    await browserUtils.exitFullscreen()
  } catch (error) {
    console.warn('Exit fullscreen failed:', error)
  }
}

// Keyboard shortcuts untuk fullscreen
document.addEventListener('keydown', (e) => {
  if (e.key === 'F11') {
    e.preventDefault()
    if (browserUtils.isFullscreen()) {
      exitFullscreen()
    } else {
      enterFullscreen()
    }
  }
  
  if (e.key === 'Escape' && browserUtils.isFullscreen()) {
    exitFullscreen()
  }
})

// Export untuk akses global jika diperlukan
;(window as any).game = game
;(window as any).responsiveUtils = responsiveUtils
;(window as any).touchControls = touchControls
;(window as any).browserUtils = browserUtils
;(window as any).crossBrowserCompat = crossBrowserCompat
;(window as any).deviceInfo = deviceInfo
;(window as any).enterFullscreen = enterFullscreen
;(window as any).exitFullscreen = exitFullscreen

export default game
