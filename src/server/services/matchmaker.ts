/**
 * Matchmaker - Service untuk mengatur matchmaking dan lobby system
 * Mengatur pairing player untuk PvP dan PvE battles
 */

export interface Player {
  id: string
  username: string
  level: number
  rating: number
  socketId: string
  isOnline: boolean
  currentMatch?: string
}

export interface Match {
  id: string
  type: 'pvp' | 'pve' | 'training'
  players: Player[]
  status: 'waiting' | 'active' | 'finished'
  createdAt: Date
  startedAt?: Date
  finishedAt?: Date
  winner?: string
  log: any[]
}

export interface MatchmakingCriteria {
  minLevel?: number
  maxLevel?: number
  ratingRange?: number
  preferredType?: 'pvp' | 'pve'
}

export class MatchmakerService {
  private players: Map<string, Player> = new Map()
  private matches: Map<string, Match> = new Map()
  private waitingQueue: Player[] = []
  private maxWaitTime: number = 30000 // 30 seconds

  /**
   * Menambahkan player ke matchmaking queue
   */
  addPlayerToQueue(player: Player, criteria?: MatchmakingCriteria): string {
    // Update player status
    player.isOnline = true
    this.players.set(player.id, player)

    // Cari match yang cocok
    const suitableMatch = this.findSuitableMatch(player, criteria)
    
    if (suitableMatch) {
      return this.joinMatch(player, suitableMatch.id)
    } else {
      // Tambahkan ke waiting queue
      this.waitingQueue.push(player)
      this.startMatchmakingTimer(player)
      return 'waiting'
    }
  }

  /**
   * Mencari match yang cocok untuk player
   */
  private findSuitableMatch(player: Player, criteria?: MatchmakingCriteria): Match | null {
    for (const match of this.matches.values()) {
      if (match.status === 'waiting' && this.isMatchSuitable(player, match, criteria)) {
        return match
      }
    }
    return null
  }

  /**
   * Mengecek apakah match cocok untuk player
   */
  private isMatchSuitable(player: Player, match: Match, criteria?: MatchmakingCriteria): boolean {
    if (match.players.length >= 2) return false

    const otherPlayer = match.players[0]
    if (!otherPlayer) return true

    // Level range check
    if (criteria?.minLevel && player.level < criteria.minLevel) return false
    if (criteria?.maxLevel && player.level > criteria.maxLevel) return false

    // Rating range check
    if (criteria?.ratingRange) {
      const ratingDiff = Math.abs(player.rating - otherPlayer.rating)
      if (ratingDiff > criteria.ratingRange) return false
    }

    // Level difference check (max 5 levels)
    const levelDiff = Math.abs(player.level - otherPlayer.level)
    if (levelDiff > 5) return false

    return true
  }

