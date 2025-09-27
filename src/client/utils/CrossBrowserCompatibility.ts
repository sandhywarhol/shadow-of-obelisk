/**
 * Cross-Browser Compatibility Utilities
 * Memastikan game berjalan optimal di semua browser
 */

export interface CompatibilityInfo {
  isSupported: boolean
  warnings: string[]
  recommendations: string[]
  fallbacks: string[]
}

export class CrossBrowserCompatibility {
  private static instance: CrossBrowserCompatibility
  private compatibilityInfo: CompatibilityInfo

  private constructor() {
    this.compatibilityInfo = this.checkCompatibility()
  }

  public static getInstance(): CrossBrowserCompatibility {
    if (!CrossBrowserCompatibility.instance) {
      CrossBrowserCompatibility.instance = new CrossBrowserCompatibility()
    }
    return CrossBrowserCompatibility.instance
  }

  private checkCompatibility(): CompatibilityInfo {
    const warnings: string[] = []
    const recommendations: string[] = []
    const fallbacks: string[] = []

    // Check WebGL support
    if (!this.supportsWebGL()) {
      warnings.push('WebGL tidak didukung. Game mungkin tidak berjalan optimal.')
      fallbacks.push('Canvas 2D fallback')
    }

    // Check WebGL2 support
    if (!this.supportsWebGL2()) {
      warnings.push('WebGL2 tidak didukung. Beberapa fitur advanced mungkin tidak tersedia.')
    }

    // Check Web Audio support
    if (!this.supportsWebAudio()) {
      warnings.push('Web Audio API tidak didukung. Audio mungkin tidak berfungsi.')
      fallbacks.push('HTML5 Audio fallback')
    }

    // Check Touch support
    if (!this.supportsTouch()) {
      recommendations.push('Device ini tidak mendukung touch. Gunakan mouse untuk kontrol.')
    }

    // Check Fullscreen support
    if (!this.supportsFullscreen()) {
      recommendations.push('Fullscreen tidak didukung. Game akan berjalan dalam window mode.')
    }

    // Check Gamepad support
    if (!this.supportsGamepad()) {
      recommendations.push('Gamepad tidak didukung. Gunakan keyboard atau touch untuk kontrol.')
    }

    // Check Performance API
    if (!this.supportsPerformanceAPI()) {
      warnings.push('Performance API tidak didukung. Monitoring performa mungkin terbatas.')
    }

    // Check Service Worker support
    if (!this.supportsServiceWorker()) {
      recommendations.push('Service Worker tidak didukung. Offline functionality mungkin terbatas.')
    }

    // Check IndexedDB support
    if (!this.supportsIndexedDB()) {
      warnings.push('IndexedDB tidak didukung. Data storage mungkin terbatas.')
      fallbacks.push('LocalStorage fallback')
    }

    // Check WebAssembly support
    if (!this.supportsWebAssembly()) {
      recommendations.push('WebAssembly tidak didukung. Beberapa optimasi mungkin tidak tersedia.')
    }

    return {
      isSupported: warnings.length === 0,
      warnings,
      recommendations,
      fallbacks
    }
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

  private supportsTouch(): boolean {
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0
  }

  private supportsFullscreen(): boolean {
    return !!(
      document.fullscreenEnabled ||
      (document as any).webkitFullscreenEnabled ||
      (document as any).mozFullScreenEnabled ||
      (document as any).msFullscreenEnabled
    )
  }

  private supportsGamepad(): boolean {
    return 'getGamepads' in navigator
  }

  private supportsPerformanceAPI(): boolean {
    return 'performance' in window && 'now' in performance
  }

  private supportsServiceWorker(): boolean {
    return 'serviceWorker' in navigator
  }

  private supportsIndexedDB(): boolean {
    return 'indexedDB' in window
  }

  private supportsWebAssembly(): boolean {
    return 'WebAssembly' in window
  }

  public getCompatibilityInfo(): CompatibilityInfo {
    return { ...this.compatibilityInfo }
  }

  public applyFallbacks(): void {
    const { fallbacks } = this.compatibilityInfo

    // Apply WebGL fallback
    if (fallbacks.includes('Canvas 2D fallback')) {
      this.applyCanvas2DFallback()
    }

    // Apply Audio fallback
    if (fallbacks.includes('HTML5 Audio fallback')) {
      this.applyHTML5AudioFallback()
    }

    // Apply Storage fallback
    if (fallbacks.includes('LocalStorage fallback')) {
      this.applyLocalStorageFallback()
    }
  }

  private applyCanvas2DFallback(): void {
    // Set Phaser to use Canvas renderer instead of WebGL
    const game = (window as any).game
    if (game && game.renderer) {
      game.renderer.type = Phaser.CANVAS
    }
  }

  private applyHTML5AudioFallback(): void {
    // Use HTML5 Audio instead of Web Audio API
    const game = (window as any).game
    if (game && game.sound) {
      game.sound.audioContext = null
    }
  }

  private applyLocalStorageFallback(): void {
    // Use LocalStorage instead of IndexedDB
    const game = (window as any).game
    if (game && game.registry) {
      game.registry.set('useLocalStorage', true)
    }
  }

  public optimizeForBrowser(): void {
    const userAgent = navigator.userAgent

    // Chrome optimizations
    if (userAgent.includes('Chrome')) {
      this.optimizeForChrome()
    }

    // Firefox optimizations
    if (userAgent.includes('Firefox')) {
      this.optimizeForFirefox()
    }

    // Safari optimizations
    if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
      this.optimizeForSafari()
    }

    // Edge optimizations
    if (userAgent.includes('Edge')) {
      this.optimizeForEdge()
    }

    // Opera optimizations
    if (userAgent.includes('Opera')) {
      this.optimizeForOpera()
    }
  }

