/**
 * TurnManager - Mengatur sistem giliran dalam pertarungan
 * Berdasarkan atribut speed untuk menentukan urutan giliran
 */
export interface Combatant {
  id: number
  name: string
  stats: { str: number, agi: number, vit: number, int: number }
  hp: number
  mp: number
  skills: string[]
}

export interface Action {
  type: 'attack' | 'skill' | 'defend' | 'item'
  skillId?: string
  targetId: number
  data?: any
}

export class TurnManager {
  private combatants: Combatant[]
  private currentTurnIndex: number = 0
  private turnOrder: number[] = []
  private actionQueue: Action[] = []

  constructor(combatants: Combatant[]) {
    this.combatants = combatants
    this.calculateTurnOrder()
  }

  /**
   * Menghitung urutan giliran berdasarkan speed (agi stat)
   */
  private calculateTurnOrder() {
    // Sort berdasarkan agility (speed) dari tinggi ke rendah
    const sortedCombatants = [...this.combatants].sort((a, b) => b.stats.agi - a.stats.agi)
    this.turnOrder = sortedCombatants.map(c => c.id)
    this.currentTurnIndex = 0
  }

  /**
   * Mendapatkan combatant yang sedang mendapat giliran
   */
  getCurrentCombatant(): Combatant | null {
    if (this.currentTurnIndex >= this.turnOrder.length) return null
    
    const currentId = this.turnOrder[this.currentTurnIndex]
    return this.combatants.find(c => c.id === currentId) || null
  }

  /**
   * Memindahkan ke giliran berikutnya
   */
  nextTurn(): Combatant | null {
    this.currentTurnIndex++
    
    // Jika sudah semua combatant mendapat giliran, reset ke awal
    if (this.currentTurnIndex >= this.turnOrder.length) {
      this.currentTurnIndex = 0
    }

    return this.getCurrentCombatant()
  }

  /**
   * Menambahkan aksi ke queue
   */
  addAction(action: Action) {
    this.actionQueue.push(action)
  }

  /**
   * Memproses semua aksi dalam queue
   */
  processActions(): { results: any[], nextCombatant: Combatant | null } {
    const results: any[] = []

    // Proses semua aksi dalam queue
    while (this.actionQueue.length > 0) {
      const action = this.actionQueue.shift()!
      const result = this.applyAction(action)
      results.push(result)
    }

    // Pindah ke giliran berikutnya
    const nextCombatant = this.nextTurn()

    return { results, nextCombatant }
  }

  /**
   * Menerapkan aksi ke combatant
   */
  private applyAction(action: Action): any {
    const actor = this.combatants.find(c => c.id === action.targetId)
    if (!actor) return { error: 'Combatant not found' }

    switch (action.type) {
      case 'attack':
        return this.handleAttack(action)
      case 'skill':
        return this.handleSkill(action)
      case 'defend':
        return this.handleDefend(action)
      case 'item':
        return this.handleItem(action)
      default:
        return { error: 'Unknown action type' }
    }
  }

  private handleAttack(action: Action): any {
    const actor = this.combatants.find(c => c.id === action.targetId)
    const target = this.combatants.find(c => c.id === action.targetId)
    
    if (!actor || !target) return { error: 'Invalid combatants' }

    // Basic attack damage calculation
    const baseDamage = Math.floor(actor.stats.str * 1.5)
    const damage = Math.max(1, baseDamage + Math.floor(Math.random() * 10) - 5)

    return {
      type: 'attack',
      actorId: actor.id,
      targetId: target.id,
      damage,
      message: `${actor.name} attacks ${target.name} for ${damage} damage!`
    }
  }

  private handleSkill(action: Action): any {
    const actor = this.combatants.find(c => c.id === action.targetId)
    const target = this.combatants.find(c => c.id === action.targetId)
    
    if (!actor || !target) return { error: 'Invalid combatants' }

    // Skill-specific logic would go here
    return {
      type: 'skill',
      actorId: actor.id,
      targetId: target.id,
      skillId: action.skillId,
      message: `${actor.name} uses ${action.skillId}!`
    }
  }

  private handleDefend(action: Action): any {
    const actor = this.combatants.find(c => c.id === action.targetId)
    
    if (!actor) return { error: 'Combatant not found' }

    return {
      type: 'defend',
      actorId: actor.id,
      message: `${actor.name} defends!`
    }
  }

  private handleItem(action: Action): any {
    // Item usage logic would go here
    return {
      type: 'item',
      actorId: action.targetId,
      message: 'Item used!'
    }
  }

  /**
   * Mendapatkan semua combatant yang masih hidup
   */
  getAliveCombatants(): Combatant[] {
    return this.combatants.filter(c => c.hp > 0)
  }

  /**
   * Mengecek apakah pertarungan sudah selesai
   */
  isBattleOver(): boolean {
    const aliveCombatants = this.getAliveCombatants()
    return aliveCombatants.length <= 1
  }

  /**
   * Mendapatkan pemenang pertarungan
   */
  getWinner(): Combatant | null {
    if (!this.isBattleOver()) return null
    return this.getAliveCombatants()[0] || null
  }

  /**
   * Reset turn manager untuk pertarungan baru
   */
  reset() {
    this.currentTurnIndex = 0
    this.actionQueue = []
    this.calculateTurnOrder()
  }
}
