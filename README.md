# Meta Dojo

Web-based 2D turn-based RPG yang terinspirasi dari Ninja Saga. Dibangun dengan **Phaser 3 + TypeScript** untuk client dan **Node.js + Express + Socket.io** untuk server-authoritative combat system.

## 🎮 Fitur

- **Turn-based Combat System** - Sistem pertarungan bergiliran dengan skill dan elemental advantage
- **Character Creation** - Customisasi karakter dengan gender, warna rambut, dan outfit
- **Skill System** - Berbagai skill dengan cooldown, MP cost, dan efek elemental
- **Server-Authoritative** - Semua perhitungan combat dilakukan di server untuk mencegah cheating
- **Real-time Multiplayer** - Socket.io untuk komunikasi real-time
- **Responsive Design** - UI yang responsif untuk berbagai ukuran layar

## 🛠️ Teknologi

### Client
- **Phaser 3** - Game engine untuk 2D graphics
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool dan dev server

### Server
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **Socket.io** - Real-time communication
- **TypeScript** - Type-safe server code

## 📁 Struktur Project

```
src/
├── client/                 # Client-side code
│   ├── main.ts            # Game bootstrap
│   ├── scenes/            # Game scenes
│   │   ├── BootScene.ts
│   │   ├── LobbyScene.ts
│   │   ├── CharacterCreateScene.ts
│   │   └── BattleScene.ts
│   ├── systems/           # Game systems
│   │   ├── TurnManager.ts
│   │   ├── CombatResolver.ts
│   │   └── Skill.ts
│   └── assets/            # Game assets (placeholder)
└── server/                # Server-side code
    ├── server.ts          # Main server
    └── services/          # Server services
        ├── matchmaker.ts
        └── combatService.ts
```

## 🚀 Instalasi dan Setup

### Prerequisites
- Node.js 16+ 
- npm atau yarn

### 1. Install Dependencies
```bash
npm install
```

### 2. Development Mode
```bash
# Jalankan client dan server secara bersamaan
npm run dev:full

# Atau jalankan terpisah:
npm run dev      # Client (port 3000)
npm run server   # Server (port 3001)
```

### 3. Build untuk Production
```bash
npm run build
```

## 🎯 Cara Bermain

### 1. Create Character
- Pilih gender (Male/Female)
- Pilih warna rambut dan outfit
- Masukkan nama karakter
- Klik "Create Character"

### 2. Battle System
- **Attack** - Serangan dasar dengan damage berdasarkan STR
- **Fireball** - Skill magic dengan elemental advantage (cost 10 MP)
- **Defend** - Meningkatkan defense untuk turn berikutnya
- **Run** - Melarikan diri dari pertarungan

### 3. Skill System
- **Basic Attack** - Serangan fisik dasar (0 MP cost)
- **Fireball** - Magic damage dengan fire element (10 MP cost, 2 turn cooldown)
- **Heal** - Restore HP (15 MP cost, 3 turn cooldown)
- **Lightning Bolt** - Area damage skill (12 MP cost, 2 turn cooldown)

## 🔧 API Endpoints

### Authentication
- `POST /auth/login` - Login user
- `POST /auth/register` - Register user baru
- `POST /auth/logout` - Logout user

### Shop
- `GET /shop/items` - Dapatkan daftar item
- `POST /shop/buy` - Beli item
- `POST /shop/sell` - Jual item

### Character
- `GET /character/:id` - Dapatkan data karakter
- `POST /character/create` - Buat karakter baru
- `PUT /character/:id` - Update karakter

### Match
- `POST /match/create` - Buat match baru
- `POST /match/join` - Bergabung ke match
- `GET /match/:id` - Dapatkan status match

## 🔌 Socket.IO Events

### Client → Server
- `join_lobby` - Bergabung ke lobby
- `start_match` - Memulai pertarungan
- `submit_action` - Submit aksi dalam pertarungan
- `request_turn` - Request informasi turn

### Server → Client
- `lobby_joined` - Konfirmasi bergabung lobby
- `match_started` - Notifikasi match dimulai
- `turn_result` - Hasil aksi turn
- `match_finished` - Notifikasi match selesai

## 🎨 Asset System

Project menggunakan placeholder assets untuk development. Untuk implementasi lengkap, tambahkan:

- **Sprites** - Character, enemy, dan effect sprites
- **UI Elements** - Button, panel, dan HUD elements
- **Audio** - Background music dan sound effects
- **Animations** - Skill animations dan transitions

## 🏗️ Arsitektur

### Client Architecture
- **Scene-based** - Setiap screen adalah scene terpisah
- **Component System** - Reusable components untuk UI
- **State Management** - Local state untuk game data
- **Socket Integration** - Real-time communication dengan server

### Server Architecture
- **Service-oriented** - Modular services untuk different features
- **Server-authoritative** - Semua game logic di server
- **Real-time Updates** - Socket.io untuk instant communication
- **Matchmaking** - Automated player matching system

## 🐛 Debugging

### Client
- Buka browser DevTools untuk console logs
- Phaser debug mode dapat diaktifkan di config
- Vite HMR untuk hot reload development

### Server
- Server logs di console terminal
- Socket.io debug mode: `DEBUG=socket.io* npm run server`
- Combat logs untuk tracking battle events

## 📝 Development Notes

### TypeScript Configuration
- Strict mode enabled untuk type safety
- Path mapping untuk clean imports
- Separate config untuk client dan server

### Code Style
- Interface untuk semua data structures
- Type-safe function parameters
- Comprehensive error handling
- Clear documentation dan comments

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Environment Variables
```bash
PORT=3001                    # Server port
NODE_ENV=production         # Environment
```

### Server Requirements
- Node.js 16+
- 512MB RAM minimum
- HTTPS untuk production

## 🤝 Contributing

1. Fork repository
2. Create feature branch
3. Commit changes
4. Push ke branch
5. Create Pull Request

## 📄 License

MIT License - lihat file LICENSE untuk detail.

## 🎯 Roadmap

- [ ] Multiplayer PvP battles
- [ ] Guild system
- [ ] Equipment dan inventory
- [ ] Quest system
- [ ] Achievement system
- [ ] Mobile responsive improvements
- [ ] Audio system
- [ ] Animation system
- [ ] Save/load system
- [ ] Admin panel

---

**Meta Dojo** - Turn-based RPG yang menghadirkan pengalaman pertarungan strategis dengan sistem elemental yang mendalam!
