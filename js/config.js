// Game Configuration
const CONFIG = {
    // Grid Settings
    GRID_SIZE: 8,
    CELL_SIZE: 60,
    GRID_PADDING: 10,

    // Item Types
    ITEM_TYPES: ['red', 'blue', 'green', 'yellow', 'purple', 'orange'],

    // Special Items
    SPECIAL_ITEMS: {
        HORIZONTAL_LINE: 'h-line',
        VERTICAL_LINE: 'v-line',
        BOMB: 'bomb',
        RAINBOW: 'rainbow'
    },

    // Colors for each item type
    COLORS: {
        'red': '#FF6B6B',
        'blue': '#4ECDC4',
        'green': '#95E1D3',
        'yellow': '#FFE66D',
        'purple': '#C44569',
        'orange': '#FF8B94'
    },

    // Colorblind mode colors (with patterns)
    COLORBLIND_COLORS: {
        'red': '#E74C3C',
        'blue': '#3498DB',
        'green': '#2ECC71',
        'yellow': '#F39C12',
        'purple': '#9B59B6',
        'orange': '#E67E22'
    },

    // Item symbols (for colorblind mode)
    SYMBOLS: {
        'red': '●',
        'blue': '■',
        'green': '▲',
        'yellow': '★',
        'purple': '♦',
        'orange': '▼'
    },

    // Animation Settings
    ANIMATION: {
        SWAP_DURATION: 200,
        FALL_SPEED: 300,
        MATCH_DELAY: 100,
        PARTICLE_DURATION: 500
    },

    // Scoring
    SCORE: {
        BASE_MATCH: 100,
        COMBO_MULTIPLIER: 1.5,
        SPECIAL_ITEM_BONUS: 500,
        MOVE_BONUS: 50
    },

    // Star Thresholds (percentage of target)
    STAR_THRESHOLDS: {
        ONE_STAR: 0.5,
        TWO_STARS: 0.8,
        THREE_STARS: 1.2
    },

    // Booster Limits
    INITIAL_BOOSTERS: {
        hammer: 3,
        shuffle: 2,
        bomb: 2
    },

    // Audio Settings
    AUDIO: {
        MUSIC_VOLUME: 0.3,
        SFX_VOLUME: 0.5
    },

    // Daily Bonus
    DAILY_BONUS_COINS: 100,

    // Version
    VERSION: '1.0.0'
};

// Game State
const GAME_STATE = {
    currentLevel: 1,
    score: 0,
    moves: 0,
    targetScore: 1000,
    maxMoves: 20,
    combo: 0,
    boosters: {...CONFIG.INITIAL_BOOSTERS},
    unlockedLevels: 1,
    totalCoins: 0,
    settings: {
        musicEnabled: true,
        sfxEnabled: true,
        colorblindMode: false,
        language: 'id'
    },
    levelStars: {},
    lastDailyBonus: null
};

// Language Strings
const LANG = {
    id: {
        play: 'Mulai Bermain',
        selectLevel: 'Pilih Level',
        settings: 'Pengaturan',
        level: 'Level',
        score: 'Skor',
        target: 'Target',
        moves: 'Langkah',
        pause: 'Pause',
        resume: 'Lanjutkan',
        restart: 'Restart',
        quit: 'Keluar',
        victory: 'Level Selesai!',
        defeat: 'Level Gagal',
        nextLevel: 'Level Berikutnya',
        tryAgain: 'Coba Lagi',
        watchAd: 'Tonton Iklan (+5 Langkah)',
        mainMenu: 'Menu Utama',
        bonus: 'Bonus',
        dailyBonus: 'Bonus Harian',
        music: 'Musik',
        sfx: 'Efek Suara',
        colorblindMode: 'Mode Buta Warna',
        language: 'Bahasa'
    },
    en: {
        play: 'Start Game',
        selectLevel: 'Select Level',
        settings: 'Settings',
        level: 'Level',
        score: 'Score',
        target: 'Target',
        moves: 'Moves',
        pause: 'Pause',
        resume: 'Resume',
        restart: 'Restart',
        quit: 'Quit',
        victory: 'Level Complete!',
        defeat: 'Level Failed',
        nextLevel: 'Next Level',
        tryAgain: 'Try Again',
        watchAd: 'Watch Ad (+5 Moves)',
        mainMenu: 'Main Menu',
        bonus: 'Bonus',
        dailyBonus: 'Daily Bonus',
        music: 'Music',
        sfx: 'Sound Effects',
        colorblindMode: 'Colorblind Mode',
        language: 'Language'
    }
};
