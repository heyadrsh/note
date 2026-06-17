// Storage system for persistent notes and settings
const fs = require('fs');
const path = require('path');
const os = require('os');

const STORAGE_VERSION = '2.0.0';

// Get storage directory (disguised as system folder)
function getStorageDir() {
    const platform = os.platform();
    let storageDir;

    if (platform === 'win32') {
        storageDir = path.join(os.homedir(), 'AppData', 'Roaming', 'quick-notes-data');
    } else if (platform === 'darwin') {
        storageDir = path.join(os.homedir(), 'Library', 'Application Support', 'quick-notes-data');
    } else {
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

function ensureStorageDir() {
    const storageDir = getStorageDir();
    if (!fs.existsSync(storageDir)) {
        fs.mkdirSync(storageDir, { recursive: true });
    }
}

// Default settings
const DEFAULT_SETTINGS = {
    width: 500,
    height: 450,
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

    const notesPath = getNotesFilePath();
    if (!fs.existsSync(notesPath)) {
        // Initialize with empty notes array
        fs.writeFileSync(notesPath, JSON.stringify({
            version: STORAGE_VERSION,
            notes: [],
            lastModified: new Date().toISOString(),
        }, null, 2));
    } else {
        // Migrate old single-note format to multi-note
        try {
            const data = fs.readFileSync(notesPath, 'utf8');
            const parsed = JSON.parse(data);
            if (parsed.content !== undefined && !parsed.notes) {
                // Old format - migrate
                const migratedNotes = [];
                if (parsed.content) {
                    migratedNotes.push({
                        id: generateId(),
                        title: extractTitle(parsed.content),
                        content: parsed.content,
                        createdAt: parsed.lastModified || new Date().toISOString(),
                        updatedAt: parsed.lastModified || new Date().toISOString(),
                    });
                }
                fs.writeFileSync(notesPath, JSON.stringify({
                    version: STORAGE_VERSION,
                    notes: migratedNotes,
                    lastModified: new Date().toISOString(),
                }, null, 2));
            }
        } catch (e) {
            console.error('Migration error:', e);
        }
    }

    const settingsPath = getSettingsFilePath();
    if (!fs.existsSync(settingsPath)) {
        fs.writeFileSync(settingsPath, JSON.stringify({
            version: STORAGE_VERSION,
            ...DEFAULT_SETTINGS,
        }, null, 2));
    }

    console.log('Storage initialized at:', getStorageDir());
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function extractTitle(content) {
    if (!content) return 'Untitled';

    // Try to get first heading
    const headingMatch = content.match(/^#+ (.+)$/m);
    if (headingMatch) return headingMatch[1].trim().substring(0, 50);

    // Try first non-empty line
    const lines = content.split('\n').filter(l => l.trim());
    if (lines.length > 0) {
        return lines[0].trim().substring(0, 50);
    }

    return 'Untitled';
}

// ============ NOTES ============

function getNotes() {
    try {
        const notesPath = getNotesFilePath();
        if (fs.existsSync(notesPath)) {
            const data = fs.readFileSync(notesPath, 'utf8');
            const parsed = JSON.parse(data);
            return parsed.notes || [];
        }
        return [];
    } catch (error) {
        console.error('Error reading notes:', error);
        return [];
    }
}

function saveNotes(notes) {
    try {
        ensureStorageDir();
        const notesPath = getNotesFilePath();
        const data = {
            version: STORAGE_VERSION,
            notes: notes,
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

function createNote(title = '', content = '') {
    const notes = getNotes();
    const newNote = {
        id: generateId(),
        title: title || extractTitle(content) || 'Untitled',
        content: content,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
    notes.unshift(newNote);
    saveNotes(notes);
    return newNote;
}

function updateNote(id, updates) {
    const notes = getNotes();
    const index = notes.findIndex(n => n.id === id);
    if (index !== -1) {
        notes[index] = {
            ...notes[index],
            ...updates,
            updatedAt: new Date().toISOString(),
        };
        // Auto-update title from content if title not explicitly set
        if (updates.content && !updates.title) {
            notes[index].title = extractTitle(updates.content);
        }
        saveNotes(notes);
        return notes[index];
    }
    return null;
}

function deleteNote(id) {
    const notes = getNotes();
    const filtered = notes.filter(n => n.id !== id);
    saveNotes(filtered);
    return true;
}

function getNote(id) {
    const notes = getNotes();
    return notes.find(n => n.id === id) || null;
}

// ============ SETTINGS ============

function getSettings() {
    try {
        const settingsPath = getSettingsFilePath();
        if (fs.existsSync(settingsPath)) {
            const data = fs.readFileSync(settingsPath, 'utf8');
            const parsed = JSON.parse(data);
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
    createNote,
    updateNote,
    deleteNote,
    getNote,
    getSettings,
    saveSettings,
    updateSetting,
    DEFAULT_SETTINGS,
    extractTitle,
};
