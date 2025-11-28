// Main Game Controller
class Game {
    constructor() {
        this.canvas = null;
        this.ctx = null;
        this.grid = null;
        this.matchProcessor = null;
        this.particleSystem = null;
        this.floatingTextSystem = null;
        this.audioManager = null;
        this.storageManager = null;
        this.levelManager = null;

        this.isPlaying = false;
        this.isPaused = false;
        this.selectedCell = null;
        this.activeBooster = null;
        this.hintTimeout = null;
        this.hintCells = [];

        this.animationFrame = null;
        this.lastTime = 0;
    }

    async initialize() {
        // Get canvas
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');

        // Set canvas size
        const size = CONFIG.GRID_SIZE * CONFIG.CELL_SIZE + CONFIG.GRID_PADDING * 2;
        this.canvas.width = size;
        this.canvas.height = size;

        // Initialize managers
        this.particleSystem = new ParticleSystem();
        this.floatingTextSystem = new FloatingTextSystem();
        this.audioManager = new AudioManager();
        this.storageManager = new StorageManager();
        this.levelManager = new LevelManager();

        // Load saved game
        this.storageManager.loadGame();

        // Initialize audio
        await this.audioManager.initialize();

        // Check daily bonus
        const bonus = this.storageManager.checkDailyBonus();
        if (bonus > 0) {
            document.getElementById('daily-coins').textContent = bonus;
        } else {
            document.getElementById('daily-coins').textContent = GAME_STATE.totalCoins;
        }

        // Setup event listeners
        this.setupEventListeners();

        // Apply saved settings
        this.applySavedSettings();

        // Show main menu
        this.showMenu();
    }

