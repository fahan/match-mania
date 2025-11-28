// Local Storage Manager
class StorageManager {
    constructor() {
        this.storageKey = 'matchMania_saveData';
    }

    saveGame() {
        const saveData = {
            currentLevel: GAME_STATE.currentLevel,
            unlockedLevels: GAME_STATE.unlockedLevels,
            levelStars: GAME_STATE.levelStars,
            totalCoins: GAME_STATE.totalCoins,
            boosters: GAME_STATE.boosters,
            settings: GAME_STATE.settings,
            lastDailyBonus: GAME_STATE.lastDailyBonus,
            version: CONFIG.VERSION
        };

        try {
            localStorage.setItem(this.storageKey, JSON.stringify(saveData));
            return true;
        } catch (error) {
            console.error('Failed to save game:', error);
            return false;
        }
    }

    loadGame() {
        try {
            const savedData = localStorage.getItem(this.storageKey);

            if (!savedData) {
                return false;
            }

            const data = JSON.parse(savedData);

            // Restore game state
            GAME_STATE.currentLevel = data.currentLevel || 1;
            GAME_STATE.unlockedLevels = data.unlockedLevels || 1;
            GAME_STATE.levelStars = data.levelStars || {};
            GAME_STATE.totalCoins = data.totalCoins || 0;
            GAME_STATE.boosters = data.boosters || {...CONFIG.INITIAL_BOOSTERS};
            GAME_STATE.settings = data.settings || GAME_STATE.settings;
            GAME_STATE.lastDailyBonus = data.lastDailyBonus || null;

            return true;
        } catch (error) {
            console.error('Failed to load game:', error);
            return false;
        }
    }

    clearSave() {
        try {
            localStorage.removeItem(this.storageKey);
            return true;
        } catch (error) {
            console.error('Failed to clear save:', error);
            return false;
        }
    }

    saveLevelProgress(level, stars, score) {
        GAME_STATE.levelStars[level] = Math.max(stars, GAME_STATE.levelStars[level] || 0);

        // Unlock next level
        if (stars > 0 && level >= GAME_STATE.unlockedLevels) {
            GAME_STATE.unlockedLevels = level + 1;
        }

        this.saveGame();
    }

    checkDailyBonus() {
        const today = new Date().toDateString();

        if (GAME_STATE.lastDailyBonus !== today) {
            GAME_STATE.lastDailyBonus = today;
            GAME_STATE.totalCoins += CONFIG.DAILY_BONUS_COINS;
            this.saveGame();
            return CONFIG.DAILY_BONUS_COINS;
        }

        return 0;
    }

    addCoins(amount) {
        GAME_STATE.totalCoins += amount;
        this.saveGame();
    }

    spendCoins(amount) {
        if (GAME_STATE.totalCoins >= amount) {
            GAME_STATE.totalCoins -= amount;
            this.saveGame();
            return true;
        }
        return false;
    }

    updateBooster(type, amount) {
        GAME_STATE.boosters[type] = Math.max(0, GAME_STATE.boosters[type] + amount);
        this.saveGame();
    }
}
