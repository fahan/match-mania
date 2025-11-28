// Main Entry Point
let game;

// Initialize game when DOM is ready
window.addEventListener('DOMContentLoaded', async () => {
    try {
        // Create game instance
        game = new Game();

        // Initialize game
        await game.initialize();

        console.log('🎮 Match Mania initialized successfully!');
        console.log(`Version: ${CONFIG.VERSION}`);
        console.log(`Total Levels: ${game.levelManager.getTotalLevels()}`);
        console.log(`Unlocked Levels: ${GAME_STATE.unlockedLevels}`);
        console.log(`Total Coins: ${GAME_STATE.totalCoins}`);

        // Add PWA support
        if ('serviceWorker' in navigator) {
            try {
                // We'll create the service worker later
                // await navigator.serviceWorker.register('/sw.js');
                // console.log('Service Worker registered');
            } catch (error) {
                console.log('Service Worker registration failed:', error);
            }
        }

        // Handle visibility change (pause game when tab is hidden)
        document.addEventListener('visibilitychange', () => {
            if (document.hidden && game.isPlaying && !game.isPaused) {
                game.pauseGame();
            }
        });

        // Prevent accidental page close during gameplay
        window.addEventListener('beforeunload', (e) => {
            if (game.isPlaying && !game.isPaused) {
                e.preventDefault();
                e.returnValue = '';
                return '';
            }
        });

    } catch (error) {
        console.error('Failed to initialize game:', error);
        alert('Gagal memuat game. Silakan refresh halaman.');
    }
});

// Handle window resize
window.addEventListener('resize', () => {
    if (game && game.canvas) {
        // Maintain aspect ratio
        const container = document.getElementById('canvas-container');
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        const canvasSize = Math.min(containerWidth, containerHeight) - 20;

        // Scale canvas to fit
        const scale = canvasSize / game.canvas.width;
        game.canvas.style.transform = `scale(${scale})`;
        game.canvas.style.transformOrigin = 'center center';
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (!game) return;

    switch (e.key) {
        case 'Escape':
            if (game.isPlaying && !game.isPaused) {
                game.pauseGame();
            }
            break;

        case 'r':
        case 'R':
            if (game.isPlaying && (game.isPaused || e.ctrlKey)) {
                game.restartLevel();
            }
            break;

        case 'h':
        case 'H':
            if (game.isPlaying && !game.isPaused) {
                game.showHint();
            }
            break;

        case 'm':
        case 'M':
            if (e.ctrlKey) {
                game.toggleMusic();
            }
            break;
    }
});

// Debug mode (only in development)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.debugGame = {
        unlockAllLevels: () => {
            GAME_STATE.unlockedLevels = game.levelManager.getTotalLevels();
            game.storageManager.saveGame();
            console.log('All levels unlocked!');
        },
        addCoins: (amount = 1000) => {
            game.storageManager.addCoins(amount);
            console.log(`Added ${amount} coins!`);
        },
        addBoosters: () => {
            GAME_STATE.boosters.hammer += 10;
            GAME_STATE.boosters.shuffle += 10;
            GAME_STATE.boosters.bomb += 10;
            game.storageManager.saveGame();
            game.updateBoosterUI();
            console.log('Added 10 of each booster!');
        },
        skipLevel: () => {
            if (game.isPlaying) {
                GAME_STATE.score = GAME_STATE.targetScore * 1.5;
                game.checkGameEnd();
                console.log('Level completed!');
            }
        },
        resetProgress: () => {
            if (confirm('Reset all progress?')) {
                game.storageManager.clearSave();
                window.location.reload();
            }
        }
    };

    console.log('🔧 Debug mode enabled!');
    console.log('Available commands:');
    console.log('  debugGame.unlockAllLevels() - Unlock all levels');
    console.log('  debugGame.addCoins(amount) - Add coins');
    console.log('  debugGame.addBoosters() - Add boosters');
    console.log('  debugGame.skipLevel() - Complete current level');
    console.log('  debugGame.resetProgress() - Reset all progress');
}

// Export game instance for debugging
window.game = game;