  private optimizeForChrome(): void {
    // Enable hardware acceleration
    document.body.style.transform = 'translateZ(0)'
    
    // Optimize for Chrome's V8 engine
    if (window.requestIdleCallback) {
      window.requestIdleCallback(() => {
        // Perform background tasks
      })
    }
  }

  private optimizeForFirefox(): void {
    // Disable image smoothing for better performance
    const canvas = document.querySelector('canvas')
    if (canvas) {
      const ctx = canvas.getContext('2d')
      if (ctx) {
        ctx.imageSmoothingEnabled = false
      }
    }

    // Optimize for Firefox's Gecko engine
    if (window.requestAnimationFrame) {
      let lastTime = 0
      const animate = (time: number) => {
        if (time - lastTime >= 16) { // 60 FPS
          // Game update logic
          lastTime = time
        }
        requestAnimationFrame(animate)
      }
      requestAnimationFrame(animate)
    }
  }

  private optimizeForSafari(): void {
    // Reduce memory usage
    document.body.style.webkitTransform = 'translateZ(0)'
    
    // Optimize for Safari's WebKit engine
    if (window.webkitRequestAnimationFrame) {
      window.webkitRequestAnimationFrame(() => {
        // Game update logic
      })
    }
  }

  private optimizeForEdge(): void {
    // Optimize for Edge's EdgeHTML engine
    document.body.style.msTransform = 'translateZ(0)'
  }

  private optimizeForOpera(): void {
    // Optimize for Opera's Blink engine
    document.body.style.transform = 'translateZ(0)'
  }

  public showCompatibilityWarning(): void {
    const { warnings, recommendations } = this.compatibilityInfo

    if (warnings.length > 0 || recommendations.length > 0) {
      const warningDiv = document.createElement('div')
      warningDiv.className = 'compatibility-warning'
      warningDiv.innerHTML = `
        <div style="
          position: fixed;
          top: 10px;
          right: 10px;
          background: rgba(255, 165, 0, 0.9);
          color: white;
          padding: 15px;
          border-radius: 5px;
          max-width: 300px;
          z-index: 10000;
          font-size: 14px;
        ">
          <h4>Compatibility Notice</h4>
          ${warnings.length > 0 ? `<p><strong>Warnings:</strong> ${warnings.join(', ')}</p>` : ''}
          ${recommendations.length > 0 ? `<p><strong>Recommendations:</strong> ${recommendations.join(', ')}</p>` : ''}
          <button onclick="this.parentElement.parentElement.remove()" style="
            background: white;
            color: orange;
            border: none;
            padding: 5px 10px;
            border-radius: 3px;
            cursor: pointer;
            margin-top: 10px;
          ">Close</button>
        </div>
      `
      document.body.appendChild(warningDiv)
    }
  }

  public getOptimalSettings(): {
    renderer: 'webgl' | 'canvas'
    audio: 'webaudio' | 'html5'
    storage: 'indexeddb' | 'localstorage'
    fps: number
    quality: 'high' | 'medium' | 'low'
  } {
    const { isSupported, warnings } = this.compatibilityInfo

    if (isSupported) {
      return {
        renderer: 'webgl',
        audio: 'webaudio',
        storage: 'indexeddb',
        fps: 60,
        quality: 'high'
      }
    }

    if (warnings.includes('WebGL tidak didukung')) {
      return {
        renderer: 'canvas',
        audio: 'html5',
        storage: 'localstorage',
        fps: 30,
        quality: 'low'
      }
    }

    return {
      renderer: 'webgl',
      audio: 'webaudio',
      storage: 'indexeddb',
      fps: 30,
      quality: 'medium'
    }
  }
}

export default CrossBrowserCompatibility