    setupEventListeners() {
        // Canvas click/touch
        this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            const rect = this.canvas.getBoundingClientRect();
            const clickEvent = new MouseEvent('click', {
                clientX: touch.clientX,
                clientY: touch.clientY
            });
            this.handleCanvasClick(clickEvent);
        });

        // Prevent default touch behavior
        this.canvas.addEventListener('touchmove', (e) => e.preventDefault());
        this.canvas.addEventListener('touchend', (e) => e.preventDefault());
    }

    handleCanvasClick(e) {
        if (!this.isPlaying || this.isPaused || this.grid.isAnimating) return;

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const col = Math.floor((x - CONFIG.GRID_PADDING) / CONFIG.CELL_SIZE);
        const row = Math.floor((y - CONFIG.GRID_PADDING) / CONFIG.CELL_SIZE);

        if (row < 0 || row >= CONFIG.GRID_SIZE || col < 0 || col >= CONFIG.GRID_SIZE) {
            return;
        }

        // Handle booster activation
        if (this.activeBooster) {
            this.applyBooster(row, col);
            return;
        }

        // Handle cell selection
        if (!this.selectedCell) {
            this.selectedCell = {row, col};
            this.grid.getCell(row, col)?.animatePop();
            this.audioManager.playSound('button');
        } else {
            if (this.selectedCell.row === row && this.selectedCell.col === col) {
                // Deselect
                this.selectedCell = null;
            } else if (this.grid.isAdjacent(this.selectedCell.row, this.selectedCell.col, row, col)) {
                // Swap
                this.performSwap(this.selectedCell.row, this.selectedCell.col, row, col);
                this.selectedCell = null;
            } else {
                // Select new cell
                this.selectedCell = {row, col};
                this.grid.getCell(row, col)?.animatePop();
                this.audioManager.playSound('button');
            }
        }
    }

    async performSwap(row1, col1, row2, col2) {
        this.grid.isAnimating = true;
        this.clearHint();

        const result = await this.matchProcessor.processSwap(row1, col1, row2, col2);

        if (result.valid) {
            // Valid move
            GAME_STATE.moves--;
            GAME_STATE.score += result.score;

            // Play sounds
            this.audioManager.playSound('swap');
            if (result.combo > 1) {
                this.audioManager.playSound('combo');
                this.showComboText(result.combo);
            }
            if (result.specialItemsCreated?.length > 0) {
                this.audioManager.playSound('special');
            }

            // Emit particles
            if (result.removedItems.length > 0) {
                result.removedItems.forEach(item => {
                    const x = CONFIG.GRID_PADDING + item.col * CONFIG.CELL_SIZE + CONFIG.CELL_SIZE / 2;
                    const y = CONFIG.GRID_PADDING + item.row * CONFIG.CELL_SIZE + CONFIG.CELL_SIZE / 2;
                    this.particleSystem.emit(x, y, CONFIG.COLORS[item.type], 15);
                });
                this.audioManager.playSound('match');
            }

            this.updateHUD();
            this.checkGameEnd();
        } else {
            // Invalid move
            this.audioManager.playSound('button');
        }

        await this.delay(300);
        this.grid.isAnimating = false;

        // Start hint timer
        this.startHintTimer();
    }

    applyBooster(row, col) {
        const boosterType = this.activeBooster;
        this.activeBooster = null;

        // Remove active state from all booster buttons
        document.querySelectorAll('.booster').forEach(btn => {
            btn.style.border = 'none';
        });

        if (GAME_STATE.boosters[boosterType] <= 0) {
            return;
        }

        GAME_STATE.boosters[boosterType]--;
        this.storageManager.updateBooster(boosterType, -1);
        this.updateBoosterUI();

        switch (boosterType) {
            case 'hammer':
                // Remove single item
                const item = this.grid.getCell(row, col);
                if (item) {
                    const x = CONFIG.GRID_PADDING + col * CONFIG.CELL_SIZE + CONFIG.CELL_SIZE / 2;
                    const y = CONFIG.GRID_PADDING + row * CONFIG.CELL_SIZE + CONFIG.CELL_SIZE / 2;
                    this.particleSystem.emit(x, y, CONFIG.COLORS[item.type], 20);
                    this.grid.setCell(row, col, null);
                    this.grid.applyGravity();
                    this.grid.fillEmptyCells();
                    this.audioManager.playSound('special');
                }
                break;

            case 'shuffle':
                // Shuffle board
                this.grid.shuffle();
                this.audioManager.playSound('special');
                break;

            case 'bomb':
                // Explode 3x3 area
                for (let dr = -1; dr <= 1; dr++) {
                    for (let dc = -1; dc <= 1; dc++) {
                        const r = row + dr;
                        const c = col + dc;
                        const item = this.grid.getCell(r, c);
                        if (item) {
                            const x = CONFIG.GRID_PADDING + c * CONFIG.CELL_SIZE + CONFIG.CELL_SIZE / 2;
                            const y = CONFIG.GRID_PADDING + r * CONFIG.CELL_SIZE + CONFIG.CELL_SIZE / 2;
                            this.particleSystem.emit(x, y, CONFIG.COLORS[item.type], 15);
                            this.grid.setCell(r, c, null);
                        }
                    }
                }
                this.grid.applyGravity();
                this.grid.fillEmptyCells();
                this.audioManager.playSound('special');
                GAME_STATE.score += CONFIG.SCORE.SPECIAL_ITEM_BONUS;
                this.updateHUD();
                break;
        }
    }

    showComboText(combo) {
        const x = this.canvas.width / 2;
        const y = this.canvas.height / 2;
        this.floatingTextSystem.add(`COMBO x${combo}!`, x, y);
    }

    startHintTimer() {
        this.clearHint();
        this.hintTimeout = setTimeout(() => {
            this.showHint();
        }, 5000);
    }

    showHint() {
        this.hintCells = this.matchProcessor.findHint();
    }

    clearHint() {
        if (this.hintTimeout) {
            clearTimeout(this.hintTimeout);
            this.hintTimeout = null;
        }
        this.hintCells = [];
    }

    updateHUD() {
        document.getElementById('current-level').textContent = GAME_STATE.currentLevel;
        document.getElementById('score').textContent = GAME_STATE.score;
        document.getElementById('target-score').textContent = GAME_STATE.targetScore;
        document.getElementById('moves').textContent = GAME_STATE.moves;
    }

    updateBoosterUI() {
        document.getElementById('hammer-count').textContent = GAME_STATE.boosters.hammer;
        document.getElementById('shuffle-count').textContent = GAME_STATE.boosters.shuffle;
        document.getElementById('bomb-count').textContent = GAME_STATE.boosters.bomb;
    }

    checkGameEnd() {
        if (GAME_STATE.score >= GAME_STATE.targetScore) {
            this.endLevel(true);
        } else if (GAME_STATE.moves <= 0) {
            if (!this.grid.hasPossibleMoves()) {
                this.endLevel(false);
            } else {
                this.endLevel(false);
            }
        }
    }

    endLevel(victory) {
        this.isPlaying = false;
        this.clearHint();

        if (victory) {
            const stars = this.levelManager.calculateStars(GAME_STATE.score, GAME_STATE.targetScore);
            const moveBonus = GAME_STATE.moves * CONFIG.SCORE.MOVE_BONUS;
            const finalScore = GAME_STATE.score + moveBonus;

            // Save progress
            this.storageManager.saveLevelProgress(GAME_STATE.currentLevel, stars, finalScore);

            // Show victory screen
            document.getElementById('final-score').textContent = finalScore;
            document.getElementById('bonus-score').textContent = moveBonus;
            this.showStars(stars);
            this.showScreen('victory-screen');

            this.audioManager.playSound('victory');
        } else {
            // Show defeat screen
            document.getElementById('defeat-score').textContent = GAME_STATE.score;
            document.getElementById('defeat-target').textContent = GAME_STATE.targetScore;
            this.showScreen('defeat-screen');

            this.audioManager.playSound('defeat');
        }
    }

    showStars(count) {
        const starsContainer = document.getElementById('stars');
        starsContainer.innerHTML = '';

        for (let i = 0; i < 3; i++) {
            const star = document.createElement('span');
            star.className = i < count ? 'star filled' : 'star empty';
            star.textContent = '⭐';
            starsContainer.appendChild(star);
        }
    }

    // UI Navigation
    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
        document.getElementById(screenId).classList.add('active');
    }

    showMenu() {
        this.showScreen('main-menu');
        this.isPlaying = false;
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
    }

    showLevels() {
        this.audioManager.playSound('button');
        this.renderLevelSelect();
        this.showScreen('level-select');
    }

    renderLevelSelect() {
        const levelGrid = document.getElementById('level-grid');
        levelGrid.innerHTML = '';

        for (let i = 1; i <= this.levelManager.getTotalLevels(); i++) {
            const btn = document.createElement('button');
            btn.className = 'level-button';
            btn.textContent = i;

            const stars = this.levelManager.getLevelStars(i);
            if (stars > 0) {
                btn.classList.add('completed');
                const starsDiv = document.createElement('div');
                starsDiv.className = 'level-stars';
                starsDiv.textContent = '⭐'.repeat(stars);
                btn.appendChild(starsDiv);
            }

            if (!this.levelManager.isLevelUnlocked(i)) {
                btn.classList.add('locked');
                btn.textContent = '🔒';
                btn.disabled = true;
            } else {
                btn.onclick = () => this.startLevel(i);
            }

            levelGrid.appendChild(btn);
        }
    }

    showSettings() {
        this.audioManager.playSound('button');
        this.showScreen('settings-screen');
    }

    closeSettings() {
        this.audioManager.playSound('button');
        this.showMenu();
    }

    startGame() {
        this.audioManager.playSound('button');
        this.startLevel(GAME_STATE.currentLevel);
    }

    startLevel(levelNumber) {
        this.audioManager.playSound('button');

        const levelData = this.levelManager.getLevel(levelNumber);
        if (!levelData) return;

        // Set level state
        GAME_STATE.currentLevel = levelNumber;
        GAME_STATE.score = 0;
        GAME_STATE.targetScore = levelData.targetScore;
        GAME_STATE.maxMoves = levelData.maxMoves;
        GAME_STATE.moves = levelData.maxMoves;

        // Initialize game
        this.grid = new Grid();
        this.matchProcessor = new MatchProcessor(this.grid);
        this.particleSystem.clear();
        this.floatingTextSystem.clear();
        this.selectedCell = null;
        this.activeBooster = null;

        // Update UI
        this.updateHUD();
        this.updateBoosterUI();

        // Set background
        this.canvas.style.background = levelData.background;

        // Start game
        this.isPlaying = true;
        this.isPaused = false;
        this.showScreen('game-screen');

        // Start game loop
        this.startGameLoop();

        // Start hint timer
        this.startHintTimer();
    }

    startGameLoop() {
        const gameLoop = (currentTime) => {
            if (!this.isPlaying) return;

            const deltaTime = currentTime - this.lastTime;
            this.lastTime = currentTime;

            this.update(deltaTime);
            this.render();

            this.animationFrame = requestAnimationFrame(gameLoop);
        };

        this.lastTime = performance.now();
        this.animationFrame = requestAnimationFrame(gameLoop);
    }

    update(deltaTime) {
        if (this.isPaused) return;

        // Update grid items
        for (let row = 0; row < CONFIG.GRID_SIZE; row++) {
            for (let col = 0; col < CONFIG.GRID_SIZE; col++) {
                this.grid.getCell(row, col)?.update(deltaTime);
            }
        }

        // Update particles
        this.particleSystem.update();

        // Update floating text
        this.floatingTextSystem.update();
    }

    render() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const offsetX = CONFIG.GRID_PADDING;
        const offsetY = CONFIG.GRID_PADDING;

        // Draw grid background
        this.drawGridBackground(offsetX, offsetY);

        // Draw items
        for (let row = 0; row < CONFIG.GRID_SIZE; row++) {
            for (let col = 0; col < CONFIG.GRID_SIZE; col++) {
                const item = this.grid.getCell(row, col);
                if (item) {
                    item.draw(this.ctx, offsetX, offsetY);
                }
            }
        }

        // Draw selection highlight
        if (this.selectedCell) {
            this.drawSelection(this.selectedCell.row, this.selectedCell.col, offsetX, offsetY);
        }

        // Draw hint
        if (this.hintCells.length > 0) {
            this.hintCells.forEach(cell => {
                this.drawHint(cell.row, cell.col, offsetX, offsetY);
            });
        }

        // Draw particles
        this.particleSystem.draw(this.ctx);

        // Draw floating text
        this.floatingTextSystem.draw(this.ctx);
    }

    drawGridBackground(offsetX, offsetY) {
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        this.ctx.lineWidth = 2;

        for (let row = 0; row < CONFIG.GRID_SIZE; row++) {
            for (let col = 0; col < CONFIG.GRID_SIZE; col++) {
                const x = offsetX + col * CONFIG.CELL_SIZE;
                const y = offsetY + row * CONFIG.CELL_SIZE;

                this.ctx.fillRect(x, y, CONFIG.CELL_SIZE, CONFIG.CELL_SIZE);
                this.ctx.strokeRect(x, y, CONFIG.CELL_SIZE, CONFIG.CELL_SIZE);
            }
        }
    }

    drawSelection(row, col, offsetX, offsetY) {
        const x = offsetX + col * CONFIG.CELL_SIZE;
        const y = offsetY + row * CONFIG.CELL_SIZE;

        this.ctx.strokeStyle = '#FFD700';
        this.ctx.lineWidth = 4;
        this.ctx.strokeRect(x + 2, y + 2, CONFIG.CELL_SIZE - 4, CONFIG.CELL_SIZE - 4);
    }

    drawHint(row, col, offsetX, offsetY) {
        const x = offsetX + col * CONFIG.CELL_SIZE;
        const y = offsetY + row * CONFIG.CELL_SIZE;

        const time = Date.now() / 500;
        const alpha = Math.sin(time) * 0.3 + 0.5;

        this.ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        this.ctx.lineWidth = 3;
        this.ctx.strokeRect(x + 2, y + 2, CONFIG.CELL_SIZE - 4, CONFIG.CELL_SIZE - 4);
    }

    // Game Controls
    pauseGame() {
        this.audioManager.playSound('button');
        this.isPaused = true;
        this.clearHint();
        this.showScreen('pause-screen');
    }

    resumeGame() {
        this.audioManager.playSound('button');
        this.isPaused = false;
        this.showScreen('game-screen');
        this.startHintTimer();
    }

    restartLevel() {
        this.audioManager.playSound('button');
        this.startLevel(GAME_STATE.currentLevel);
    }

    quitToMenu() {
        this.audioManager.playSound('button');
        this.showMenu();
    }

    nextLevel() {
        this.audioManager.playSound('button');
        const nextLevel = GAME_STATE.currentLevel + 1;
        if (this.levelManager.isLevelUnlocked(nextLevel) && nextLevel <= this.levelManager.getTotalLevels()) {
            this.startLevel(nextLevel);
        } else {
            this.showMenu();
        }
    }

    replayLevel() {
        this.audioManager.playSound('button');
        this.startLevel(GAME_STATE.currentLevel);
    }

    activateBooster(type) {
        this.audioManager.playSound('button');

        if (GAME_STATE.boosters[type] <= 0) {
            alert('Booster habis! Kumpulkan koin untuk membeli lebih banyak.');
            return;
        }

        this.activeBooster = type;

        // Highlight active booster
        document.querySelectorAll('.booster').forEach(btn => {
            btn.style.border = 'none';
        });
        event.target.closest('.booster').style.border = '3px solid #FFD700';
    }

    watchAd() {
        // Simulate watching ad
        alert('Fitur iklan akan tersedia di versi produksi!');
        GAME_STATE.moves += 5;
        this.updateHUD();
        this.resumeGame();
    }

    // Settings
    toggleMusic() {
        this.audioManager.toggleMusic();
        GAME_STATE.settings.musicEnabled = this.audioManager.musicEnabled;
        this.storageManager.saveGame();
    }

    toggleSFX() {
        this.audioManager.toggleSFX();
        GAME_STATE.settings.sfxEnabled = this.audioManager.sfxEnabled;
        this.storageManager.saveGame();
    }

    toggleColorblind() {
        GAME_STATE.settings.colorblindMode = document.getElementById('colorblind-toggle').checked;
        if (GAME_STATE.settings.colorblindMode) {
            document.body.classList.add('colorblind-mode');
        } else {
            document.body.classList.remove('colorblind-mode');
        }
        this.storageManager.saveGame();
    }

    changeLanguage() {
        const lang = document.getElementById('language-select').value;
        GAME_STATE.settings.language = lang;
        this.storageManager.saveGame();
        // In production, update all UI text
    }

    applySavedSettings() {
        document.getElementById('music-toggle').checked = GAME_STATE.settings.musicEnabled;
        document.getElementById('sfx-toggle').checked = GAME_STATE.settings.sfxEnabled;
        document.getElementById('colorblind-toggle').checked = GAME_STATE.settings.colorblindMode;
        document.getElementById('language-select').value = GAME_STATE.settings.language;

        this.audioManager.setMusicEnabled(GAME_STATE.settings.musicEnabled);
        this.audioManager.setSFXEnabled(GAME_STATE.settings.sfxEnabled);

        if (GAME_STATE.settings.colorblindMode) {
            document.body.classList.add('colorblind-mode');
        }
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
