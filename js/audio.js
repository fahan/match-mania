// Audio System
class AudioManager {
    constructor() {
        this.sounds = {};
        this.music = null;
        this.musicEnabled = true;
        this.sfxEnabled = true;
        this.initialized = false;
    }

    async initialize() {
        if (this.initialized) return;

        // Create audio context
        this.context = new (window.AudioContext || window.webkitAudioContext)();

        // Generate simple sound effects using Web Audio API
        this.createSounds();

        this.initialized = true;
    }

    createSounds() {
        // We'll create simple beep sounds for now
        // In production, you'd load actual audio files
        this.sounds = {
            match: this.createBeep(440, 0.1),
            swap: this.createBeep(330, 0.05),
            special: this.createBeep(660, 0.2),
            victory: this.createBeep(880, 0.3),
            defeat: this.createBeep(220, 0.3),
            button: this.createBeep(520, 0.05),
            combo: this.createBeep(550, 0.1)
        };
    }

    createBeep(frequency, duration) {
        return () => {
            if (!this.sfxEnabled || !this.context) return;

            const oscillator = this.context.createOscillator();
            const gainNode = this.context.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.context.destination);

            oscillator.frequency.value = frequency;
            oscillator.type = 'sine';

            gainNode.gain.setValueAtTime(CONFIG.AUDIO.SFX_VOLUME, this.context.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + duration);

            oscillator.start(this.context.currentTime);
            oscillator.stop(this.context.currentTime + duration);
        };
    }

    playSound(soundName) {
        if (!this.sfxEnabled || !this.sounds[soundName]) return;

        try {
            this.sounds[soundName]();
        } catch (error) {
            console.warn('Failed to play sound:', soundName, error);
        }
    }

    playMusic() {
        if (!this.musicEnabled || !this.context) return;

        // Simple background music using oscillators
        // In production, you'd load an actual music file
        this.stopMusic();

        const oscillator = this.context.createOscillator();
        const gainNode = this.context.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(this.context.destination);

        oscillator.frequency.value = 440;
        oscillator.type = 'sine';
        gainNode.gain.value = CONFIG.AUDIO.MUSIC_VOLUME * 0.3;

        oscillator.start();
        this.music = { oscillator, gainNode };
    }

    stopMusic() {
        if (this.music) {
            try {
                this.music.oscillator.stop();
            } catch (error) {
                // Already stopped
            }
            this.music = null;
        }
    }

    toggleMusic() {
        this.musicEnabled = !this.musicEnabled;
        if (this.musicEnabled) {
            this.playMusic();
        } else {
            this.stopMusic();
        }
    }

    toggleSFX() {
        this.sfxEnabled = !this.sfxEnabled;
    }

    setMusicEnabled(enabled) {
        this.musicEnabled = enabled;
        if (enabled) {
            this.playMusic();
        } else {
            this.stopMusic();
        }
    }

    setSFXEnabled(enabled) {
        this.sfxEnabled = enabled;
    }
}
