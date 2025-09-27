/**
 * CombatResolver - Menghitung damage dan efek elemental dalam pertarungan
 * Mengatur sistem elemental advantage dan damage calculation
 */

export interface Element {
  name: string
  strongAgainst: string[]
  weakAgainst: string[]
  color: string
}

export interface Skill {
  id: string
  name: string
  element: string
  cost: number
  cooldown: number
  targetType: 'single' | 'all' | 'self'
  baseDamage: number
  damageType: 'physical' | 'magical'
  effectFunc?: (attacker: any, target: any) => any
}

export interface CombatResult {
  damage: number
  isCritical: boolean
  isMiss: boolean
  elementEffect: 'normal' | 'effective' | 'not_very_effective'
  message: string
}

export class CombatResolver {
  private elements: Map<string, Element>
  private skills: Map<string, Skill>

  constructor() {
    this.elements = new Map()
    this.skills = new Map()
    this.initializeElements()
    this.initializeSkills()
  }

  /**
   * Inisialisasi sistem elemental
   */
  private initializeElements() {
    this.elements.set('fire', {
      name: 'Fire',
      strongAgainst: ['wind', 'nature'],
      weakAgainst: ['water', 'ice'],
      color: '#FF4500'
    })

    this.elements.set('water', {
      name: 'Water',
      strongAgainst: ['fire', 'earth'],
      weakAgainst: ['wind', 'nature'],
      color: '#1E90FF'
    })

    this.elements.set('wind', {
      name: 'Wind',
      strongAgainst: ['earth', 'water'],
      weakAgainst: ['fire', 'ice'],
      color: '#32CD32'
    })

    this.elements.set('earth', {
      name: 'Earth',
      strongAgainst: ['fire', 'ice'],
      weakAgainst: ['wind', 'water'],
      color: '#8B4513'
    })

    this.elements.set('ice', {
      name: 'Ice',
      strongAgainst: ['wind', 'nature'],
      weakAgainst: ['fire', 'earth'],
      color: '#87CEEB'
    })

    this.elements.set('nature', {
      name: 'Nature',
      strongAgainst: ['water', 'earth'],
      weakAgainst: ['fire', 'ice'],
      color: '#228B22'
    })
  }

  /**
   * Inisialisasi skill yang tersedia
   */
  private initializeSkills() {
    // Basic Attack
    this.skills.set('basic_attack', {
      id: 'basic_attack',
      name: 'Basic Attack',
      element: 'neutral',
      cost: 0,
      cooldown: 0,
      targetType: 'single',
      baseDamage: 1.0,
      damageType: 'physical'
    })

    // Fireball - Contoh skill dengan elemental advantage
    this.skills.set('fireball', {
      id: 'fireball',
      name: 'Fireball',
      element: 'fire',
      cost: 10,
      cooldown: 2,
      targetType: 'single',
      baseDamage: 1.5,
      damageType: 'magical',
      effectFunc: (_attacker, _target) => {
        // Fireball memiliki efek burning chance
        const burnChance = 0.3
        if (Math.random() < burnChance) {
          return { effect: 'burn', duration: 3 }
        }
        return null
      }
    })

    // Shadow Strike
    this.skills.set('shadow_strike', {
      id: 'shadow_strike',
      name: 'Shadow Strike',
      element: 'dark',
      cost: 8,
      cooldown: 1,
      targetType: 'single',
      baseDamage: 1.2,
      damageType: 'physical'
    })

    // Dark Blast - Skill kuat untuk enemy
    this.skills.set('dark_blast', {
      id: 'dark_blast',
      name: 'Dark Blast',
      element: 'dark',
      cost: 15,
      cooldown: 3,
      targetType: 'single',
      baseDamage: 2.0,
      damageType: 'magical',
      effectFunc: (_attacker, _target) => {
        // Dark Blast memiliki efek poison chance
        const poisonChance = 0.4
        if (Math.random() < poisonChance) {
          return { effect: 'poison', duration: 3 }
        }
        return null
      }
    })

    // Heal
    this.skills.set('heal', {
      id: 'heal',
      name: 'Heal',
      element: 'light',
      cost: 15,
      cooldown: 3,
      targetType: 'self',
      baseDamage: -2.0, // Negative damage = healing
      damageType: 'magical'
    })
  }

