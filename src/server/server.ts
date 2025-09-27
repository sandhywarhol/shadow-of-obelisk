import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import path from 'path'

/**
 * Server utama untuk Shadow of Obelisk
 * Menggunakan Express + Socket.io untuk real-time combat system
 */
class GameServer {
  private app: express.Application
  private server: any
  private io: Server
  private port: number

  constructor() {
    this.app = express()
    this.port = process.env.PORT || 3001
    this.setupMiddleware()
    this.setupRoutes()
    this.setupSocketIO()
  }

  /**
   * Setup middleware untuk Express
   */
  private setupMiddleware() {
    this.app.use(cors())
    this.app.use(express.json())
    this.app.use(express.static(path.join(__dirname, '../../dist/client')))
  }

  /**
   * Setup routes untuk API
   */
  private setupRoutes() {
    // Auth routes
    this.app.post('/auth/login', this.handleLogin.bind(this))
    this.app.post('/auth/register', this.handleRegister.bind(this))
    this.app.post('/auth/logout', this.handleLogout.bind(this))

    // Shop routes
    this.app.get('/shop/items', this.getShopItems.bind(this))
    this.app.post('/shop/buy', this.buyItem.bind(this))
    this.app.post('/shop/sell', this.sellItem.bind(this))

    // Character routes
    this.app.get('/character/:id', this.getCharacter.bind(this))
    this.app.post('/character/create', this.createCharacter.bind(this))
    this.app.put('/character/:id', this.updateCharacter.bind(this))

    // Match routes
    this.app.post('/match/create', this.createMatch.bind(this))
    this.app.post('/match/join', this.joinMatch.bind(this))
    this.app.get('/match/:id', this.getMatch.bind(this))

    // Serve client files
    this.app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, '../../dist/client/index.html'))
    })
  }

  /**
   * Setup Socket.IO untuk real-time communication
   */
  private setupSocketIO() {
    this.server = createServer(this.app)
    this.io = new Server(this.server, {
      cors: {
        origin: "*",
        methods: ["GET", "POST"]
      }
    })

    this.io.on('connection', (socket) => {
      console.log(`Player connected: ${socket.id}`)

      // Lobby events
      socket.on('join_lobby', (data) => this.handleJoinLobby(socket, data))
      socket.on('leave_lobby', () => this.handleLeaveLobby(socket))

      // Match events
      socket.on('start_match', (data) => this.handleStartMatch(socket, data))
      socket.on('join_match', (data) => this.handleJoinMatch(socket, data))
      socket.on('leave_match', () => this.handleLeaveMatch(socket))

      // Combat events
      socket.on('submit_action', (data) => this.handleSubmitAction(socket, data))
      socket.on('request_turn', () => this.handleRequestTurn(socket))

      // Disconnect
      socket.on('disconnect', () => {
        console.log(`Player disconnected: ${socket.id}`)
        this.handleDisconnect(socket)
      })
    })
  }

  /**
   * API Route Handlers
   */
  private async handleLogin(req: express.Request, res: express.Response) {
    const { username, password } = req.body
    
    // Simulasi login (dalam implementasi nyata, gunakan database)
    if (username && password) {
      const user = {
        id: Date.now(),
        username,
        level: 1,
        exp: 0,
        coins: 1000,
        gems: 50
      }
      
      res.json({ success: true, user })
    } else {
      res.status(400).json({ success: false, message: 'Invalid credentials' })
    }
  }

  private async handleRegister(req: express.Request, res: express.Response) {
    const { username, password, email } = req.body
    
    // Simulasi register
    const user = {
      id: Date.now(),
      username,
      level: 1,
      exp: 0,
      coins: 1000,
      gems: 50
    }
    
    res.json({ success: true, user })
  }

  private async handleLogout(req: express.Request, res: express.Response) {
    res.json({ success: true, message: 'Logged out successfully' })
  }

  private async getShopItems(req: express.Request, res: express.Response) {
    const items = [
      {
        id: 1,
        name: 'Basic Katana',
        type: 'weapon',
        rarity: 'common',
        price: 100,
        statMods: { attack: 5 },
        description: 'A basic katana that increases attack power'
      },
      {
        id: 2,
        name: 'Health Potion',
        type: 'consumable',
        rarity: 'common',
        price: 50,
        effect: 'heal',
        value: 50,
        description: 'Restores 50 HP'
      },
      {
        id: 3,
        name: 'Mana Potion',
        type: 'consumable',
        rarity: 'common',
        price: 30,
        effect: 'mana',
        value: 25,
        description: 'Restores 25 MP'
      }
    ]
    
    res.json({ success: true, items })
  }

  private async buyItem(req: express.Request, res: express.Response) {
    const { itemId, quantity = 1 } = req.body
    
    // Simulasi pembelian item
    res.json({ 
      success: true, 
      message: `Purchased ${quantity}x item ${itemId}`,
      newBalance: 900
    })
  }

  private async sellItem(req: express.Request, res: express.Response) {
    const { itemId, quantity = 1 } = req.body
    
    res.json({ 
      success: true, 
      message: `Sold ${quantity}x item ${itemId}`,
      newBalance: 1100
    })
  }

  private async getCharacter(req: express.Request, res: express.Response) {
    const { id } = req.params
    
    const character = {
      id: parseInt(id),
      name: 'Ninja',
      level: 1,
      stats: { str: 10, agi: 12, vit: 8, int: 10 },
      hp: 100,
      mp: 50,
      skills: ['basic_attack', 'fireball'],
      equipment: {
        weapon: null,
        armor: null,
        accessory: null
      }
    }
    
    res.json({ success: true, character })
  }

  private async createCharacter(req: express.Request, res: express.Response) {
    const { name, gender, appearance } = req.body
    
    const character = {
      id: Date.now(),
      name,
      gender,
      appearance,
      level: 1,
      stats: { str: 10, agi: 12, vit: 8, int: 10 },
      hp: 100,
      mp: 50,
      skills: ['basic_attack', 'fireball']
    }
    
    res.json({ success: true, character })
  }

  private async updateCharacter(req: express.Request, res: express.Response) {
    const { id } = req.params
    const updates = req.body
    
    res.json({ 
      success: true, 
      message: `Character ${id} updated`,
      character: updates
    })
  }

  private async createMatch(req: express.Request, res: express.Response) {
    const { playerId, matchType = 'pvp' } = req.body
    
    const match = {
      id: Date.now(),
      players: [playerId],
      matchType,
      status: 'waiting',
      createdAt: new Date()
    }
    
    res.json({ success: true, match })
  }

  private async joinMatch(req: express.Request, res: express.Response) {
    const { matchId, playerId } = req.body
    
    res.json({ 
      success: true, 
      message: `Player ${playerId} joined match ${matchId}`
    })
  }

  private async getMatch(req: express.Request, res: express.Response) {
    const { id } = req.params
    
    const match = {
      id: parseInt(id),
      players: [1, 2],
      status: 'active',
      turn: 1,
      currentPlayer: 1
    }
    
    res.json({ success: true, match })
  }

  /**
   * Socket.IO Event Handlers
   */
  private handleJoinLobby(socket: any, data: any) {
    console.log(`Player ${data.playerId} joined lobby`)
    socket.join('lobby')
    socket.emit('lobby_joined', { success: true })
  }

  private handleLeaveLobby(socket: any) {
    socket.leave('lobby')
    socket.emit('lobby_left', { success: true })
  }

  private handleStartMatch(socket: any, data: any) {
    console.log(`Starting match for player ${data.playerId}`)
    
    // Simulasi matchmaking
    const matchId = Date.now()
    socket.join(`match_${matchId}`)
    socket.emit('match_started', { 
      matchId, 
      players: [data.playerId, 'enemy_1'],
      turn: 1
    })
  }

  private handleJoinMatch(socket: any, data: any) {
    const { matchId } = data
    socket.join(`match_${matchId}`)
    socket.emit('match_joined', { matchId, success: true })
  }

  private handleLeaveMatch(socket: any) {
    // Leave all match rooms
    const rooms = Array.from(socket.rooms)
    rooms.forEach(room => {
      if (room.startsWith('match_')) {
        socket.leave(room)
      }
    })
    socket.emit('match_left', { success: true })
  }

  private handleSubmitAction(socket: any, data: any) {
    const { matchId, action, targetId } = data
    
    console.log(`Action submitted: ${action} by player ${socket.id} in match ${matchId}`)
    
    // Simulasi server-side combat resolution
    const result = this.resolveCombatAction(action, targetId)
    
    // Broadcast hasil ke semua player dalam match
    socket.to(`match_${matchId}`).emit('turn_result', {
      matchId,
      action,
      result,
      nextTurn: true
    })
    
    socket.emit('action_confirmed', { success: true, result })
  }

  private handleRequestTurn(socket: any) {
    // Kirim informasi turn saat ini
    socket.emit('turn_info', {
      isYourTurn: true,
      timeLimit: 30,
      availableActions: ['attack', 'skill', 'defend', 'item']
    })
  }

  private handleDisconnect(socket: any) {
    // Cleanup ketika player disconnect
    console.log(`Cleaning up for disconnected player: ${socket.id}`)
  }

  /**
   * Combat resolution logic
   */
  private resolveCombatAction(action: string, targetId: string): any {
    // Simulasi combat calculation
    const baseDamage = Math.floor(Math.random() * 20) + 10
    const isCritical = Math.random() < 0.1
    
    return {
      damage: isCritical ? baseDamage * 2 : baseDamage,
      isCritical,
      targetId,
      message: `${action} dealt ${baseDamage} damage!`
    }
  }

  /**
   * Start server
   */
  public start() {
    this.server.listen(this.port, () => {
      console.log(`🚀 Shadow of Obelisk Server running on port ${this.port}`)
      console.log(`📡 Socket.IO server ready for connections`)
      console.log(`🌐 Client available at http://localhost:${this.port}`)
    })
  }
}

// Start server
const gameServer = new GameServer()
gameServer.start()

export default GameServer
