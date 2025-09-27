/**
 * CombatService - Service untuk mengatur server-authoritative combat system
 * Semua perhitungan damage dan efek dilakukan di server untuk mencegah cheating
 */

export interface Combatant {
  id: string
  name: string
  level: number
  stats: {
    str: number
    agi: number
    vit: number
    int: number
  }
  hp: number
  maxHp: number
  mp: number
  maxMp: number
  skills: string[]
  equipment?: any
  buffs?: any[]
  debuffs?: any[]
}

export interface CombatAction {
  type: 'attack' | 'skill' | 'defend' | 'item' | 'flee'
  skillId?: string
  targetId: string
  data?: any
}

export interface CombatResult {
  action: CombatAction
  damage?: number
  healing?: number
  effects?: any[]
  isCritical?: boolean
  isMiss?: boolean
  message: string
  nextTurn?: string
}

export interface CombatState {
  matchId: string
  combatants: Combatant[]
  currentTurn: string
  turnNumber: number
  actionQueue: CombatAction[]
  log: CombatResult[]
  status: 'active' | 'finished'
  winner?: string
}

export class CombatService {
  private combatStates: Map<string, CombatState> = new Map()
  private skillDatabase: Map<string, any> = new Map()

  constructor() {
    this.initializeSkills()
  }

  /**
   * Inisialisasi skill database
   */
  private initializeSkills() {
    // Basic Attack
    this.skillDatabase.set('basic_attack', {
      id: 'basic_attack',
      name: 'Basic Attack',
      cost: 0,
      cooldown: 0,
      baseDamage: 1.0,
      damageType: 'physical',
      element: 'neutral',
      targetType: 'single'
    })

    // Fireball
    this.skillDatabase.set('fireball', {
      id: 'fireball',
      name: 'Fireball',
      cost: 10,
      cooldown: 2,
      baseDamage: 1.5,
      damageType: 'magical',
      element: 'fire',
      targetType: 'single',
      effects: ['burn_chance']
    })

    // Heal
    this.skillDatabase.set('heal', {
      id: 'heal',
      name: 'Heal',
      cost: 15,
      cooldown: 3,
      baseDamage: -2.0, // Negative = healing
      damageType: 'magical',
      element: 'light',
      targetType: 'self'
    })

    // Lightning Bolt
    this.skillDatabase.set('lightning_bolt', {
      id: 'lightning_bolt',
      name: 'Lightning Bolt',
      cost: 12,
      cooldown: 2,
      baseDamage: 1.2,
      damageType: 'magical',
      element: 'lightning',
      targetType: 'all_enemies'
    })
  }

  /**
   * Memulai combat session
   */
  startCombat(matchId: string, combatants: Combatant[]): CombatState {
    const combatState: CombatState = {
      matchId,
      combatants: [...combatants],
      currentTurn: combatants[0].id, // Turn pertama berdasarkan urutan
      turnNumber: 1,
      actionQueue: [],
      log: [],
      status: 'active'
    }

    this.combatStates.set(matchId, combatState)
    
    // Log combat start
    this.logCombatEvent(matchId, {
      type: 'combat_start',
      message: `Combat started between ${combatants.map(c => c.name).join(' vs ')}`
    })

    return combatState
  }

  /**
   * Submit action dari player
   */
  submitAction(matchId: string, playerId: string, action: CombatAction): CombatResult | null {
    const combatState = this.combatStates.get(matchId)
    if (!combatState) return null

    // Validasi turn
    if (combatState.currentTurn !== playerId) {
      return {
        action,
        message: 'Not your turn!',
        nextTurn: combatState.currentTurn
      }
    }

    // Validasi action
    const validation = this.validateAction(combatState, playerId, action)
    if (!validation.valid) {
      return {
        action,
        message: validation.message || 'Invalid action',
        nextTurn: combatState.currentTurn
      }
    }

    // Proses action
    const result = this.processAction(combatState, action)
    
    // Update combat state
    this.updateCombatState(combatState, result)
    
    // Cek apakah combat sudah selesai
    this.checkCombatEnd(combatState)

    return result
  }