  /**
   * Menghitung damage berdasarkan skill dan elemental advantage
   */
  calculateDamage(attacker: any, target: any, skillId: string): CombatResult {
    const skill = this.skills.get(skillId)
    if (!skill) {
      return {
        damage: 0,
        isCritical: false,
        isMiss: false,
        elementEffect: 'normal',
        message: 'Unknown skill'
      }
    }

    // Hit chance calculation
    const hitChance = this.calculateHitChance(attacker, target)
    if (Math.random() > hitChance) {
      return {
        damage: 0,
        isCritical: false,
        isMiss: true,
        elementEffect: 'normal',
        message: `${attacker.name} missed!`
      }
    }

    // Base damage calculation
    let damage = this.calculateBaseDamage(attacker, skill)
    
    // Critical hit chance
    const critChance = this.calculateCriticalChance(attacker)
    const isCritical = Math.random() < critChance
    if (isCritical) {
      damage *= 2
    }

    // Elemental advantage calculation
    const elementEffect = this.calculateElementalEffect(skill.element, target)
    damage = this.applyElementalMultiplier(damage, elementEffect)

    // Final damage calculation
    const finalDamage = Math.max(1, Math.floor(damage))

    return {
      damage: finalDamage,
      isCritical,
      isMiss: false,
      elementEffect,
      message: this.generateDamageMessage(attacker, target, skill, finalDamage, isCritical, elementEffect)
    }
  }

  /**
   * Menghitung base damage berdasarkan stat attacker dan skill
   */
  private calculateBaseDamage(attacker: any, skill: Skill): number {
    const relevantStat = skill.damageType === 'physical' ? attacker.stats.str : attacker.stats.int
    return relevantStat * skill.baseDamage
  }

  /**
   * Menghitung hit chance berdasarkan agility
   */
  private calculateHitChance(attacker: any, target: any): number {
    const baseHitChance = 0.9
    const agilityDifference = attacker.stats.agi - target.stats.agi
    return Math.min(0.95, Math.max(0.1, baseHitChance + (agilityDifference * 0.01)))
  }

  /**
   * Menghitung critical hit chance
   */
  private calculateCriticalChance(attacker: any): number {
    return Math.min(0.5, attacker.stats.agi * 0.01)
  }

  /**
   * Menghitung efek elemental
   */
  private calculateElementalEffect(attackElement: string, _target: any): 'normal' | 'effective' | 'not_very_effective' {
    if (attackElement === 'neutral') return 'normal'

    const element = this.elements.get(attackElement)
    if (!element) return 'normal'

    // Check if target has elemental resistance/weakness
    // For now, return normal (in real implementation, target would have element type)
    return 'normal'
  }

  /**
   * Menerapkan multiplier berdasarkan efek elemental
   */
  private applyElementalMultiplier(damage: number, effect: 'normal' | 'effective' | 'not_very_effective'): number {
    switch (effect) {
      case 'effective':
        return damage * 1.5
      case 'not_very_effective':
        return damage * 0.5
      default:
        return damage
    }
  }

  /**
   * Generate pesan damage
   */
  private generateDamageMessage(attacker: any, _target: any, skill: Skill, damage: number, isCritical: boolean, elementEffect: string): string {
    let message = `${attacker.name} uses ${skill.name}`
    
    if (isCritical) {
      message += ' (CRITICAL HIT!)'
    }
    
    if (elementEffect === 'effective') {
      message += ' (Super Effective!)'
    } else if (elementEffect === 'not_very_effective') {
      message += ' (Not Very Effective)'
    }
    
    message += ` for ${damage} damage!`
    
    return message
  }

  /**
   * Mendapatkan skill berdasarkan ID
   */
  getSkill(skillId: string): Skill | undefined {
    return this.skills.get(skillId)
  }

  /**
   * Mendapatkan semua skill yang tersedia
   */
  getAllSkills(): Skill[] {
    return Array.from(this.skills.values())
  }

  /**
   * Mengecek apakah skill bisa digunakan
   */
  canUseSkill(attacker: any, skillId: string): boolean {
    const skill = this.skills.get(skillId)
    if (!skill) return false
    
    return attacker.mp >= skill.cost
  }

  /**
   * Menggunakan skill (mengurangi MP)
   */
  useSkill(attacker: any, skillId: string): boolean {
    const skill = this.skills.get(skillId)
    if (!skill || !this.canUseSkill(attacker, skillId)) return false
    
    attacker.mp -= skill.cost
    return true
  }
}
