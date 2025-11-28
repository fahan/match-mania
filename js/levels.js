// Level Configuration
class LevelManager {
    constructor() {
        this.levels = this.generateLevels();
    }

    generateLevels() {
        const levels = [];

        // Generate 30 levels with increasing difficulty
        for (let i = 1; i <= 30; i++) {
            levels.push({
                level: i,
                targetScore: this.calculateTargetScore(i),
                maxMoves: this.calculateMaxMoves(i),
                objectives: this.generateObjectives(i),
                background: this.getBackground(i),
                difficulty: this.getDifficulty(i)
            });
        }

        return levels;
    }

    calculateTargetScore(level) {
        // Exponential scaling for target score
        return Math.floor(500 + (level * 200) + (level * level * 10));
    }

    calculateMaxMoves(level) {
        // Decrease moves slightly as levels progress, but not too much
        const baseMoves = 30;
        const reduction = Math.floor(level / 5);
        return Math.max(15, baseMoves - reduction);
    }

    generateObjectives(level) {
        const objectives = [];

        // Add score objective
        objectives.push({
            type: 'score',
            target: this.calculateTargetScore(level),
            description: `Capai skor ${this.calculateTargetScore(level)}`
        });

        // Add special objectives for certain levels
        if (level % 5 === 0) {
            objectives.push({
                type: 'special_items',
                target: Math.floor(level / 5) + 2,
                description: `Buat ${Math.floor(level / 5) + 2} item spesial`
            });
        }

        if (level % 10 === 0) {
            objectives.push({
                type: 'combo',
                target: 5,
                description: 'Dapatkan combo 5x'
            });
        }

        return objectives;
    }

    getBackground(level) {
        const backgrounds = [
            'linear-gradient(135deg, #e0c3fc 0%, #8ec5fc 100%)', // Purple-Blue
            'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)', // Blue
            'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)', // Peach
            'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)', // Pink
            'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', // Mint-Pink
            'linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%)', // Yellow
            'linear-gradient(135deg, #fa709a 0%, #fee140 100%)', // Pink-Yellow
            'linear-gradient(135deg, #30cfd0 0%, #330867 100%)', // Teal-Purple
            'linear-gradient(135deg, #a8ff78 0%, #78ffd6 100%)', // Green
            'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'  // Purple
        ];

        return backgrounds[(level - 1) % backgrounds.length];
    }

    getDifficulty(level) {
        if (level <= 5) return 'easy';
        if (level <= 15) return 'medium';
        if (level <= 25) return 'hard';
        return 'expert';
    }

    getLevel(levelNumber) {
        return this.levels[levelNumber - 1] || null;
    }

    getTotalLevels() {
        return this.levels.length;
    }

    calculateStars(score, targetScore) {
        const ratio = score / targetScore;

        if (ratio >= CONFIG.STAR_THRESHOLDS.THREE_STARS) {
            return 3;
        } else if (ratio >= CONFIG.STAR_THRESHOLDS.TWO_STARS) {
            return 2;
        } else if (ratio >= CONFIG.STAR_THRESHOLDS.ONE_STAR) {
            return 1;
        }

        return 0;
    }

    isLevelUnlocked(levelNumber) {
        return levelNumber <= GAME_STATE.unlockedLevels;
    }

    getLevelStars(levelNumber) {
        return GAME_STATE.levelStars[levelNumber] || 0;
    }
}
