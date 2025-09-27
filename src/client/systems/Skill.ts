/**
 * Skill - Interface dan class untuk sistem skill dalam game
 * Mengatur skill dengan cooldown, cost, dan efek khusus
 */

export interface SkillEffect {
  type: 'damage' | 'heal' | 'buff' | 'debuff' | 'status'
  value: number
  duration?: number
  element?: string
}

export interface SkillData {
  id: string
  name: string
  description: string
  element: string
  cost: number
  cooldown: number
  targetType: 'single' | 'all' | 'self' | 'enemy_all'
  range: number
  effects: SkillEffect[]
  animation?: string
  sound?: string
}

export interface SkillInstance {
  skillData: SkillData
  currentCooldown: number
  isOnCooldown: boolean
}

/**
 * SkillManager - Mengatur skill instances dan cooldown
 */
export class SkillManager {
  private skillInstances: Map<string, SkillInstance> = new Map()
  private availableSkills: Map<string, SkillData> = new Map()

  constructor() {
    this.initializeSkills()
  }

  /**
   * Inisialisasi skill yang tersedia dalam game
   */
  private initializeSkills() {
    // Basic Attack
    this.availableSkills.set('basic_attack', {
      id: 'basic_attack',
      name: 'Basic Attack',
      description: 'Basic physical attack',
      element: 'neutral',
      cost: 0,
      cooldown: 0,
      targetType: 'single',
      range: 1,
      effects: [{
        type: 'damage',
        value: 1.0,
        element: 'neutral'
      }]
    })

    // Fireball - Skill dengan elemental damage
    this.availableSkills.set('fireball', {
      id: 'fireball',
      name: 'Fireball',
      description: 'Launch a fireball that deals fire damage. Effective against wind enemies.',
      element: 'fire',
      cost: 10,
      cooldown: 2,
      targetType: 'single',
      range: 3,
      effects: [{
        type: 'damage',
        value: 1.5,
        element: 'fire'
      }],
      animation: 'fireball_cast',
      sound: 'fireball_sound'
    })

    // Shadow Strike
    this.availableSkills.set('shadow_strike', {
      id: 'shadow_strike',
      name: 'Shadow Strike',
      description: 'Strike from the shadows with increased critical chance',
      element: 'dark',
      cost: 8,
      cooldown: 1,
      targetType: 'single',
      range: 1,
      effects: [{
        type: 'damage',
        value: 1.2,
        element: 'dark'
      }]
    })

    // Heal
    this.availableSkills.set('heal', {
      id: 'heal',
      name: 'Heal',
      description: 'Restore HP to yourself',
      element: 'light',
      cost: 15,
      cooldown: 3,
      targetType: 'self',
      range: 0,
      effects: [{
        type: 'heal',
        value: 2.0
      }]
    })

    // Lightning Bolt
    this.availableSkills.set('lightning_bolt', {
      id: 'lightning_bolt',
      name: 'Lightning Bolt',
      description: 'Strike with lightning that can hit multiple enemies',
      element: 'lightning',
      cost: 12,
      cooldown: 2,
      targetType: 'enemy_all',
      range: 2,
      effects: [{
        type: 'damage',
        value: 1.0,
        element: 'lightning'
      }]
    })

    // Shield
    this.availableSkills.set('shield', {
      id: 'shield',
      name: 'Shield',
      description: 'Create a protective barrier that reduces incoming damage',
      element: 'light',
      cost: 8,
      cooldown: 4,
      targetType: 'self',
      range: 0,
      effects: [{
        type: 'buff',
        value: 0.5,
        duration: 3
      }]
    })
  }

  /**
   * Membuat skill instance untuk combatant
   */
  createSkillInstance(skillId: string): SkillInstance | null {
    const skillData = this.availableSkills.get(skillId)
    if (!skillData) return null

    const skillInstance: SkillInstance = {
      skillData,
      currentCooldown: 0,
      isOnCooldown: false
    }

    this.skillInstances.set(skillId, skillInstance)
    return skillInstance
  }

