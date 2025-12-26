/**
 * Stats Module
 * Handles statistics display and management
 */

const Stats = {
    currentPeriod: 'today',

    /**
     * Initialize stats
     */
    init() {
        this.bindEvents();
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        // Period buttons
        document.querySelectorAll('.period-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentPeriod = btn.dataset.period;
                this.updateDisplay();
            });
        });

        // Clear stats button
        const clearBtn = document.getElementById('clear-stats-btn');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => this.clearStats());
        }
    },

    /**
     * Update stats display
     */
    updateDisplay() {
        const stats = Storage.getStats();
        
        // Calculate values based on period
        let pomodoros = 0;
        let focusMinutes = 0;
        
        switch (this.currentPeriod) {
            case 'today':
                const today = new Date().toISOString().split('T')[0];
                pomodoros = stats.dailyPomodoros[today] || 0;
                focusMinutes = pomodoros * Storage.getSettings().workDuration;
                break;
                
            case 'week':
                const weekData = Storage.getWeekData();
                pomodoros = Object.values(weekData).reduce((a, b) => a + b, 0);
                focusMinutes = pomodoros * Storage.getSettings().workDuration;
                break;
                
            case 'all':
                pomodoros = stats.totalPomodoros;
                focusMinutes = stats.totalFocusMinutes;
                break;
        }

        // Update cards
        document.getElementById('stat-pomodoros').textContent = pomodoros;
        document.getElementById('stat-hours').textContent = this.formatDuration(focusMinutes);
        document.getElementById('stat-streak').textContent = stats.streak;

        // Update chart
        this.updateChart();
        
        // Update recent sessions
        this.updateRecentSessions(stats.sessions);
    },

    /**
     * Format duration in hours and minutes
     */
    formatDuration(minutes) {
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        if (hours > 0) {
            return `${hours}h ${mins}m`;
        }
        return `${mins}m`;
    },

    /**
     * Update weekly chart
     */
    updateChart() {
        const weekData = Storage.getWeekData();
        const maxValue = Math.max(...Object.values(weekData), 1);
        
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        days.forEach(day => {
            const bar = document.querySelector(`.chart-bar[data-day="${day}"] .bar-fill`);
            if (bar) {
                const value = weekData[day] || 0;
                const height = (value / maxValue) * 100;
                bar.style.height = `${Math.max(height, 4)}%`;
                bar.title = `${value} pomodoros`;
            }
        });
    },

    /**
     * Update recent sessions list
     */
    updateRecentSessions(sessions) {
        const container = document.getElementById('sessions-list');
        if (!container) return;

        if (!sessions || sessions.length === 0) {
            container.innerHTML = '<p class="no-sessions">No sessions yet. Start your first pomodoro!</p>';
            return;
        }

        // Show last 10 sessions
        const recentSessions = sessions.slice(0, 10);
        
        container.innerHTML = recentSessions.map(session => {
            const date = new Date(session.completedAt);
            const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            const dateStr = this.formatDate(date);
            
            return `
                <div class="session-item">
                    <div class="session-info">
                        <span class="session-task">${this.escapeHtml(session.task)}</span>
                        <span class="session-time">${dateStr} at ${timeStr}</span>
                    </div>
                    <span class="session-duration">${session.duration}m</span>
                </div>
            `;
        }).join('');
    },

    /**
     * Format date relative to today
     */
    formatDate(date) {
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        
        const dateStr = date.toISOString().split('T')[0];
        const todayStr = today.toISOString().split('T')[0];
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        if (dateStr === todayStr) return 'Today';
        if (dateStr === yesterdayStr) return 'Yesterday';
        
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    },

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    /**
     * Clear all stats
     */
    clearStats() {
        if (confirm('Are you sure you want to clear all statistics? This cannot be undone.')) {
            Storage.clearStats();
            this.updateDisplay();
        }
    },

    /**
     * Show stats screen
     */
    show() {
        document.getElementById('timer-screen').classList.add('hidden');
        document.getElementById('stats-screen').classList.remove('hidden');
        this.updateDisplay();
    },

    /**
     * Hide stats screen
     */
    hide() {
        document.getElementById('stats-screen').classList.add('hidden');
        document.getElementById('timer-screen').classList.remove('hidden');
    }
};
