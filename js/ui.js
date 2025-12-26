/**
 * UI Module
 * Handles DOM manipulation and user interface updates
 */

const UI = {
    elements: {},

    /**
     * Initialize UI
     */
    init() {
        this.cacheElements();
        this.bindEvents();
        this.applyTheme(Storage.getSettings().theme);
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.elements = {
            // Timer elements
            timerMinutes: document.getElementById('timer-minutes'),
            timerSeconds: document.getElementById('timer-seconds'),
            timerSeparator: document.querySelector('.timer-separator'),
            timerRingProgress: document.querySelector('.timer-ring-progress'),
            startBtn: document.getElementById('start-btn'),
            resetBtn: document.getElementById('reset-btn'),
            skipBtn: document.getElementById('skip-btn'),
            playIcon: document.querySelector('.play-icon'),
            pauseIcon: document.querySelector('.pause-icon'),
            sessionTabs: document.querySelectorAll('.session-tab'),
            currentRound: document.getElementById('current-round'),
            totalRounds: document.getElementById('total-rounds'),
            taskInput: document.getElementById('task-input'),
            
            // Navigation
            statsBtn: document.getElementById('stats-btn'),
            settingsBtn: document.getElementById('settings-btn'),
            statsBackBtn: document.getElementById('stats-back-btn'),
            settingsBackBtn: document.getElementById('settings-back-btn'),
            
            // Settings elements
            settingWork: document.getElementById('setting-work'),
            settingShortBreak: document.getElementById('setting-short-break'),
            settingLongBreak: document.getElementById('setting-long-break'),
            settingRounds: document.getElementById('setting-rounds'),
            settingAutoStart: document.getElementById('setting-auto-start'),
            settingAutoStartPomodoro: document.getElementById('setting-auto-start-pomodoro'),
            settingSound: document.getElementById('setting-sound'),
            settingVolume: document.getElementById('setting-volume'),
            settingsVolumeValue: document.getElementById('settings-volume-value'),
            settingsPreviewSound: document.getElementById('settings-preview-sound'),
            settingBrowserNotifications: document.getElementById('setting-browser-notifications'),
            settingFrequency: document.getElementById('setting-frequency'),
            frequencyValue: document.getElementById('frequency-value'),
            settingBeeps: document.getElementById('setting-beeps'),
            themeOptions: document.querySelectorAll('.theme-option'),
            resetOnboardingBtn: document.getElementById('reset-onboarding-btn')
        };
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        const { elements } = this;

        // Timer controls
        elements.startBtn?.addEventListener('click', () => Timer.toggle());
        elements.resetBtn?.addEventListener('click', () => Timer.reset());
        elements.skipBtn?.addEventListener('click', () => Timer.skip());

        // Session tabs
        elements.sessionTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                Timer.setSessionType(tab.dataset.session);
            });
        });

        // Task input
        elements.taskInput?.addEventListener('input', (e) => {
            Timer.setTask(e.target.value);
        });

        // Navigation
        elements.statsBtn?.addEventListener('click', () => Stats.show());
        elements.statsBackBtn?.addEventListener('click', () => Stats.hide());
        elements.settingsBtn?.addEventListener('click', () => this.showSettings());
        elements.settingsBackBtn?.addEventListener('click', () => this.hideSettings());

        // Settings - Timer
        elements.settingWork?.addEventListener('change', (e) => this.updateSetting('workDuration', parseInt(e.target.value)));
        elements.settingShortBreak?.addEventListener('change', (e) => this.updateSetting('shortBreakDuration', parseInt(e.target.value)));
        elements.settingLongBreak?.addEventListener('change', (e) => this.updateSetting('longBreakDuration', parseInt(e.target.value)));
        elements.settingRounds?.addEventListener('change', (e) => this.updateSetting('roundsUntilLongBreak', parseInt(e.target.value)));
        elements.settingAutoStart?.addEventListener('change', (e) => this.updateSetting('autoStartBreaks', e.target.checked));
        elements.settingAutoStartPomodoro?.addEventListener('change', (e) => this.updateSetting('autoStartPomodoros', e.target.checked));

        // Settings - Notifications
        elements.settingSound?.addEventListener('change', (e) => {
            this.updateSetting('sound', e.target.value);
            Notifications.updateSettings({ sound: e.target.value });
        });

        elements.settingVolume?.addEventListener('input', (e) => {
            const volume = parseInt(e.target.value);
            elements.settingsVolumeValue.textContent = `${volume}%`;
            this.updateSetting('volume', volume);
            Notifications.updateSettings({ volume });
        });

        elements.settingsPreviewSound?.addEventListener('click', () => {
            Notifications.playAlert();
        });

        elements.settingBrowserNotifications?.addEventListener('change', async (e) => {
            if (e.target.checked) {
                const granted = await Notifications.requestPermission();
                if (!granted) {
                    e.target.checked = false;
                    alert('Notification permission denied. Please enable it in your browser settings.');
                    return;
                }
            }
            this.updateSetting('browserNotifications', e.target.checked);
        });

        // Settings - Sound customization
        elements.settingFrequency?.addEventListener('input', (e) => {
            const freq = parseInt(e.target.value);
            elements.frequencyValue.textContent = `${freq} Hz`;
            this.updateSetting('frequency', freq);
            Notifications.updateSettings({ frequency: freq });
        });

        elements.settingBeeps?.addEventListener('change', (e) => {
            const beeps = parseInt(e.target.value);
            this.updateSetting('beeps', beeps);
            Notifications.updateSettings({ beeps });
        });

        // Theme options
        elements.themeOptions.forEach(option => {
            option.addEventListener('click', () => {
                elements.themeOptions.forEach(o => o.classList.remove('active'));
                option.classList.add('active');
                this.updateSetting('theme', option.dataset.theme);
                this.applyTheme(option.dataset.theme);
            });
        });

        // Reset onboarding
        elements.resetOnboardingBtn?.addEventListener('click', () => {
            Storage.resetOnboarding();
            location.reload();
        });

        // Handle visibility change for timer accuracy
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                // Page is visible again, sync UI
                this.updateTimerDisplay(Timer.state);
            }
        });
    },

    /**
     * Update a setting and save
     */
    updateSetting(key, value) {
        Storage.updateSettings({ [key]: value });
        Timer.updateSettings();
    },

    /**
     * Show settings screen
     */
    showSettings() {
        const settings = Storage.getSettings();
        
        // Populate settings values
        this.elements.settingWork.value = settings.workDuration;
        this.elements.settingShortBreak.value = settings.shortBreakDuration;
        this.elements.settingLongBreak.value = settings.longBreakDuration;
        this.elements.settingRounds.value = settings.roundsUntilLongBreak;
        this.elements.settingAutoStart.checked = settings.autoStartBreaks;
        this.elements.settingAutoStartPomodoro.checked = settings.autoStartPomodoros;
        this.elements.settingSound.value = settings.sound;
        this.elements.settingVolume.value = settings.volume;
        this.elements.settingsVolumeValue.textContent = `${settings.volume}%`;
        this.elements.settingBrowserNotifications.checked = settings.browserNotifications;
        this.elements.settingFrequency.value = settings.frequency;
        this.elements.frequencyValue.textContent = `${settings.frequency} Hz`;
        this.elements.settingBeeps.value = settings.beeps;

        // Update theme selection
        this.elements.themeOptions.forEach(option => {
            option.classList.toggle('active', option.dataset.theme === settings.theme);
        });

        document.getElementById('timer-screen').classList.add('hidden');
        document.getElementById('settings-screen').classList.remove('hidden');
    },

    /**
     * Hide settings screen
     */
    hideSettings() {
        document.getElementById('settings-screen').classList.add('hidden');
        document.getElementById('timer-screen').classList.remove('hidden');
    },

    /**
     * Update timer display
     */
    updateTimerDisplay(state) {
        const time = Timer.getFormattedTime();
        
        this.elements.timerMinutes.textContent = time.minutes;
        this.elements.timerSeconds.textContent = time.seconds;
        
        // Update document title
        document.title = `${time.display} - Pomodoro Timer`;
        
        // Update progress ring
        this.updateProgressRing(state);
        
        // Update separator animation
        this.elements.timerSeparator.classList.toggle('paused', !state.isRunning);
    },

    /**
     * Update progress ring
     */
    updateProgressRing(state) {
        const progress = Timer.getProgress();
        const circumference = 2 * Math.PI * 90; // r=90
        const offset = circumference - (progress / 100) * circumference;
        
        this.elements.timerRingProgress.style.strokeDashoffset = offset;
        
        // Update color based on session type
        const isBreak = state.sessionType !== 'work';
        this.elements.timerRingProgress.classList.toggle('break', isBreak);
    },

    /**
     * Update play/pause button
     */
    updatePlayPauseButton(isRunning) {
        this.elements.playIcon.classList.toggle('hidden', isRunning);
        this.elements.pauseIcon.classList.toggle('hidden', !isRunning);
    },

    /**
     * Update session tabs
     */
    updateSessionTabs(sessionType) {
        this.elements.sessionTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.session === sessionType);
        });
    },

    /**
     * Update round counter
     */
    updateRoundCounter(currentRound, totalRounds) {
        this.elements.currentRound.textContent = currentRound;
        this.elements.totalRounds.textContent = totalRounds;
    },

    /**
     * Update task input
     */
    updateTaskInput(task) {
        if (this.elements.taskInput.value !== task) {
            this.elements.taskInput.value = task;
        }
    },

    /**
     * Apply theme
     */
    applyTheme(theme) {
        if (theme === 'system') {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            document.documentElement.dataset.theme = prefersDark ? 'dark' : 'light';
        } else {
            document.documentElement.dataset.theme = theme;
        }
    },

    /**
     * Full UI state update
     */
    updateFullState(state) {
        const settings = Storage.getSettings();
        
        this.updateTimerDisplay(state);
        this.updatePlayPauseButton(state.isRunning);
        this.updateSessionTabs(state.sessionType);
        this.updateRoundCounter(state.currentRound, settings.roundsUntilLongBreak);
        this.updateTaskInput(state.currentTask);
    }
};

// Listen for system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    const settings = Storage.getSettings();
    if (settings.theme === 'system') {
        UI.applyTheme('system');
    }
});
