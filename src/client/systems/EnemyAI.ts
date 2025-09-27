/**
 * EnemyAI - Sistem AI untuk enemy dalam pertarungan
 * Mengatur perilaku dan strategi enemy berdasarkan kondisi battle
 */

export interface Enemy {
  id: number
  name: string
  level: number
  stats: { str: number, agi: number, vit: number, int: number }
  hp: number
  maxHp: number
  mp: number
  maxMp: number
  skills: string[]
}

export interface Player {
  id: number
  name: string
  level: number
  stats: { str: number, agi: number, vit: number, int: number }
  hp: number
  maxHp: number
  mp: number
  maxMp: number
  skills: string[]
}

export interface EnemyAction {
  type: 'attack' | 'skill' | 'defend' | 'dodge' | 'block'
  skillId?: string
  targetId: number
  priority: number
}

export class EnemyAI {
  private enemy: Enemy
  private player: Player
  private lastAction: string = ''

  constructor(enemy: Enemy, player: Player) {
    this.enemy = enemy
    this.player = player
  }

  /**
   * Memilih aksi terbaik untuk enemy berdasarkan kondisi battle
   */
  chooseAction(): EnemyAction {
    const availableActions = this.getAvailableActions()
    const bestAction = this.evaluateActions(availableActions)
    
    this.lastAction = bestAction.type
    return bestAction
  }

  /**
   * Mendapatkan daftar aksi yang tersedia
   * Ronin selalu menyerang - tidak ada opsi block/dodge/defend
   */
  private getAvailableActions(): EnemyAction[] {
    const actions: EnemyAction[] = []

    // Basic attack selalu tersedia - prioritas tinggi
    actions.push({
      type: 'attack',
      targetId: this.player.id,
      priority: 5 // Prioritas tinggi untuk basic attack
    })

    // Skill actions berdasarkan MP yang tersedia
    if (this.enemy.mp >= 10) {
      actions.push({
        type: 'skill',
        skillId: 'shadow_strike',
        targetId: this.player.id,
        priority: 4 // Prioritas tinggi untuk skill
      })
    }

    if (this.enemy.mp >= 15) {
      actions.push({
        type: 'skill',
        skillId: 'dark_blast',
        targetId: this.player.id,
        priority: 3 // Prioritas sedang untuk skill yang lebih mahal
      })
    }

    // Jika MP cukup, tambahkan skill lain
    if (this.enemy.mp >= 20) {
      actions.push({
        type: 'skill',
        skillId: 'shadow_storm',
        targetId: this.player.id,
        priority: 2 // Prioritas rendah untuk skill mahal
      })
    }

    return actions
  }

  /**
   * Mengevaluasi dan memilih aksi terbaik
   * Ronin selalu agresif - fokus pada serangan
   */
  private evaluateActions(actions: EnemyAction[]): EnemyAction {
    const enemyHpPercent = this.enemy.hp / this.enemy.maxHp
    const playerHpPercent = this.player.hp / this.player.maxHp

    // Jika player HP rendah, lebih agresif
    if (playerHpPercent < 0.3) {
      const attackActions = actions.filter(a => a.type === 'attack' || a.type === 'skill')
      attackActions.forEach(action => action.priority += 3)
    }

    // Jika enemy HP rendah, tetap agresif (tidak defensive)
    if (enemyHpPercent < 0.3) {
      const attackActions = actions.filter(a => a.type === 'attack' || a.type === 'skill')
      attackActions.forEach(action => action.priority += 2)
    }

    // Jika enemy MP tinggi, cenderung menggunakan skill
    if (this.enemy.mp > this.enemy.maxMp * 0.7) {
      const skillActions = actions.filter(a => a.type === 'skill')
      skillActions.forEach(action => action.priority += 2)
    }

    // Variasi: jangan mengulangi aksi yang sama terus-menerus
    if (this.lastAction === 'attack') {
      const skillActions = actions.filter(a => a.type === 'skill')
      skillActions.forEach(action => action.priority += 1)
    }
    
    // Jika sudah melakukan skill, cenderung basic attack
    if (this.lastAction === 'skill') {
      const attackActions = actions.filter(a => a.type === 'attack')
      attackActions.forEach(action => action.priority += 1)
    }

    // Pilih aksi dengan priority tertinggi
    return actions.reduce((best, current) => 
      current.priority > best.priority ? current : best
    )
  }

  /**
   * Mendapatkan skill yang akan digunakan
   */
  getSkillToUse(): string | null {
    const action = this.chooseAction()
    return action.skillId || null
  }

  /**
   * Mengecek apakah enemy akan defend
   */
  willDefend(): boolean {
    const action = this.chooseAction()
    return action.type === 'defend'
  }

  /**
   * Mendapatkan pesan aksi enemy
   */
  getActionMessage(action: EnemyAction): string {
    switch (action.type) {
      case 'attack':
        return `${this.enemy.name} prepares to attack!`
      case 'skill':
        return `${this.enemy.name} is charging a powerful attack!`
      case 'defend':
        return `${this.enemy.name} takes a defensive stance!`
      case 'dodge':
        return `${this.enemy.name} prepares to dodge!`
      case 'block':
        return `${this.enemy.name} raises their guard!`
      default:
        return `${this.enemy.name} is thinking...`
    }
  }

  /**
   * Update enemy dan player data
   */
  updateCombatants(enemy: Enemy, player: Player) {
    this.enemy = enemy
    this.player = player
  }

  /**
   * Reset AI state
   */
  reset() {
    this.lastAction = ''
  }
}
