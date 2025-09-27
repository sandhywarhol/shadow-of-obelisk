/**
 * Touch Controls untuk mobile devices
 * Mendukung gesture dan touch input yang optimal
 */

import { ResponsiveUtils } from './ResponsiveUtils'

export interface TouchEvent {
  x: number
  y: number
  id: number
  type: 'start' | 'move' | 'end'
  pressure?: number
}

export interface GestureEvent {
  type: 'tap' | 'double-tap' | 'long-press' | 'swipe' | 'pinch' | 'rotate'
  x: number
  y: number
  direction?: 'up' | 'down' | 'left' | 'right'
  distance?: number
  angle?: number
  scale?: number
}

export class TouchControls {
  private static instance: TouchControls
  private responsiveUtils: ResponsiveUtils
  private touchEvents: Map<number, TouchEvent> = new Map()
  private gestureCallbacks: Map<string, (event: GestureEvent) => void> = new Map()
  private longPressTimer: number | null = null
  private lastTapTime: number = 0
  private lastTapPosition: { x: number; y: number } = { x: 0, y: 0 }

  private constructor() {
    this.responsiveUtils = ResponsiveUtils.getInstance()
    this.setupTouchEvents()
  }

  public static getInstance(): TouchControls {
    if (!TouchControls.instance) {
      TouchControls.instance = new TouchControls()
    }
    return TouchControls.instance
  }

  private setupTouchEvents(): void {
    const canvas = document.querySelector('canvas')
    if (!canvas) return

    // Touch start
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault()
      this.handleTouchStart(e)
    }, { passive: false })

    // Touch move
    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault()
      this.handleTouchMove(e)
    }, { passive: false })

    // Touch end
    canvas.addEventListener('touchend', (e) => {
      e.preventDefault()
      this.handleTouchEnd(e)
    }, { passive: false })

    // Mouse events untuk desktop
    canvas.addEventListener('mousedown', (e) => {
      this.handleMouseDown(e)
    })

    canvas.addEventListener('mousemove', (e) => {
      this.handleMouseMove(e)
    })

    canvas.addEventListener('mouseup', (e) => {
      this.handleMouseUp(e)
    })
  }

  private handleTouchStart(e: TouchEvent): void {
    const touches = Array.from(e.touches)
    touches.forEach(touch => {
      const touchEvent: TouchEvent = {
        x: touch.clientX,
        y: touch.clientY,
        id: touch.identifier,
        type: 'start',
        pressure: (touch as any).force || 1
      }
      this.touchEvents.set(touch.identifier, touchEvent)
    })

    // Long press detection
    if (touches.length === 1) {
      this.startLongPressTimer(touches[0].clientX, touches[0].clientY)
    }
  }

  private handleTouchMove(e: TouchEvent): void {
    const touches = Array.from(e.touches)
    touches.forEach(touch => {
      const touchEvent: TouchEvent = {
        x: touch.clientX,
        y: touch.clientY,
        id: touch.identifier,
        type: 'move',
        pressure: (touch as any).force || 1
      }
      this.touchEvents.set(touch.identifier, touchEvent)
    })

    // Cancel long press if moving
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer)
      this.longPressTimer = null
    }
  }

  private handleTouchEnd(e: TouchEvent): void {
    const touches = Array.from(e.changedTouches)
    touches.forEach(touch => {
      const touchEvent: TouchEvent = {
        x: touch.clientX,
        y: touch.clientY,
        id: touch.identifier,
        type: 'end'
      }
      this.touchEvents.set(touch.identifier, touchEvent)

      // Handle tap gestures
      if (touchEvent.type === 'end') {
        this.handleTap(touchEvent.x, touchEvent.y)
      }

      this.touchEvents.delete(touch.identifier)
    })

    // Cancel long press
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer)
      this.longPressTimer = null
    }
  }

  private handleMouseDown(e: MouseEvent): void {
    const touchEvent: TouchEvent = {
      x: e.clientX,
      y: e.clientY,
      id: 0,
      type: 'start'
    }
    this.touchEvents.set(0, touchEvent)
    this.startLongPressTimer(e.clientX, e.clientY)
  }

  private handleMouseMove(e: MouseEvent): void {
    if (this.touchEvents.has(0)) {
      const touchEvent: TouchEvent = {
        x: e.clientX,
        y: e.clientY,
        id: 0,
        type: 'move'
      }
      this.touchEvents.set(0, touchEvent)
    }
  }

  private handleMouseUp(e: MouseEvent): void {
    if (this.touchEvents.has(0)) {
      const touchEvent: TouchEvent = {
        x: e.clientX,
        y: e.clientY,
        id: 0,
        type: 'end'
      }
      this.handleTap(touchEvent.x, touchEvent.y)
      this.touchEvents.delete(0)
    }

    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer)
      this.longPressTimer = null
    }
  }

  private startLongPressTimer(x: number, y: number): void {
    this.longPressTimer = window.setTimeout(() => {
      this.triggerGesture({
        type: 'long-press',
        x,
        y
      })
    }, 500)
  }

  private handleTap(x: number, y: number): void {
    const currentTime = Date.now()
    const timeDiff = currentTime - this.lastTapTime
    const distance = Math.sqrt(
      Math.pow(x - this.lastTapPosition.x, 2) + 
      Math.pow(y - this.lastTapPosition.y, 2)
    )

    if (timeDiff < 300 && distance < 50) {
      // Double tap
      this.triggerGesture({
        type: 'double-tap',
        x,
        y
      })
    } else {
      // Single tap
      this.triggerGesture({
        type: 'tap',
        x,
        y
      })
    }

    this.lastTapTime = currentTime
    this.lastTapPosition = { x, y }
  }

  private triggerGesture(gesture: GestureEvent): void {
    const callback = this.gestureCallbacks.get(gesture.type)
    if (callback) {
      callback(gesture)
    }
  }

  public onGesture(gestureType: string, callback: (event: GestureEvent) => void): void {
    this.gestureCallbacks.set(gestureType, callback)
  }

  public removeGesture(gestureType: string): void {
    this.gestureCallbacks.delete(gestureType)
  }

  public getActiveTouches(): TouchEvent[] {
    return Array.from(this.touchEvents.values())
  }

  public isTouching(): boolean {
    return this.touchEvents.size > 0
  }

  public getTouchPosition(id: number = 0): { x: number; y: number } | null {
    const touch = this.touchEvents.get(id)
    return touch ? { x: touch.x, y: touch.y } : null
  }

  public destroy(): void {
    this.touchEvents.clear()
    this.gestureCallbacks.clear()
    if (this.longPressTimer) {
      clearTimeout(this.longPressTimer)
      this.longPressTimer = null
    }
  }
}

export default TouchControls
