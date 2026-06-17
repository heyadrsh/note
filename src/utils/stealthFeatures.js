// Stealth Features - Maximum invisibility from screen capture
const { getCurrentRandomDisplayName } = require('./processNames');

/**
 * Apply stealth measures to make window invisible to screen capture
 * @param {BrowserWindow} mainWindow - The main application window
 */
function applyStealthMeasures(mainWindow) {
    console.log('Applying maximum stealth measures...');

    // CRITICAL: Content Protection - THE KEY feature for hiding from screen capture
    // This makes the window invisible to Zoom, Teams, Discord, OBS, etc.
    try {
        mainWindow.setContentProtection(true);
        console.log('✓ Content protection enabled - Window invisible to screen capture');
    } catch (error) {
        console.warn('Could not enable content protection:', error.message);
    }

    // Hide from Windows taskbar and Alt+Tab
    if (process.platform === 'win32') {
        try {
            mainWindow.setSkipTaskbar(true);
            console.log('✓ Hidden from Windows taskbar and Alt+Tab');
        } catch (error) {
            console.warn('Could not hide from taskbar:', error.message);
        }
    }

    // Hide from macOS Mission Control
    if (process.platform === 'darwin') {
        try {
            mainWindow.setHiddenInMissionControl(true);
            console.log('✓ Hidden from macOS Mission Control');
        } catch (error) {
            console.warn('Could not hide from Mission Control:', error.message);
        }

        // Set random app name in menu bar
        try {
            const { app } = require('electron');
            const randomName = getCurrentRandomDisplayName();
            app.setName(randomName);
            console.log(`✓ Set app name to: ${randomName}`);
        } catch (error) {
            console.warn('Could not set app name:', error.message);
        }
    }
}

/**
 * Periodically randomize window title to avoid detection
 * @param {BrowserWindow} mainWindow - The main application window
 */
function startTitleRandomization(mainWindow) {
    const titles = [
        'System Configuration',
        'Audio Settings',
        'Network Monitor',
        'Performance Monitor',
        'System Information',
        'Device Manager',
        'Background Services',
        'System Updates',
        'Security Center',
        'Task Manager',
        'Resource Monitor',
        'System Properties',
        'Network Connections',
        'Display Settings',
        'Power Options',
        'Windows Update',
        'Bluetooth Settings',
        'Privacy Settings',
    ];

    // Change title every 45-90 seconds
    const interval = setInterval(() => {
        try {
            if (!mainWindow.isDestroyed()) {
                const randomTitle = titles[Math.floor(Math.random() * titles.length)];
                mainWindow.setTitle(randomTitle);
            } else {
                clearInterval(interval);
            }
        } catch (error) {
            console.warn('Could not update window title:', error.message);
            clearInterval(interval);
        }
    }, 45000 + Math.random() * 45000);

    return interval;
}

/**
 * Anti-analysis measures
 */
function applyAntiAnalysisMeasures() {
    console.log('Applying anti-analysis measures...');

    // Clear console on production
    if (process.env.NODE_ENV === 'production') {
        console.clear();
    }

    // Random startup delay (0.5-2 seconds)
    const delay = 500 + Math.random() * 1500;
    return new Promise(resolve => {
        setTimeout(resolve, delay);
    });
}

/**
 * Update content protection dynamically
 * @param {BrowserWindow} mainWindow - The main application window
 * @param {boolean} enabled - Whether to enable content protection
 */
function updateContentProtection(mainWindow, enabled) {
    try {
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.setContentProtection(enabled);
            console.log('Content protection updated:', enabled);
            return true;
        }
        return false;
    } catch (error) {
        console.error('Error updating content protection:', error);
        return false;
    }
}

module.exports = {
    applyStealthMeasures,
    startTitleRandomization,
    applyAntiAnalysisMeasures,
    updateContentProtection,
};

