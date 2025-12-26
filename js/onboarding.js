/**
 * Onboarding Module
 * Handles the onboarding flow for new users
 */

const Onboarding = {
    currentPage: 1,
    totalPages: 4,
    settings: {},

    /**
     * Initialize onboarding
     */
    init() {
        // Set default settings
        this.settings = { ...Storage.defaultSettings };
        
        this.bindEvents();
        this.updateVolumeDisplay();
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Navigation buttons
        document.querySelectorAll('[data-next]').forEach(btn => {
            btn.addEventListener('click', () => {
                const nextPage = parseInt(btn.dataset.next);
                this.goToPage(nextPage);
            });
        });

        document.querySelectorAll('[data-prev]').forEach(btn => {
            btn.addEventListener('click', () => {
                const prevPage = parseInt(btn.dataset.prev);
                this.goToPage(prevPage);
            });
        });

        // Finish button
        const finishBtn = document.getElementById('finish-onboarding');
        if (finishBtn) {
            finishBtn.addEventListener('click', () => this.complete());
        }

        // Theme buttons
        document.querySelectorAll('.onboard-page .theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.onboard-page .theme-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.settings.theme = btn.dataset.theme;
                UI.applyTheme(this.settings.theme);
            });
        });

        // Sound buttons
        document.querySelectorAll('.sound-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.sound-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.settings.sound = btn.dataset.sound;
            });
        });

        // Volume slider
        const volumeSlider = document.getElementById('setup-volume');
        if (volumeSlider) {
            volumeSlider.addEventListener('input', (e) => {
                this.settings.volume = parseInt(e.target.value);
                this.updateVolumeDisplay();
            });
        }

        // Preview sound button
        const previewBtn = document.getElementById('preview-sound');
        if (previewBtn) {
            previewBtn.addEventListener('click', () => this.previewSound());
        }

        // Input fields
        const inputs = {
            'setup-work': 'workDuration',
            'setup-short-break': 'shortBreakDuration',
            'setup-long-break': 'longBreakDuration',
            'setup-rounds': 'roundsUntilLongBreak'
        };

        Object.entries(inputs).forEach(([id, key]) => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('change', (e) => {
                    this.settings[key] = parseInt(e.target.value);
                });
            }
        });

        // Notifications toggle
        const notificationsToggle = document.getElementById('setup-notifications');
        if (notificationsToggle) {
            notificationsToggle.addEventListener('change', (e) => {
                this.settings.browserNotifications = e.target.checked;
            });
        }
    },

    /**
     * Go to specific page
     */
    goToPage(pageNum) {
        if (pageNum < 1 || pageNum > this.totalPages) return;

        // Hide current page
        const currentPageEl = document.querySelector(`.onboard-page[data-page="${this.currentPage}"]`);
        if (currentPageEl) {
            currentPageEl.classList.remove('active');
        }

        // Show new page
        this.currentPage = pageNum;
        const newPageEl = document.querySelector(`.onboard-page[data-page="${this.currentPage}"]`);
        if (newPageEl) {
            newPageEl.classList.add('active');
        }

        // Update dots
        this.updateDots();
    },

    /**
     * Update dot indicators
     */
    updateDots() {
        const currentPageEl = document.querySelector(`.onboard-page[data-page="${this.currentPage}"]`);
        if (!currentPageEl) return;

        const dots = currentPageEl.querySelectorAll('.dot');
        dots.forEach((dot, index) => {
            dot.classList.toggle('active', index === this.currentPage - 1);
        });
    },

    /**
     * Update volume display
     */
    updateVolumeDisplay() {
        const display = document.getElementById('volume-value');
        if (display) {
            display.textContent = `${this.settings.volume}%`;
        }
    },

    /**
     * Preview current sound
     */
    async previewSound() {
        Notifications.init();
        Notifications.updateSettings({
            sound: this.settings.sound,
            volume: this.settings.volume
        });
        await Notifications.playAlert();
    },

    /**
     * Complete onboarding
     */
    async complete() {
        // Save settings
        Storage.saveSettings(this.settings);
        
        // Mark onboarding as complete
        Storage.completeOnboarding();

        // Request notification permission if enabled
        if (this.settings.browserNotifications) {
            await Notifications.requestPermission();
        }

        // Initialize notifications with saved settings
        Notifications.init();

        // Hide onboarding, show timer
        document.getElementById('onboarding').classList.add('hidden');
        document.getElementById('timer-screen').classList.remove('hidden');

        // Initialize the main app
        App.initTimer();
    },

    /**
     * Check if should show onboarding
     */
    shouldShow() {
        return !Storage.isOnboardingComplete();
    },

    /**
     * Show onboarding screen
     */
    show() {
        document.getElementById('onboarding').classList.remove('hidden');
        document.getElementById('timer-screen').classList.add('hidden');
        this.goToPage(1);
    }
};
