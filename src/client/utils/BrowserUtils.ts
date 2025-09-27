/**
 * Browser Utilities untuk kompatibilitas cross-browser
 * Mendukung Chrome, Firefox, Safari, Opera, Edge, dan browser lainnya
 */

export interface BrowserInfo {
  name: string
  version: string
  isChrome: boolean
  isFirefox: boolean
  isSafari: boolean
  isOpera: boolean
  isEdge: boolean
  isIE: boolean
  supportsWebGL: boolean
  supportsWebGL2: boolean
  supportsWebAudio: boolean
  supportsTouch: boolean
  supportsPointerEvents: boolean
  supportsFullscreen: boolean
  supportsGamepad: boolean
}

export class BrowserUtils {
  private static instance: BrowserUtils
  private browserInfo: BrowserInfo

  private constructor() {
    this.browserInfo = this.detectBrowser()
  }

  public static getInstance(): BrowserUtils {
    if (!BrowserUtils.instance) {
      BrowserUtils.instance = new BrowserUtils()
    }
    return BrowserUtils.instance
  }

  private detectBrowser(): BrowserInfo {
    const userAgent = navigator.userAgent
    const isChrome = /Chrome/.test(userAgent) && /Google Inc/.test(navigator.vendor)
    const isFirefox = /Firefox/.test(userAgent)
    const isSafari = /Safari/.test(userAgent) && /Apple Computer/.test(navigator.vendor)
    const isOpera = /Opera/.test(userAgent) || /OPR/.test(userAgent)
    const isEdge = /Edge/.test(userAgent)
    const isIE = /MSIE/.test(userAgent) || /Trident/.test(userAgent)

    // Get browser version
    let version = 'unknown'
    if (isChrome) {
      const match = userAgent.match(/Chrome\/(\d+)/)
      version = match ? match[1] : 'unknown'
    } else if (isFirefox) {
      const match = userAgent.match(/Firefox\/(\d+)/)
      version = match ? match[1] : 'unknown'
    } else if (isSafari) {
      const match = userAgent.match(/Version\/(\d+)/)
      version = match ? match[1] : 'unknown'
    } else if (isOpera) {
      const match = userAgent.match(/(?:Opera|OPR)\/(\d+)/)
      version = match ? match[1] : 'unknown'
    } else if (isEdge) {
      const match = userAgent.match(/Edge\/(\d+)/)
      version = match ? match[1] : 'unknown'
    }

    return {
      name: this.getBrowserName(isChrome, isFirefox, isSafari, isOpera, isEdge, isIE),
      version,
      isChrome,
      isFirefox,
      isSafari,
      isOpera,
      isEdge,
      isIE,
      supportsWebGL: this.supportsWebGL(),
      supportsWebGL2: this.supportsWebGL2(),
      supportsWebAudio: this.supportsWebAudio(),
      supportsTouch: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
      supportsPointerEvents: 'onpointerdown' in window,
      supportsFullscreen: this.supportsFullscreen(),
      supportsGamepad: 'getGamepads' in navigator
    }
  }

  private getBrowserName(
    isChrome: boolean, 
    isFirefox: boolean, 
    isSafari: boolean, 
    isOpera: boolean, 
    isEdge: boolean, 
    isIE: boolean
  ): string {
    if (isChrome) return 'Chrome'
    if (isFirefox) return 'Firefox'
    if (isSafari) return 'Safari'
    if (isOpera) return 'Opera'
    if (isEdge) return 'Edge'
    if (isIE) return 'Internet Explorer'
    return 'Unknown'
  }

  private supportsWebGL(): boolean {
    try {
      const canvas = document.createElement('canvas')
      return !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    } catch (e) {
      return false
    }
  }

  private supportsWebGL2(): boolean {
    try {
      const canvas = document.createElement('canvas')
      return !!canvas.getContext('webgl2')
    } catch (e) {
      return false
    }
  }

  private supportsWebAudio(): boolean {
    return !!(window.AudioContext || (window as any).webkitAudioContext)
  }

  private supportsFullscreen(): boolean {
    return !!(
      document.fullscreenEnabled ||
      (document as any).webkitFullscreenEnabled ||
      (document as any).mozFullScreenEnabled ||
      (document as any).msFullscreenEnabled
    )
  }

  public getBrowserInfo(): BrowserInfo {
    return { ...this.browserInfo }
  }