  /**
   * Membuat match baru
   */
  createMatch(type: 'pvp' | 'pve' | 'training', creator: Player): Match {
    const match: Match = {
      id: `match_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      players: [creator],
      status: 'waiting',
      createdAt: new Date(),
      log: []
    }

    this.matches.set(match.id, match)
    return match
  }

  /**
   * Player bergabung ke match
   */
  joinMatch(player: Player, matchId: string): string {
    const match = this.matches.get(matchId)
    if (!match) return 'match_not_found'

    if (match.status !== 'waiting') return 'match_not_available'
    if (match.players.length >= 2) return 'match_full'

    match.players.push(player)
    player.currentMatch = matchId

    // Jika match sudah penuh, mulai pertarungan
    if (match.players.length === 2) {
      this.startMatch(match)
    }

    return matchId
  }

  /**
   * Memulai pertarungan
   */
  private startMatch(match: Match) {
    match.status = 'active'
    match.startedAt = new Date()

    // Notify semua player dalam match
    match.players.forEach(player => {
      // Emit ke socket player
      this.notifyPlayer(player.socketId, 'match_started', {
        matchId: match.id,
        players: match.players.map(p => ({
          id: p.id,
          username: p.username,
          level: p.level
        })),
        turn: 1
      })
    })

    console.log(`Match ${match.id} started with ${match.players.length} players`)
  }

  /**
   * Player keluar dari match
   */
  leaveMatch(playerId: string): boolean {
    const player = this.players.get(playerId)
    if (!player || !player.currentMatch) return false

    const match = this.matches.get(player.currentMatch)
    if (match) {
      // Remove player dari match
      match.players = match.players.filter(p => p.id !== playerId)
      
      // Jika tidak ada player lagi, hapus match
      if (match.players.length === 0) {
        this.matches.delete(match.id)
      } else {
        // Notify player yang tersisa
        match.players.forEach(remainingPlayer => {
          this.notifyPlayer(remainingPlayer.socketId, 'player_left', {
            playerId,
            matchId: match.id
          })
        })
      }
    }

    player.currentMatch = undefined
    return true
  }

  /**
   * Menyelesaikan match
   */
  finishMatch(matchId: string, winnerId?: string) {
    const match = this.matches.get(matchId)
    if (!match) return false

    match.status = 'finished'
    match.finishedAt = new Date()
    match.winner = winnerId

    // Update player ratings
    match.players.forEach(player => {
      const isWinner = player.id === winnerId
      const ratingChange = isWinner ? 25 : -15
      player.rating = Math.max(0, player.rating + ratingChange)
      player.currentMatch = undefined
    })

    // Notify semua player
    match.players.forEach(player => {
      this.notifyPlayer(player.socketId, 'match_finished', {
        matchId,
        winner: winnerId,
        log: match.log
      })
    })

    console.log(`Match ${matchId} finished. Winner: ${winnerId || 'Draw'}`)
    return true
  }

  /**
   * Timer untuk matchmaking
   */
  private startMatchmakingTimer(player: Player) {
    setTimeout(() => {
      if (this.waitingQueue.includes(player)) {
        // Jika masih menunggu, buat match dengan AI
        this.createAIMatch(player)
      }
    }, this.maxWaitTime)
  }

  /**
   * Membuat match dengan AI jika tidak ada player lain
   */
  private createAIMatch(player: Player) {
    const match = this.createMatch('pve', player)
    
    // Tambahkan AI player
    const aiPlayer: Player = {
      id: 'ai_1',
      username: 'Shadow Ninja',
      level: player.level,
      rating: player.rating,
      socketId: 'ai',
      isOnline: true
    }

    match.players.push(aiPlayer)
    this.startMatch(match)
  }

  /**
   * Mendapatkan status match
   */
  getMatchStatus(matchId: string): Match | null {
    return this.matches.get(matchId) || null
  }

  /**
   * Mendapatkan player info
   */
  getPlayer(playerId: string): Player | null {
    return this.players.get(playerId) || null
  }

  /**
   * Update player info
   */
  updatePlayer(playerId: string, updates: Partial<Player>): boolean {
    const player = this.players.get(playerId)
    if (!player) return false

    Object.assign(player, updates)
    this.players.set(playerId, player)
    return true
  }

  /**
   * Remove player dari semua sistem
   */
  removePlayer(playerId: string): boolean {
    const player = this.players.get(playerId)
    if (!player) return false

    // Leave current match
    if (player.currentMatch) {
      this.leaveMatch(playerId)
    }

    // Remove dari waiting queue
    this.waitingQueue = this.waitingQueue.filter(p => p.id !== playerId)

    // Remove dari players map
    this.players.delete(playerId)
    return true
  }

  /**
   * Notify player via socket
   */
  private notifyPlayer(socketId: string, event: string, data: any) {
    // Implementasi notifikasi ke socket
    // Dalam implementasi nyata, ini akan menggunakan Socket.IO
    console.log(`Notifying ${socketId}: ${event}`, data)
  }

  /**
   * Cleanup matches yang sudah lama
   */
  cleanupOldMatches() {
    const now = new Date()
    const maxAge = 30 * 60 * 1000 // 30 minutes

    for (const [matchId, match] of this.matches.entries()) {
      const age = now.getTime() - match.createdAt.getTime()
      if (age > maxAge && match.status === 'waiting') {
        this.matches.delete(matchId)
        console.log(`Cleaned up old match: ${matchId}`)
      }
    }
  }

  /**
   * Get matchmaking statistics
   */
  getStats() {
    return {
      totalPlayers: this.players.size,
      waitingPlayers: this.waitingQueue.length,
      activeMatches: Array.from(this.matches.values()).filter(m => m.status === 'active').length,
      totalMatches: this.matches.size
    }
  }
}

// Singleton instance
export const matchmakerService = new MatchmakerService()

// Cleanup timer
setInterval(() => {
  matchmakerService.cleanupOldMatches()
}, 5 * 60 * 1000) // Every 5 minutes