  /**
   * Mengecek apakah skill bisa digunakan
   */
  canUseSkill(skillId: string, mp: number): boolean {
    const skillInstance = this.skillInstances.get(skillId)
    if (!skillInstance) return false

    return !skillInstance.isOnCooldown && mp >= skillInstance.skillData.cost
  }

  /**
   * Menggunakan skill
   */
  useSkill(skillId: string): boolean {
    const skillInstance = this.skillInstances.get(skillId)
    if (!skillInstance || !this.canUseSkill(skillId, 0)) return false

    // Set cooldown
    skillInstance.currentCooldown = skillInstance.skillData.cooldown
    skillInstance.isOnCooldown = true

    return true
  }

  /**
   * Update cooldown untuk semua skill
   */
  updateCooldowns() {
    this.skillInstances.forEach((skillInstance, skillId) => {
      if (skillInstance.isOnCooldown) {
        skillInstance.currentCooldown--
        if (skillInstance.currentCooldown <= 0) {
          skillInstance.isOnCooldown = false
          skillInstance.currentCooldown = 0
        }
      }
    })
  }

  /**
   * Mendapatkan skill data berdasarkan ID
   */
  getSkillData(skillId: string): SkillData | undefined {
    return this.availableSkills.get(skillId)
  }

  /**
   * Mendapatkan semua skill yang tersedia
   */
  getAllSkills(): SkillData[] {
    return Array.from(this.availableSkills.values())
  }

  /**
   * Mendapatkan skill yang bisa digunakan
   */
  getAvailableSkills(mp: number): SkillData[] {
    return this.getAllSkills().filter(skill => 
      this.canUseSkill(skill.id, mp)
    )
  }

  /**
   * Reset semua cooldown
   */
  resetAllCooldowns() {
    this.skillInstances.forEach(skillInstance => {
      skillInstance.currentCooldown = 0
      skillInstance.isOnCooldown = false
    })
  }

  /**
   * Mendapatkan skill berdasarkan element
   */
  getSkillsByElement(element: string): SkillData[] {
    return this.getAllSkills().filter(skill => skill.element === element)
  }

  /**
   * Mendapatkan skill berdasarkan target type
   */
  getSkillsByTargetType(targetType: string): SkillData[] {
    return this.getAllSkills().filter(skill => skill.skillData.targetType === targetType)
  }
}

/**
 * SkillEffect - Class untuk mengaplikasikan efek skill
 */
export class SkillEffectApplier {
  /**
   * Menerapkan efek skill ke target
   */
  static applyEffect(effect: SkillEffect, attacker: any, target: any): any {
    switch (effect.type) {
      case 'damage':
        return this.applyDamage(effect, attacker, target)
      case 'heal':
        return this.applyHeal(effect, target)
      case 'buff':
        return this.applyBuff(effect, target)
      case 'debuff':
        return this.applyDebuff(effect, target)
      case 'status':
        return this.applyStatus(effect, target)
      default:
        return null
    }
  }

  private static applyDamage(effect: SkillEffect, attacker: any, target: any): any {
    const baseDamage = attacker.stats.str * effect.value
    const finalDamage = Math.max(1, Math.floor(baseDamage))
    
    target.hp = Math.max(0, target.hp - finalDamage)
    
    return {
      type: 'damage',
      damage: finalDamage,
      targetId: target.id
    }
  }

  private static applyHeal(effect: SkillEffect, target: any): any {
    const healAmount = target.maxHp * effect.value
    const finalHeal = Math.floor(healAmount)
    
    target.hp = Math.min(target.maxHp, target.hp + finalHeal)
    
    return {
      type: 'heal',
      heal: finalHeal,
      targetId: target.id
    }
  }

  private static applyBuff(effect: SkillEffect, target: any): any {
    // Implementasi buff system
    return {
      type: 'buff',
      effect: effect,
      targetId: target.id
    }
  }

  private static applyDebuff(effect: SkillEffect, target: any): any {
    // Implementasi debuff system
    return {
      type: 'debuff',
      effect: effect,
      targetId: target.id
    }
  }

  private static applyStatus(effect: SkillEffect, target: any): any {
    // Implementasi status effect system
    return {
      type: 'status',
      effect: effect,
      targetId: target.id
    }
  }
}
