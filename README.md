# Pomodoro Timer

A beautiful, offline-first Pomodoro Timer PWA to boost your productivity.

## Features

- **Offline-First**: Works without internet connection thanks to Service Worker caching
- **PWA Support**: Installable on mobile and desktop as a standalone app
- **Customizable Timers**: Adjust work, short break, and long break durations
- **Multiple Alert Sounds**: Choose from Bell, Chime, or Digital sounds
- **Sound Customization**: Adjust frequency and number of beeps
- **Visual Alerts**: Screen flash notification when timer completes
- **Browser Notifications**: Get notified even when the app is in the background
- **Statistics Tracking**: Track your daily, weekly, and all-time pomodoro counts
- **Task Labeling**: Optional task input to label your focus sessions
- **Dark/Light Theme**: Automatic system theme detection or manual override
- **Onboarding Flow**: Guided setup for new users

## How It Works

1. **Focus** (25 min) - Work on a single task
2. **Short Break** (5 min) - Rest your mind
3. **Repeat** - Complete 4 pomodoros
4. **Long Break** (15 min) - Take a longer rest

## Getting Started

### Option 1: Use Online
Simply open the app in your browser and start using it. It will work offline after the first visit.

### Option 2: Install as PWA
1. Open the app in Chrome, Edge, or Safari
2. Click "Install" or "Add to Home Screen"
3. Use it like a native app

### Option 3: Run Locally
1. Clone the repository:
   ```bash
   git clone https://github.com/rosdyana/pomodoro.git
   ```
2. Serve with any static server:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js
   npx serve
   
   # Using PHP
   php -S localhost:8000
   ```
3. Open http://localhost:8000 in your browser

## Project Structure

```
pomodoro/
├── index.html              # Main HTML file
├── manifest.json           # PWA manifest
├── sw.js                   # Service Worker
├── css/
│   └── styles.css          # All styles with CSS variables
├── js/
│   ├── app.js              # Main app controller
│   ├── timer.js            # Timer logic with Web Worker
│   ├── storage.js          # localStorage management
│   ├── notifications.js    # Audio, visual, push notifications
│   ├── onboarding.js       # Onboarding flow
│   ├── stats.js            # Statistics display
│   └── ui.js               # DOM manipulation
└── icons/
    ├── icon.svg            # Vector icon
    ├── icon-192.png        # PWA icon 192x192
    └── icon-512.png        # PWA icon 512x512
```

## Customization

### Timer Settings
- Work Duration: 1-60 minutes
- Short Break: 1-30 minutes
- Long Break: 5-60 minutes
- Rounds until Long Break: 2-10

### Sound Settings
- Alert Sound: Bell, Chime, Digital
- Volume: 0-100%
- Tone Frequency: 200-1000 Hz
- Number of Beeps: 1-5

### Theme
- Light Mode
- Dark Mode
- System (auto-detect)

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 11.1+
- Edge 79+

## Technologies Used

- **Vanilla JavaScript** - No framework dependencies
- **CSS Variables** - Easy theming
- **Web Workers** - Accurate background timing
- **Service Worker** - Offline caching
- **Web Audio API** - Programmatic sound generation
- **Web Notifications API** - Browser notifications
- **localStorage** - Data persistence

## License

MIT License - feel free to use and modify as you like.