  public isSupportedBrowser(): boolean {
    const { isIE, supportsWebGL } = this.browserInfo
    return !isIE && supportsWebGL
  }

  public getOptimalSettings(): {
    antialias: boolean
    powerPreference: 'high-performance' | 'low-power'
    fps: number
    quality: 'high' | 'medium' | 'low'
  } {
    const { isChrome, isFirefox, isSafari, isOpera, isEdge, supportsWebGL2 } = this.browserInfo

    // Chrome dan Firefox biasanya performa terbaik
    if (isChrome || isFirefox) {
      return {
        antialias: true,
        powerPreference: 'high-performance',
        fps: 60,
        quality: 'high'
      }
    }

    // Safari dan Opera - medium settings
    if (isSafari || isOpera) {
      return {
        antialias: supportsWebGL2,
        powerPreference: 'high-performance',
        fps: 60,
        quality: 'medium'
      }
    }

    // Edge dan browser lainnya - conservative settings
    return {
      antialias: false,
      powerPreference: 'low-power',
      fps: 30,
      quality: 'low'
    }
  }

  public getWebGLContext(): WebGLRenderingContext | WebGL2RenderingContext | null {
    const canvas = document.querySelector('canvas')
    if (!canvas) return null

    const { supportsWebGL2 } = this.browserInfo
    if (supportsWebGL2) {
      return canvas.getContext('webgl2') as WebGL2RenderingContext
    } else {
      return canvas.getContext('webgl') as WebGLRenderingContext
    }
  }

  public requestFullscreen(element: HTMLElement): Promise<void> {
    return new Promise((resolve, reject) => {
      const requestFullscreen = 
        element.requestFullscreen ||
        (element as any).webkitRequestFullscreen ||
        (element as any).mozRequestFullScreen ||
        (element as any).msRequestFullscreen

      if (requestFullscreen) {
        // Chrome-specific fullscreen options
        if (this.browserInfo.isChrome) {
          (element as any).webkitRequestFullscreen({ navigationUI: 'hide' })
        } else {
          requestFullscreen.call(element)
        }
        resolve()
      } else {
        reject(new Error('Fullscreen not supported'))
      }
    })
  }

  public exitFullscreen(): Promise<void> {
    return new Promise((resolve, reject) => {
      const exitFullscreen = 
        document.exitFullscreen ||
        (document as any).webkitExitFullscreen ||
        (document as any).mozCancelFullScreen ||
        (document as any).msExitFullscreen

      if (exitFullscreen) {
        exitFullscreen.call(document)
        resolve()
      } else {
        reject(new Error('Exit fullscreen not supported'))
      }
    })
  }

  public isFullscreen(): boolean {
    return !!(
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement
    )
  }

  public addFullscreenChangeListener(callback: () => void): void {
    const events = [
      'fullscreenchange',
      'webkitfullscreenchange',
      'mozfullscreenchange',
      'MSFullscreenChange'
    ]

    events.forEach(event => {
      document.addEventListener(event, callback)
    })
  }

  public removeFullscreenChangeListener(callback: () => void): void {
    const events = [
      'fullscreenchange',
      'webkitfullscreenchange',
      'mozfullscreenchange',
      'MSFullscreenChange'
    ]

    events.forEach(event => {
      document.removeEventListener(event, callback)
    })
  }

  public getPerformanceInfo(): {
    memory: number | null
    timing: PerformanceNavigationTiming | null
    fps: number | null
  } {
    const memory = (performance as any).memory
    const timing = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
    const fps = (performance as any).fps

    return {
      memory: memory ? memory.usedJSHeapSize : null,
      timing,
      fps
    }
  }

  public optimizeForBrowser(): void {
    const { isChrome, isFirefox, isSafari } = this.browserInfo

    // Chrome optimizations
    if (isChrome) {
      // Enable hardware acceleration
      document.body.style.transform = 'translateZ(0)'
    }

    // Firefox optimizations
    if (isFirefox) {
      // Disable image smoothing for better performance
      const canvas = document.querySelector('canvas')
      if (canvas) {
        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.imageSmoothingEnabled = false
        }
      }
    }

    // Safari optimizations
    if (isSafari) {
      // Reduce memory usage
      document.body.style.webkitTransform = 'translateZ(0)'
    }
  }
}

export default BrowserUtils
