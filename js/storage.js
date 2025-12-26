/**
 * Storage Module
 * Handles localStorage operations for settings, stats, and state persistence
 */

const Storage = {
    KEYS: {
        SETTINGS: 'pomodoro_settings',
        STATS: 'pomodoro_stats',
        STATE: 'pomodoro_state',
        ONBOARDING: 'pomodoro_onboarding_complete'
    },

    // Default settings
    defaultSettings: {
        workDuration: 25,
        shortBreakDuration: 5,
        longBreakDuration: 15,
        roundsUntilLongBreak: 4,
        theme: 'system',
        sound: 'bell',
        volume: 80,
        browserNotifications: true,
        autoStartBreaks: false,
        autoStartPomodoros: false,
        frequency: 440,
        beeps: 3
    },

    // Default stats
    defaultStats: {
        sessions: [],
        dailyPomodoros: {},
        totalPomodoros: 0,
        totalFocusMinutes: 0,
        streak: 0,
        lastActiveDate: null
    },

    // Default timer state
    defaultState: {
        sessionType: 'work',
        remaining: 25 * 60,
        isRunning: false,
        currentRound: 1,
        currentTask: ''
    },

    /**
     * Get settings from storage
     */
    getSettings() {
        try {
            const stored = localStorage.getItem(this.KEYS.SETTINGS);
            if (stored) {
                return { ...this.defaultSettings, ...JSON.parse(stored) };
            }
        } catch (e) {
            console.error('Error reading settings:', e);
        }
        return { ...this.defaultSettings };
    },

    /**
     * Save settings to storage
     */
    saveSettings(settings) {
        try {
            localStorage.setItem(this.KEYS.SETTINGS, JSON.stringify(settings));
            return true;
        } catch (e) {
            console.error('Error saving settings:', e);
            return false;
        }
    },

    /**
     * Update specific setting(s)
     */
    updateSettings(updates) {
        const current = this.getSettings();
        const newSettings = { ...current, ...updates };
        return this.saveSettings(newSettings);
    },

    /**
     * Get stats from storage
     */
    getStats() {
        try {
            const stored = localStorage.getItem(this.KEYS.STATS);
            if (stored) {
                return { ...this.defaultStats, ...JSON.parse(stored) };
            }
        } catch (e) {
            console.error('Error reading stats:', e);
        }
        return { ...this.defaultStats };
    },

    /**
     * Save stats to storage
     */
    saveStats(stats) {
        try {
            localStorage.setItem(this.KEYS.STATS, JSON.stringify(stats));
            return true;
        } catch (e) {
            console.error('Error saving stats:', e);
            return false;
        }
    },

    /**
     * Record a completed pomodoro session
     */
    recordSession(task, duration) {
        const stats = this.getStats();
        const now = new Date();
        const today = now.toISOString().split('T')[0];

        // Add session to history
        const session = {
            id: Date.now(),
            task: task || 'Focus session',
            duration: duration,
            completedAt: now.toISOString()
        };
        
        stats.sessions.unshift(session);
        
        // Keep only last 100 sessions
        if (stats.sessions.length > 100) {
            stats.sessions = stats.sessions.slice(0, 100);
        }

        // Update daily count
        if (!stats.dailyPomodoros[today]) {
            stats.dailyPomodoros[today] = 0;
        }
        stats.dailyPomodoros[today]++;

        // Update totals
        stats.totalPomodoros++;
        stats.totalFocusMinutes += duration;

        // Update streak
        this.updateStreak(stats, today);

        return this.saveStats(stats);
    },

    /**
     * Update streak count
     */
    updateStreak(stats, today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (stats.lastActiveDate === today) {
            // Already active today, no change
        } else if (stats.lastActiveDate === yesterdayStr) {
            // Consecutive day, increment streak
            stats.streak++;
        } else if (stats.lastActiveDate !== today) {
            // Streak broken or first day
            stats.streak = 1;
        }
        
        stats.lastActiveDate = today;
    },

    /**
     * Get today's pomodoro count
     */
    getTodayCount() {
        const stats = this.getStats();
        const today = new Date().toISOString().split('T')[0];
        return stats.dailyPomodoros[today] || 0;
    },

    /**
     * Get this week's pomodoro data
     */
    getWeekData() {
        const stats = this.getStats();
        const weekData = {};
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        
        // Get dates for the current week
        const today = new Date();
        const dayOfWeek = today.getDay();
        
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() - dayOfWeek + i);
            const dateStr = date.toISOString().split('T')[0];
            weekData[days[i]] = stats.dailyPomodoros[dateStr] || 0;
        }
        
        return weekData;
    },

    /**
     * Get timer state
     */
    getState() {
        try {
            const stored = localStorage.getItem(this.KEYS.STATE);
            if (stored) {
                const state = JSON.parse(stored);
                // Always return as not running (user needs to explicitly start)
                return { ...this.defaultState, ...state, isRunning: false };
            }
        } catch (e) {
            console.error('Error reading state:', e);
        }
        return { ...this.defaultState };
    },

    /**
     * Save timer state
     */
    saveState(state) {
        try {
            localStorage.setItem(this.KEYS.STATE, JSON.stringify(state));
            return true;
        } catch (e) {
            console.error('Error saving state:', e);
            return false;
        }
    },

    /**
     * Check if onboarding is complete
     */
    isOnboardingComplete() {
        return localStorage.getItem(this.KEYS.ONBOARDING) === 'true';
    },

    /**
     * Mark onboarding as complete
     */
    completeOnboarding() {
        localStorage.setItem(this.KEYS.ONBOARDING, 'true');
    },

    /**
     * Reset onboarding
     */
    resetOnboarding() {
        localStorage.removeItem(this.KEYS.ONBOARDING);
    },

    /**
     * Clear all stats
     */
    clearStats() {
        return this.saveStats(this.defaultStats);
    },

    /**
     * Clear all data
     */
    clearAll() {
        try {
            Object.values(this.KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (e) {
            console.error('Error clearing data:', e);
            return false;
        }
    }
};
