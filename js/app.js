/**
 * App Module
 * Main application controller
 */

const App = {
    /**
     * Initialize application
     */
    init() {
        // Register service worker for offline support
        this.registerServiceWorker();

        // Check if onboarding should be shown
        if (Onboarding.shouldShow()) {
            Onboarding.init();
            Onboarding.show();
        } else {
            // Skip to timer
            document.getElementById('onboarding').classList.add('hidden');
            document.getElementById('timer-screen').classList.remove('hidden');
            this.initTimer();
        }

        // Initialize Stats module
        Stats.init();
    },

    /**
     * Initialize timer and UI
     */
    initTimer() {
        // Initialize modules
        Notifications.init();
        Timer.init();
        UI.init();

        // Set up timer callbacks
        Timer.on('onTick', (state) => {
            UI.updateTimerDisplay(state);
        });

        Timer.on('onStateChange', (state) => {
            UI.updateFullState(state);
        });

        Timer.on('onComplete', (state) => {
            // Update stats display if visible
            if (!document.getElementById('stats-screen').classList.contains('hidden')) {
                Stats.updateDisplay();
            }
        });

        // Initial UI update
        UI.updateFullState(Timer.state);

        // Request notification permission if enabled
        const settings = Storage.getSettings();
        if (settings.browserNotifications) {
            Notifications.requestPermission();
        }
    },

    /**
     * Register service worker
     */
    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('sw.js');
                console.log('Service Worker registered:', registration.scope);
            } catch (error) {
                console.log('Service Worker registration failed:', error);
            }
        }
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Handle beforeunload to save state
window.addEventListener('beforeunload', () => {
    if (Timer.state) {
        Timer.saveState();
    }
});
