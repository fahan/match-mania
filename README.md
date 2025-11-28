# 🎮 Match Mania - Match-3 Puzzle Game

Game puzzle Match-3 berbasis web dengan gameplay yang adiktif dan menarik!

## 🌟 Fitur

### Core Gameplay
- Grid 8x8 dengan mekanik match-3
- Sistem combo dan item spesial (bom, garis, pelangi)
- Level system dengan berbagai target
- Sistem langkah dan skor
- Animasi smooth dan efek visual

### Progression & Reward
- 20+ level dengan kesulitan bertingkat
- Sistem rating bintang (1-3 bintang)
- Daily bonus
- Booster dan power-ups

### Content
- 6 jenis item berwarna
- Item spesial dengan efek khusus
- Multiple themes untuk background
- Sound effects dan musik latar

## 🚀 Cara Menjalankan

### Opsi 1: Langsung Buka
```bash
# Buka index.html langsung di browser
open index.html
```

### Opsi 2: Local Server
```bash
# Install dependencies (optional)
npm install

# Jalankan development server
npm run dev
```

### Opsi 3: HTTP Server
```bash
# Menggunakan Python
python -m http.server 8080

# Atau menggunakan Node.js http-server
npx http-server -p 8080
```

Kemudian buka `http://localhost:8080` di browser.

## 🎯 Cara Bermain

1. **Swap Items**: Klik/tap item dan tukar dengan item di sebelahnya
2. **Match 3+**: Cocokkan minimal 3 item dengan warna sama
3. **Special Items**:
   - Match 4: Item Garis (hapus 1 baris/kolom)
   - Match 5-L: Item Bom (hapus area 3x3)
   - Match 5-line: Item Pelangi (hapus semua item dengan warna tertentu)
4. **Objectives**: Capai target skor dalam jumlah langkah yang tersedia
5. **Boosters**: Gunakan power-up untuk membantu menyelesaikan level sulit

## 📁 Struktur Project

```
match-mania/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # Semua styling
├── js/
│   ├── config.js       # Konfigurasi game
│   ├── grid.js         # Grid system
│   ├── items.js        # Item management
│   ├── match.js        # Match detection logic
│   ├── particles.js    # Particle effects
│   ├── audio.js        # Audio system
│   ├── storage.js      # Local storage
│   ├── levels.js       # Level data
│   ├── game.js         # Core game logic
│   └── main.js         # Entry point
├── assets/
│   ├── sounds/         # Sound effects & music
│   └── images/         # Sprites & backgrounds
└── README.md
```

## 🛠️ Teknologi

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Graphics**: Canvas API
- **Storage**: LocalStorage API
- **Audio**: Web Audio API

## 📱 Platform Support

- ✅ Desktop (Chrome, Firefox, Safari, Edge)
- ✅ Mobile (iOS Safari, Chrome Android)
- ✅ Tablet
- ✅ Progressive Web App ready

## 🎨 Fitur Aksesibilitas

- Mode buta warna
- UI intuitif dengan feedback visual
- Tutorial interaktif
- Kontrol touch dan mouse

## 🔧 Pengembangan Selanjutnya

- [ ] Multiplayer mode
- [ ] Event musiman
- [ ] Leaderboard online
- [ ] Integrasi ads (AdMob)
- [ ] In-app purchase
- [ ] Cloud save
- [ ] Mode edukasi

## 📄 License

MIT License - Feel free to use and modify!

## 👨‍💻 Developer

Created by Hasan

---

**Selamat Bermain! 🎉**