  /**
   * Validasi action
   */
  private validateAction(combatState: CombatState, playerId: string, action: CombatAction): { valid: boolean, message?: string } {
    const player = combatState.combatants.find(c => c.id === playerId)
    if (!player) return { valid: false, message: 'Player not found' }

    // Cek HP
    if (player.hp <= 0) return { valid: false, message: 'Player is defeated' }

    // Cek skill jika menggunakan skill
    if (action.type === 'skill' && action.skillId) {
      const skill = this.skillDatabase.get(action.skillId)
      if (!skill) return { valid: false, message: 'Unknown skill' }
      
      if (player.mp < skill.cost) return { valid: false, message: 'Not enough MP' }
      if (!player.skills.includes(action.skillId)) return { valid: false, message: 'Skill not learned' }
    }

    // Cek target
    if (action.targetId) {
      const target = combatState.combatants.find(c => c.id === action.targetId)
      if (!target) return { valid: false, message: 'Target not found' }
      if (target.hp <= 0) return { valid: false, message: 'Target is defeated' }
    }

    return { valid: true }
  }

  /**
   * Proses action dan hitung hasil
   */
  private processAction(combatState: CombatState, action: CombatAction): CombatResult {
    const actor = combatState.combatants.find(c => c.id === action.targetId)
    if (!actor) {
      return {
        action,
        message: 'Actor not found',
        nextTurn: combatState.currentTurn
      }
    }

    let result: CombatResult = {
      action,
      message: '',
      nextTurn: this.getNextTurn(combatState)
    }

    switch (action.type) {
      case 'attack':
        result = this.processAttack(combatState, actor, action)
        break
      case 'skill':
        result = this.processSkill(combatState, actor, action)
        break
      case 'defend':
        result = this.processDefend(combatState, actor, action)
        break
      case 'item':
        result = this.processItem(combatState, actor, action)
        break
      case 'flee':
        result = this.processFlee(combatState, actor, action)
        break
    }

    // Log hasil
    this.logCombatEvent(combatState.matchId, result)
    
    return result
  }

  /**
   * Proses attack action
   */
  private processAttack(combatState: CombatState, actor: Combatant, action: CombatAction): CombatResult {
    const target = combatState.combatants.find(c => c.id === action.targetId)
    if (!target) {
      return {
        action,
        message: 'Target not found',
        nextTurn: this.getNextTurn(combatState)
      }
    }

    // Hit chance calculation
    const hitChance = this.calculateHitChance(actor, target)
    if (Math.random() > hitChance) {
      return {
        action,
        isMiss: true,
        message: `${actor.name} missed!`,
        nextTurn: this.getNextTurn(combatState)
      }
    }

    // Damage calculation
    const damage = this.calculateDamage(actor, target, 'basic_attack')
    const isCritical = this.calculateCritical(actor)
    const finalDamage = isCritical ? Math.floor(damage * 1.5) : damage

    // Apply damage
    target.hp = Math.max(0, target.hp - finalDamage)

    return {
      action,
      damage: finalDamage,
      isCritical,
      message: `${actor.name} attacks ${target.name} for ${finalDamage} damage${isCritical ? ' (CRITICAL!)' : ''}!`,
      nextTurn: this.getNextTurn(combatState)
    }
  }

  /**
   * Proses skill action
   */
  private processSkill(combatState: CombatState, actor: Combatant, action: CombatAction): CombatResult {
    const skill = this.skillDatabase.get(action.skillId!)
    if (!skill) {
      return {
        action,
        message: 'Unknown skill',
        nextTurn: this.getNextTurn(combatState)
      }
    }

    // Consume MP
    actor.mp -= skill.cost

    // Process skill effect
    let result: CombatResult = {
      action,
      message: `${actor.name} uses ${skill.name}!`,
      nextTurn: this.getNextTurn(combatState)
    }

    if (skill.baseDamage < 0) {
      // Healing skill
      const healing = Math.floor(actor.maxHp * Math.abs(skill.baseDamage))
      actor.hp = Math.min(actor.maxHp, actor.hp + healing)
      result.healing = healing
      result.message += ` Restored ${healing} HP!`
    } else {
      // Damage skill
      const targets = this.getSkillTargets(combatState, skill, action.targetId)
      let totalDamage = 0

      targets.forEach(target => {
        const damage = this.calculateDamage(actor, target, action.skillId!)
        target.hp = Math.max(0, target.hp - damage)
        totalDamage += damage
      })

      result.damage = totalDamage
      result.message += ` Dealt ${totalDamage} damage!`
    }

    return result
  }

