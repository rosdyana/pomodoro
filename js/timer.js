/**
 * Timer Module
 * Handles timer logic with Web Worker for accurate background timing
 */

const Timer = {
    worker: null,
    state: {
        sessionType: 'work',
        remaining: 25 * 60,
        isRunning: false,
        currentRound: 1,
        currentTask: ''
    },
    settings: null,
    callbacks: {
        onTick: null,
        onComplete: null,
        onStateChange: null
    },

    /**
     * Initialize timer
     */
    init() {
        this.settings = Storage.getSettings();
        this.state = Storage.getState();
        
        // Update remaining based on settings if it's the default
        if (this.state.remaining === 25 * 60 && this.state.sessionType === 'work') {
            this.state.remaining = this.settings.workDuration * 60;
        }
        
        this.createWorker();
    },

    /**
     * Create Web Worker for background timing
     */
    createWorker() {
        // Create worker from inline code (no separate file needed)
        const workerCode = `
            let interval = null;
            let remaining = 0;

            self.onmessage = function(e) {
                const { command, value } = e.data;
                
                switch (command) {
                    case 'start':
                        remaining = value;
                        if (interval) clearInterval(interval);
                        interval = setInterval(() => {
                            remaining--;
                            self.postMessage({ type: 'tick', remaining });
                            if (remaining <= 0) {
                                clearInterval(interval);
                                interval = null;
                                self.postMessage({ type: 'complete' });
                            }
                        }, 1000);
                        break;
                        
                    case 'pause':
                        if (interval) {
                            clearInterval(interval);
                            interval = null;
                        }
                        break;
                        
                    case 'reset':
                        if (interval) {
                            clearInterval(interval);
                            interval = null;
                        }
                        remaining = value;
                        self.postMessage({ type: 'tick', remaining });
                        break;
                        
                    case 'sync':
                        remaining = value;
                        break;
                }
            };
        `;

        const blob = new Blob([workerCode], { type: 'application/javascript' });
        this.worker = new Worker(URL.createObjectURL(blob));
        
        this.worker.onmessage = (e) => {
            const { type, remaining } = e.data;
            
            if (type === 'tick') {
                this.state.remaining = remaining;
                this.saveState();
                if (this.callbacks.onTick) {
                    this.callbacks.onTick(this.state);
                }
            } else if (type === 'complete') {
                this.handleComplete();
            }
        };
    },

    /**
     * Register callbacks
     */
    on(event, callback) {
        if (this.callbacks.hasOwnProperty(event)) {
            this.callbacks[event] = callback;
        }
    },

    /**
     * Start timer
     */
    start() {
        if (this.state.remaining <= 0) {
            this.reset();
        }
        
        this.state.isRunning = true;
        this.saveState();
        this.worker.postMessage({ command: 'start', value: this.state.remaining });
        
        if (this.callbacks.onStateChange) {
            this.callbacks.onStateChange(this.state);
        }
    },

    /**
     * Pause timer
     */
    pause() {
        this.state.isRunning = false;
        this.saveState();
        this.worker.postMessage({ command: 'pause' });
        
        if (this.callbacks.onStateChange) {
            this.callbacks.onStateChange(this.state);
        }
    },

    /**
     * Toggle start/pause
     */
    toggle() {
        if (this.state.isRunning) {
            this.pause();
        } else {
            this.start();
        }
    },

    /**
     * Reset current session
     */
    reset() {
        this.state.remaining = this.getDuration(this.state.sessionType);
        this.state.isRunning = false;
        this.saveState();
        this.worker.postMessage({ command: 'reset', value: this.state.remaining });
        
        if (this.callbacks.onStateChange) {
            this.callbacks.onStateChange(this.state);
        }
        if (this.callbacks.onTick) {
            this.callbacks.onTick(this.state);
        }
    },

    /**
     * Skip to next session
     */
    skip() {
        this.moveToNextSession();
    },

    /**
     * Handle timer completion
     */
    handleComplete() {
        this.state.isRunning = false;
        
        // Play notification
        Notifications.fullAlert(this.state.sessionType);
        
        // Record completed work session
        if (this.state.sessionType === 'work') {
            Storage.recordSession(
                this.state.currentTask,
                this.settings.workDuration
            );
        }
        
        if (this.callbacks.onComplete) {
            this.callbacks.onComplete(this.state);
        }
        
        // Move to next session
        this.moveToNextSession();
        
        // Auto-start if enabled
        const settings = Storage.getSettings();
        if (this.state.sessionType === 'work' && settings.autoStartPomodoros) {
            setTimeout(() => this.start(), 1000);
        } else if (this.state.sessionType !== 'work' && settings.autoStartBreaks) {
            setTimeout(() => this.start(), 1000);
        }
    },

    /**
     * Move to next session
     */
    moveToNextSession() {
        if (this.state.sessionType === 'work') {
            // Check if it's time for a long break
            if (this.state.currentRound >= this.settings.roundsUntilLongBreak) {
                this.state.sessionType = 'longBreak';
                this.state.currentRound = 0;
            } else {
                this.state.sessionType = 'shortBreak';
            }
        } else {
            // After any break, go back to work
            this.state.sessionType = 'work';
            if (this.state.sessionType === 'work') {
                this.state.currentRound++;
            }
        }
        
        this.state.remaining = this.getDuration(this.state.sessionType);
        this.saveState();
        this.worker.postMessage({ command: 'reset', value: this.state.remaining });
        
        if (this.callbacks.onStateChange) {
            this.callbacks.onStateChange(this.state);
        }
        if (this.callbacks.onTick) {
            this.callbacks.onTick(this.state);
        }
    },

    /**
     * Set session type
     */
    setSessionType(type) {
        if (['work', 'shortBreak', 'longBreak'].includes(type)) {
            this.state.sessionType = type;
            this.state.remaining = this.getDuration(type);
            this.state.isRunning = false;
            this.saveState();
            this.worker.postMessage({ command: 'reset', value: this.state.remaining });
            
            if (this.callbacks.onStateChange) {
                this.callbacks.onStateChange(this.state);
            }
            if (this.callbacks.onTick) {
                this.callbacks.onTick(this.state);
            }
        }
    },

    /**
     * Set current task
     */
    setTask(task) {
        this.state.currentTask = task;
        this.saveState();
    },

    /**
     * Get duration for session type
     */
    getDuration(type) {
        this.settings = Storage.getSettings();
        switch (type) {
            case 'work':
                return this.settings.workDuration * 60;
            case 'shortBreak':
                return this.settings.shortBreakDuration * 60;
            case 'longBreak':
                return this.settings.longBreakDuration * 60;
            default:
                return 25 * 60;
        }
    },

    /**
     * Get formatted time string
     */
    getFormattedTime() {
        const minutes = Math.floor(this.state.remaining / 60);
        const seconds = this.state.remaining % 60;
        return {
            minutes: String(minutes).padStart(2, '0'),
            seconds: String(seconds).padStart(2, '0'),
            display: `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
        };
    },

    /**
     * Get progress percentage (0-100)
     */
    getProgress() {
        const total = this.getDuration(this.state.sessionType);
        return ((total - this.state.remaining) / total) * 100;
    },

    /**
     * Save state to storage
     */
    saveState() {
        Storage.saveState(this.state);
    },

    /**
     * Update settings
     */
    updateSettings() {
        this.settings = Storage.getSettings();
        // If timer is not running, update remaining time
        if (!this.state.isRunning) {
            this.state.remaining = this.getDuration(this.state.sessionType);
            this.worker.postMessage({ command: 'sync', value: this.state.remaining });
            if (this.callbacks.onTick) {
                this.callbacks.onTick(this.state);
            }
        }
    },

    /**
     * Clean up worker
     */
    destroy() {
        if (this.worker) {
            this.worker.terminate();
            this.worker = null;
        }
    }
};
