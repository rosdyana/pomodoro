/**
 * Notifications Module
 * Handles audio alerts, visual feedback, and browser notifications
 */

const Notifications = {
    audioContext: null,
    volume: 0.8,
    frequency: 440,
    beeps: 3,
    soundType: 'bell',

    /**
     * Initialize audio context (must be called after user interaction)
     */
    init() {
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        const settings = Storage.getSettings();
        this.volume = settings.volume / 100;
        this.frequency = settings.frequency || 440;
        this.beeps = settings.beeps || 3;
        this.soundType = settings.sound || 'bell';
    },

    /**
     * Update notification settings
     */
    updateSettings(settings) {
        if (settings.volume !== undefined) this.volume = settings.volume / 100;
        if (settings.frequency !== undefined) this.frequency = settings.frequency;
        if (settings.beeps !== undefined) this.beeps = settings.beeps;
        if (settings.sound !== undefined) this.soundType = settings.sound;
    },

    /**
     * Resume audio context if suspended (needed for autoplay policies)
     */
    async resumeAudio() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            await this.audioContext.resume();
        }
    },

    /**
     * Play a tone with Web Audio API
     */
    playTone(frequency, duration, type = 'sine', delay = 0) {
        if (!this.audioContext) this.init();
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        oscillator.type = type;
        oscillator.frequency.value = frequency;
        
        // Envelope for smoother sound
        const now = this.audioContext.currentTime + delay;
        gainNode.gain.setValueAtTime(0, now);
        gainNode.gain.linearRampToValueAtTime(this.volume, now + 0.01);
        gainNode.gain.setValueAtTime(this.volume, now + duration - 0.05);
        gainNode.gain.linearRampToValueAtTime(0, now + duration);
        
        oscillator.start(now);
        oscillator.stop(now + duration);
    },

    /**
     * Play bell sound (two harmonics)
     */
    async playBell() {
        await this.resumeAudio();
        
        for (let i = 0; i < this.beeps; i++) {
            const delay = i * 0.4;
            this.playTone(this.frequency, 0.3, 'sine', delay);
            this.playTone(this.frequency * 2, 0.2, 'sine', delay);
        }
    },

    /**
     * Play chime sound (descending notes)
     */
    async playChime() {
        await this.resumeAudio();
        
        const notes = [this.frequency * 1.5, this.frequency * 1.25, this.frequency];
        notes.forEach((freq, i) => {
            this.playTone(freq, 0.25, 'triangle', i * 0.2);
        });
        
        // Repeat pattern
        if (this.beeps > 1) {
            setTimeout(() => {
                notes.forEach((freq, i) => {
                    this.playTone(freq, 0.25, 'triangle', i * 0.2);
                });
            }, 800);
        }
    },

    /**
     * Play digital sound (square wave beeps)
     */
    async playDigital() {
        await this.resumeAudio();
        
        for (let i = 0; i < this.beeps; i++) {
            this.playTone(this.frequency, 0.15, 'square', i * 0.25);
        }
    },

    /**
     * Play alert based on current sound setting
     */
    async playAlert() {
        switch (this.soundType) {
            case 'chime':
                await this.playChime();
                break;
            case 'digital':
                await this.playDigital();
                break;
            case 'bell':
            default:
                await this.playBell();
                break;
        }
    },

    /**
     * Show visual flash effect
     */
    showFlash() {
        const overlay = document.getElementById('flash-overlay');
        if (overlay) {
            overlay.classList.add('active');
            setTimeout(() => {
                overlay.classList.remove('active');
            }, 500);
        }
    },

    /**
     * Request notification permission
     */
    async requestPermission() {
        if (!('Notification' in window)) {
            console.log('Browser does not support notifications');
            return false;
        }
        
        if (Notification.permission === 'granted') {
            return true;
        }
        
        if (Notification.permission !== 'denied') {
            const permission = await Notification.requestPermission();
            return permission === 'granted';
        }
        
        return false;
    },

    /**
     * Show browser notification
     */
    async showNotification(title, options = {}) {
        const settings = Storage.getSettings();
        if (!settings.browserNotifications) return;
        
        if (!('Notification' in window)) return;
        
        if (Notification.permission === 'granted') {
            const notification = new Notification(title, {
                icon: 'icons/icon-192.png',
                badge: 'icons/icon-192.png',
                vibrate: [200, 100, 200],
                requireInteraction: true,
                ...options
            });
            
            // Auto close after 10 seconds
            setTimeout(() => notification.close(), 10000);
            
            // Focus window on click
            notification.onclick = () => {
                window.focus();
                notification.close();
            };
        }
    },

    /**
     * Vibrate device (mobile)
     */
    vibrate(pattern = [200, 100, 200]) {
        if ('vibrate' in navigator) {
            navigator.vibrate(pattern);
        }
    },

    /**
     * Full alert (sound + visual + notification)
     */
    async fullAlert(sessionType) {
        // Play sound
        await this.playAlert();
        
        // Visual flash
        this.showFlash();
        
        // Vibrate
        this.vibrate();
        
        // Browser notification
        let title, body;
        switch (sessionType) {
            case 'work':
                title = 'Pomodoro Complete!';
                body = 'Great job! Time for a break.';
                break;
            case 'shortBreak':
                title = 'Break Over';
                body = 'Ready to focus again?';
                break;
            case 'longBreak':
                title = 'Long Break Over';
                body = 'Feeling refreshed? Let\'s get back to work!';
                break;
            default:
                title = 'Timer Complete';
                body = 'Your session has ended.';
        }
        
        await this.showNotification(title, { body });
    }
};