  /**
   * Proses defend action
   */
  private processDefend(combatState: CombatState, actor: Combatant, action: CombatAction): CombatResult {
    // Apply defense buff (implementasi sederhana)
    if (!actor.buffs) actor.buffs = []
    actor.buffs.push({ type: 'defense', value: 0.5, duration: 1 })

    return {
      action,
      message: `${actor.name} defends!`,
      nextTurn: this.getNextTurn(combatState)
    }
  }

  /**
   * Proses item action
   */
  private processItem(combatState: CombatState, actor: Combatant, action: CombatAction): CombatResult {
    // Implementasi item usage
    return {
      action,
      message: `${actor.name} uses an item!`,
      nextTurn: this.getNextTurn(combatState)
    }
  }

  /**
   * Proses flee action
   */
  private processFlee(combatState: CombatState, actor: Combatant, action: CombatAction): CombatResult {
    // Remove player dari combat
    combatState.combatants = combatState.combatants.filter(c => c.id !== actor.id)
    
    return {
      action,
      message: `${actor.name} fled from battle!`,
      nextTurn: this.getNextTurn(combatState)
    }
  }

  /**
   * Hitung damage
   */
  private calculateDamage(attacker: Combatant, target: Combatant, skillId: string): number {
    const skill = this.skillDatabase.get(skillId)
    if (!skill) return 0

    const relevantStat = skill.damageType === 'physical' ? attacker.stats.str : attacker.stats.int
    const baseDamage = relevantStat * skill.baseDamage
    
    // Apply random variance
    const variance = 0.1
    const finalDamage = baseDamage * (1 + (Math.random() - 0.5) * variance)
    
    return Math.max(1, Math.floor(finalDamage))
  }

  /**
   * Hitung hit chance
   */
  private calculateHitChance(attacker: Combatant, target: Combatant): number {
    const baseHitChance = 0.9
    const agilityDifference = attacker.stats.agi - target.stats.agi
    return Math.min(0.95, Math.max(0.1, baseHitChance + (agilityDifference * 0.01)))
  }

  /**
   * Hitung critical chance
   */
  private calculateCritical(attacker: Combatant): boolean {
    const critChance = Math.min(0.3, attacker.stats.agi * 0.01)
    return Math.random() < critChance
  }

  /**
   * Dapatkan target untuk skill
   */
  private getSkillTargets(combatState: CombatState, skill: any, targetId: string): Combatant[] {
    switch (skill.targetType) {
      case 'single':
        const target = combatState.combatants.find(c => c.id === targetId)
        return target ? [target] : []
      case 'all_enemies':
        // Return semua enemy (implementasi sederhana)
        return combatState.combatants.filter(c => c.id !== targetId)
      case 'self':
        const self = combatState.combatants.find(c => c.id === targetId)
        return self ? [self] : []
      default:
        return []
    }
  }

  /**
   * Dapatkan turn berikutnya
   */
  private getNextTurn(combatState: CombatState): string {
    const aliveCombatants = combatState.combatants.filter(c => c.hp > 0)
    if (aliveCombatants.length <= 1) return ''

    const currentIndex = aliveCombatants.findIndex(c => c.id === combatState.currentTurn)
    const nextIndex = (currentIndex + 1) % aliveCombatants.length
    
    return aliveCombatants[nextIndex].id
  }

  /**
   * Update combat state
   */
  private updateCombatState(combatState: CombatState, result: CombatResult) {
    combatState.currentTurn = result.nextTurn || ''
    combatState.turnNumber++
    combatState.log.push(result)
  }

  /**
   * Cek apakah combat sudah selesai
   */
  private checkCombatEnd(combatState: CombatState) {
    const aliveCombatants = combatState.combatants.filter(c => c.hp > 0)
    
    if (aliveCombatants.length <= 1) {
      combatState.status = 'finished'
      combatState.winner = aliveCombatants[0]?.id
      
      this.logCombatEvent(combatState.matchId, {
        type: 'combat_end',
        message: `Combat finished! Winner: ${aliveCombatants[0]?.name || 'Draw'}`
      })
    }
  }

  /**
   * Log combat event
   */
  private logCombatEvent(matchId: string, event: any) {
    console.log(`[Combat ${matchId}] ${event.message}`)
  }

  /**
   * Dapatkan combat state
   */
  getCombatState(matchId: string): CombatState | null {
    return this.combatStates.get(matchId) || null
  }

  /**
   * Cleanup combat state
   */
  cleanupCombat(matchId: string) {
    this.combatStates.delete(matchId)
  }
}

// Singleton instance
export const combatService = new CombatService()
