/**
 * Utility untuk responsive design dan device detection
 * Mendukung semua browser dan device
 */

export interface DeviceInfo {
  isMobile: boolean
  isTablet: boolean
  isDesktop: boolean
  isTouchDevice: boolean
  isLandscape: boolean
  isPortrait: boolean
  screenWidth: number
  screenHeight: number
  devicePixelRatio: number
  userAgent: string
  browser: string
}

export class ResponsiveUtils {
  private static instance: ResponsiveUtils
  private deviceInfo: DeviceInfo

  private constructor() {
    this.deviceInfo = this.detectDevice()
  }

  public static getInstance(): ResponsiveUtils {
    if (!ResponsiveUtils.instance) {
      ResponsiveUtils.instance = new ResponsiveUtils()
    }
    return ResponsiveUtils.instance
  }

  private detectDevice(): DeviceInfo {
    const userAgent = navigator.userAgent
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)
    const isTablet = /iPad|Android(?=.*\bMobile\b)/i.test(userAgent)
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0
    const isLandscape = window.innerWidth > window.innerHeight
    const isPortrait = !isLandscape

    // Browser detection
    let browser = 'unknown'
    if (userAgent.includes('Chrome')) browser = 'chrome'
    else if (userAgent.includes('Firefox')) browser = 'firefox'
    else if (userAgent.includes('Safari')) browser = 'safari'
    else if (userAgent.includes('Opera')) browser = 'opera'
    else if (userAgent.includes('Edge')) browser = 'edge'

    return {
      isMobile,
      isTablet,
      isDesktop: !isMobile && !isTablet,
      isTouchDevice,
      isLandscape,
      isPortrait,
      screenWidth: window.innerWidth,
      screenHeight: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio || 1,
      userAgent,
      browser
    }
  }

  public getDeviceInfo(): DeviceInfo {
    return { ...this.deviceInfo }
  }

  public updateDeviceInfo(): void {
    this.deviceInfo = this.detectDevice()
  }

  public getOptimalGameSize(): { width: number; height: number } {
    const { isMobile, isTablet, isLandscape, screenWidth, screenHeight } = this.deviceInfo

    if (isMobile) {
      if (isLandscape) {
        return {
          width: Math.min(screenWidth, 800),
          height: Math.min(screenHeight, 480)
        }
      } else {
        return {
          width: Math.min(screenWidth, 480),
          height: Math.min(screenHeight, 800)
        }
      }
    }

    if (isTablet) {
      return {
        width: Math.min(screenWidth, 1024),
        height: Math.min(screenHeight, 768)
      }
    }

    // Desktop
    return {
      width: Math.min(screenWidth, 1920),
      height: Math.min(screenHeight, 1080)
    }
  }

  public getScaleFactor(): number {
    const { isMobile, devicePixelRatio } = this.deviceInfo
    return isMobile ? Math.min(devicePixelRatio, 2) : devicePixelRatio
  }

  public isHighDPI(): boolean {
    return this.deviceInfo.devicePixelRatio > 1
  }

  public getOptimalFPS(): number {
    const { isMobile } = this.deviceInfo
    return isMobile ? 30 : 60
  }

  public shouldUseAntialiasing(): boolean {
    const { isMobile, isHighDPI } = this.deviceInfo
    return !isMobile && isHighDPI
  }

  public getTouchSensitivity(): number {
    const { isMobile } = this.deviceInfo
    return isMobile ? 0.5 : 1
  }
}

export default ResponsiveUtils
