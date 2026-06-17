// Window management with stealth features
const { BrowserWindow, globalShortcut, screen } = require('electron');
const path = require('node:path');
const { applyStealthMeasures, startTitleRandomization } = require('./stealthFeatures');
const storage = require('./storage');

let mouseEventsIgnored = false;

function createWindow(randomNames = null) {
    // Get saved settings
    const settings = storage.getSettings();
    
    const windowWidth = settings.width || 500;
    const windowHeight = settings.height || 400;
    const opacity = settings.opacity || 0.95;

    // CRITICAL STEALTH OPTIONS
    const mainWindow = new BrowserWindow({
        width: windowWidth,
        height: windowHeight,
        frame: false,                    // No window decorations
        transparent: true,               // Transparent background
        hasShadow: false,                // No shadow
        alwaysOnTop: true,               // Always on top
        skipTaskbar: true,               // CRITICAL: Hide from taskbar/alt-tab
        hiddenInMissionControl: true,    // CRITICAL: Hide from macOS Mission Control
        resizable: false,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
            backgroundThrottling: false,
            webSecurity: true,
        },
        backgroundColor: '#00000000',    // Fully transparent
    });

    // CRITICAL: Content Protection - Makes window invisible to screen capture
    mainWindow.setContentProtection(settings.contentProtection !== false);

    // Set opacity
    mainWindow.setOpacity(opacity);

    // Visible on all workspaces
    mainWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

    // Position window at top-right corner
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width: screenWidth } = primaryDisplay.workAreaSize;
    const x = screenWidth - windowWidth - 20;
    const y = 20;
    mainWindow.setPosition(x, y);

    // Windows-specific: Set always on top level
    if (process.platform === 'win32') {
        mainWindow.setAlwaysOnTop(true, 'screen-saver', 1);
    }

    // Load the HTML file
    mainWindow.loadFile(path.join(__dirname, '../index.html'));

    // Set window title to random name if provided
    if (randomNames && randomNames.windowTitle) {
        mainWindow.setTitle(randomNames.windowTitle);
    }

    // Apply stealth measures
    applyStealthMeasures(mainWindow);

    // Start title randomization
    startTitleRandomization(mainWindow);

    // Initialize keybinds after window is ready
    mainWindow.webContents.once('dom-ready', () => {
        setTimeout(() => {
            const keybinds = settings.keybinds || getDefaultKeybinds();
            updateGlobalShortcuts(keybinds, mainWindow);
        }, 150);
    });

    return mainWindow;
}

function getDefaultKeybinds() {
    const isMac = process.platform === 'darwin';
    return {
        toggleVisibility: isMac ? 'Alt+H' : 'Alt+H',
        scrollUp: isMac ? 'Alt+Up' : 'Alt+Up',
        scrollDown: isMac ? 'Alt+Down' : 'Alt+Down',
        moveUp: isMac ? 'Alt+Shift+Up' : 'Alt+Shift+Up',
        moveDown: isMac ? 'Alt+Shift+Down' : 'Alt+Shift+Down',
        moveLeft: isMac ? 'Alt+Shift+Left' : 'Alt+Shift+Left',
        moveRight: isMac ? 'Alt+Shift+Right' : 'Alt+Shift+Right',
        toggleClickThrough: isMac ? 'Alt+C' : 'Alt+C',
        emergencyHide: isMac ? 'Alt+Escape' : 'Alt+Escape',
    };
}

