// Main process - Stealth Notes App
if (require('electron-squirrel-startup')) {
    process.exit(0);
}

const { app, BrowserWindow, ipcMain, globalShortcut } = require('electron');
const { createWindow, updateGlobalShortcuts } = require('./utils/window');
const { applyAntiAnalysisMeasures } = require('./utils/stealthFeatures');
const { initializeRandomProcessNames } = require('./utils/processRandomizer');
const storage = require('./utils/storage');

let mainWindow = null;

// Initialize random process names for stealth
const randomNames = initializeRandomProcessNames();

// Suppress unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Promise Rejection:', reason);
});

function createMainWindow() {
    mainWindow = createWindow(randomNames);
    return mainWindow;
}

app.whenReady().then(async () => {
    // Initialize storage
    storage.initializeStorage();

    // Apply anti-analysis measures
    await applyAntiAnalysisMeasures();

    createMainWindow();
    setupIpcHandlers();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
    }
});

function setupIpcHandlers() {
    // ============ NOTES ============
    ipcMain.handle('get-notes', async () => {
        try {
            return { success: true, data: storage.getNotes() };
        } catch (error) {
            console.error('Error getting notes:', error);
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('save-notes', async (event, notes) => {
        try {
            storage.saveNotes(notes);
            return { success: true };
        } catch (error) {
            console.error('Error saving notes:', error);
            return { success: false, error: error.message };
        }
    });

    // ============ SETTINGS ============
    ipcMain.handle('get-settings', async () => {
        try {
            return { success: true, data: storage.getSettings() };
        } catch (error) {
            console.error('Error getting settings:', error);
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('save-settings', async (event, settings) => {
        try {
            storage.saveSettings(settings);
            
            // Apply settings immediately
            if (mainWindow && !mainWindow.isDestroyed()) {
                // Update opacity
                if (settings.opacity !== undefined) {
                    mainWindow.setOpacity(settings.opacity);
                }
                
                // Update window size
                if (settings.width && settings.height) {
                    mainWindow.setSize(settings.width, settings.height);
                }
                
                // Update content protection
                if (settings.contentProtection !== undefined) {
                    mainWindow.setContentProtection(settings.contentProtection);
                }
            }
            
            return { success: true };
        } catch (error) {
            console.error('Error saving settings:', error);
            return { success: false, error: error.message };
        }
    });

    // ============ WINDOW CONTROLS ============
    ipcMain.handle('set-opacity', async (event, opacity) => {
        try {
            if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.setOpacity(opacity);
                storage.updateSetting('opacity', opacity);
                return { success: true };
            }
            return { success: false, error: 'Window not available' };
        } catch (error) {
            console.error('Error setting opacity:', error);
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('set-window-size', async (event, width, height) => {
        try {
            if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.setResizable(true);
                mainWindow.setSize(width, height);
                mainWindow.setResizable(false);
                storage.updateSetting('width', width);
                storage.updateSetting('height', height);
                return { success: true };
            }
            return { success: false, error: 'Window not available' };
        } catch (error) {
            console.error('Error setting window size:', error);
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('toggle-visibility', async () => {
        try {
            if (mainWindow && !mainWindow.isDestroyed()) {
                if (mainWindow.isVisible()) {
                    mainWindow.hide();
                } else {
                    mainWindow.showInactive();
                }
                return { success: true, visible: mainWindow.isVisible() };
            }
            return { success: false, error: 'Window not available' };
        } catch (error) {
            console.error('Error toggling visibility:', error);
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('set-content-protection', async (event, enabled) => {
        try {
            if (mainWindow && !mainWindow.isDestroyed()) {
                mainWindow.setContentProtection(enabled);
                storage.updateSetting('contentProtection', enabled);
                return { success: true };
            }
            return { success: false, error: 'Window not available' };
        } catch (error) {
            console.error('Error setting content protection:', error);
            return { success: false, error: error.message };
        }
    });

    ipcMain.handle('quit-app', async () => {
        app.quit();
    });

    // Update keybinds
    ipcMain.on('update-keybinds', (event, newKeybinds) => {
        if (mainWindow) {
            storage.updateSetting('keybinds', newKeybinds);
            updateGlobalShortcuts(newKeybinds, mainWindow);
        }
    });
}

