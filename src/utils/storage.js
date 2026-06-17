// Storage system for persistent notes and settings
const fs = require('fs');
const path = require('path');
const os = require('os');

const STORAGE_VERSION = '1.0.0';

// Get storage directory (disguised as system folder)
function getStorageDir() {
    const platform = os.platform();
    let storageDir;

    if (platform === 'win32') {
        // Windows: %APPDATA%\quick-notes-data (disguised name)
        storageDir = path.join(os.homedir(), 'AppData', 'Roaming', 'quick-notes-data');
    } else if (platform === 'darwin') {
        // macOS: ~/Library/Application Support/quick-notes-data
        storageDir = path.join(os.homedir(), 'Library', 'Application Support', 'quick-notes-data');
    } else {
        // Linux: ~/.config/quick-notes-data
        storageDir = path.join(os.homedir(), '.config', 'quick-notes-data');
    }

    return storageDir;
}

function getNotesFilePath() {
    return path.join(getStorageDir(), 'notes.json');
}

function getSettingsFilePath() {
    return path.join(getStorageDir(), 'settings.json');
}

// Ensure storage directory exists
function ensureStorageDir() {
    const storageDir = getStorageDir();
    if (!fs.existsSync(storageDir)) {
        fs.mkdirSync(storageDir, { recursive: true });
    }
}

// Default settings
const DEFAULT_SETTINGS = {
    width: 500,
    height: 400,
    opacity: 0.95,
    contentProtection: true,
    fontSize: 14,
    theme: 'dark',
    keybinds: {
        toggleVisibility: 'Alt+H',
        scrollUp: 'Alt+Up',
        scrollDown: 'Alt+Down',
        moveUp: 'Alt+Shift+Up',
        moveDown: 'Alt+Shift+Down',
        moveLeft: 'Alt+Shift+Left',
        moveRight: 'Alt+Shift+Right',
        toggleClickThrough: 'Alt+C',
        emergencyHide: 'Alt+Escape',
    },
};

// Initialize storage
function initializeStorage() {
    ensureStorageDir();
    
    // Initialize notes file if it doesn't exist
    const notesPath = getNotesFilePath();
    if (!fs.existsSync(notesPath)) {
        fs.writeFileSync(notesPath, JSON.stringify({
            version: STORAGE_VERSION,
            content: '',
            lastModified: new Date().toISOString(),
        }, null, 2));
    }

    // Initialize settings file if it doesn't exist
    const settingsPath = getSettingsFilePath();
    if (!fs.existsSync(settingsPath)) {
        fs.writeFileSync(settingsPath, JSON.stringify({
            version: STORAGE_VERSION,
            ...DEFAULT_SETTINGS,
        }, null, 2));
    }

    console.log('Storage initialized at:', getStorageDir());
}

// ============ NOTES ============

function getNotes() {
    try {
        const notesPath = getNotesFilePath();
        if (fs.existsSync(notesPath)) {
            const data = fs.readFileSync(notesPath, 'utf8');
            const parsed = JSON.parse(data);
            return parsed.content || '';
        }
        return '';
    } catch (error) {
        console.error('Error reading notes:', error);
        return '';
    }
}

function saveNotes(content) {
    try {
        ensureStorageDir();
        const notesPath = getNotesFilePath();
        const data = {
            version: STORAGE_VERSION,
            content: content,
            lastModified: new Date().toISOString(),
        };
        fs.writeFileSync(notesPath, JSON.stringify(data, null, 2));
        console.log('Notes saved');
        return true;
    } catch (error) {
        console.error('Error saving notes:', error);
        return false;
    }
}

// ============ SETTINGS ============

function getSettings() {
    try {
        const settingsPath = getSettingsFilePath();
        if (fs.existsSync(settingsPath)) {
            const data = fs.readFileSync(settingsPath, 'utf8');
            const parsed = JSON.parse(data);
            // Merge with defaults to ensure all keys exist
            return { ...DEFAULT_SETTINGS, ...parsed };
        }
        return { ...DEFAULT_SETTINGS };
    } catch (error) {
        console.error('Error reading settings:', error);
        return { ...DEFAULT_SETTINGS };
    }
}

function saveSettings(settings) {
    try {
        ensureStorageDir();
        const settingsPath = getSettingsFilePath();
        const data = {
            version: STORAGE_VERSION,
            ...settings,
        };
        fs.writeFileSync(settingsPath, JSON.stringify(data, null, 2));
        console.log('Settings saved');
        return true;
    } catch (error) {
        console.error('Error saving settings:', error);
        return false;
    }
}

function updateSetting(key, value) {
    try {
        const settings = getSettings();
        settings[key] = value;
        return saveSettings(settings);
    } catch (error) {
        console.error('Error updating setting:', error);
        return false;
    }
}

module.exports = {
    initializeStorage,
    getNotes,
    saveNotes,
    getSettings,
    saveSettings,
    updateSetting,
    DEFAULT_SETTINGS,
};