function updateGlobalShortcuts(keybinds, mainWindow) {
    console.log('Updating global shortcuts:', keybinds);

    // Unregister all existing shortcuts
    globalShortcut.unregisterAll();

    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;
    const moveIncrement = 50;

    // Toggle visibility (Alt+H)
    if (keybinds.toggleVisibility) {
        try {
            globalShortcut.register(keybinds.toggleVisibility, () => {
                if (mainWindow.isVisible()) {
                    mainWindow.hide();
                    console.log('Window hidden');
                } else {
                    mainWindow.showInactive();
                    console.log('Window shown');
                }
            });
            console.log(`Registered toggleVisibility: ${keybinds.toggleVisibility}`);
        } catch (error) {
            console.error(`Failed to register toggleVisibility:`, error);
        }
    }

    // Scroll content up (Alt+Up)
    if (keybinds.scrollUp) {
        try {
            globalShortcut.register(keybinds.scrollUp, () => {
                mainWindow.webContents.send('scroll-up');
            });
            console.log(`Registered scrollUp: ${keybinds.scrollUp}`);
        } catch (error) {
            console.error(`Failed to register scrollUp:`, error);
        }
    }

    // Scroll content down (Alt+Down)
    if (keybinds.scrollDown) {
        try {
            globalShortcut.register(keybinds.scrollDown, () => {
                mainWindow.webContents.send('scroll-down');
            });
            console.log(`Registered scrollDown: ${keybinds.scrollDown}`);
        } catch (error) {
            console.error(`Failed to register scrollDown:`, error);
        }
    }

    // Move window up
    if (keybinds.moveUp) {
        try {
            globalShortcut.register(keybinds.moveUp, () => {
                if (!mainWindow.isVisible()) return;
                const [currentX, currentY] = mainWindow.getPosition();
                mainWindow.setPosition(currentX, Math.max(0, currentY - moveIncrement));
            });
            console.log(`Registered moveUp: ${keybinds.moveUp}`);
        } catch (error) {
            console.error(`Failed to register moveUp:`, error);
        }
    }

    // Move window down
    if (keybinds.moveDown) {
        try {
            globalShortcut.register(keybinds.moveDown, () => {
                if (!mainWindow.isVisible()) return;
                const [currentX, currentY] = mainWindow.getPosition();
                mainWindow.setPosition(currentX, currentY + moveIncrement);
            });
            console.log(`Registered moveDown: ${keybinds.moveDown}`);
        } catch (error) {
            console.error(`Failed to register moveDown:`, error);
        }
    }

    // Move window left
    if (keybinds.moveLeft) {
        try {
            globalShortcut.register(keybinds.moveLeft, () => {
                if (!mainWindow.isVisible()) return;
                const [currentX, currentY] = mainWindow.getPosition();
                mainWindow.setPosition(Math.max(0, currentX - moveIncrement), currentY);
            });
            console.log(`Registered moveLeft: ${keybinds.moveLeft}`);
        } catch (error) {
            console.error(`Failed to register moveLeft:`, error);
        }
    }

    // Move window right
    if (keybinds.moveRight) {
        try {
            globalShortcut.register(keybinds.moveRight, () => {
                if (!mainWindow.isVisible()) return;
                const [currentX, currentY] = mainWindow.getPosition();
                mainWindow.setPosition(currentX + moveIncrement, currentY);
            });
            console.log(`Registered moveRight: ${keybinds.moveRight}`);
        } catch (error) {
            console.error(`Failed to register moveRight:`, error);
        }
    }

    // Toggle click-through mode
    if (keybinds.toggleClickThrough) {
        try {
            globalShortcut.register(keybinds.toggleClickThrough, () => {
                mouseEventsIgnored = !mouseEventsIgnored;
                if (mouseEventsIgnored) {
                    mainWindow.setIgnoreMouseEvents(true, { forward: true });
                    mainWindow.webContents.send('click-through-changed', true);
                    console.log('Click-through enabled');
                } else {
                    mainWindow.setIgnoreMouseEvents(false);
                    mainWindow.webContents.send('click-through-changed', false);
                    console.log('Click-through disabled');
                }
            });
            console.log(`Registered toggleClickThrough: ${keybinds.toggleClickThrough}`);
        } catch (error) {
            console.error(`Failed to register toggleClickThrough:`, error);
        }
    }

    // Emergency hide (instant hide + quit option)
    if (keybinds.emergencyHide) {
        try {
            globalShortcut.register(keybinds.emergencyHide, () => {
                console.log('Emergency hide triggered');
                mainWindow.hide();
            });
            console.log(`Registered emergencyHide: ${keybinds.emergencyHide}`);
        } catch (error) {
            console.error(`Failed to register emergencyHide:`, error);
        }
    }
}

module.exports = {
    createWindow,
    getDefaultKeybinds,
    updateGlobalShortcuts,
};

