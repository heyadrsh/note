// Random process name generation for stealth

const prefixes = [
    'System', 'Desktop', 'Audio', 'Media', 'Network', 'Security',
    'Helper', 'Service', 'Background', 'Core', 'Windows', 'Microsoft',
    'Driver', 'Update', 'Sync', 'Cloud', 'Backup', 'Office',
];

const suffixes = [
    'Manager', 'Service', 'Helper', 'Agent', 'Process', 'Handler',
    'Monitor', 'Sync', 'Update', 'Assistant', 'Controller', 'Worker',
];

let currentRandomName = null;
let currentRandomDisplayName = null;

/**
 * Generates a random legitimate-sounding process name
 */
function generateRandomProcessName() {
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    return `${prefix}${suffix}`;
}

/**
 * Generates a random executable name (lowercase, no spaces)
 */
function generateRandomExecutableName() {
    const name = generateRandomProcessName();
    return name.toLowerCase().replace(/\s+/g, '-');
}

/**
 * Gets or generates the current session's random name
 */
function getCurrentRandomName() {
    if (!currentRandomName) {
        currentRandomName = generateRandomExecutableName();
    }
    return currentRandomName;
}

/**
 * Gets or generates the current session's random display name
 */
function getCurrentRandomDisplayName() {
    if (!currentRandomDisplayName) {
        currentRandomDisplayName = generateRandomProcessName();
    }
    return currentRandomDisplayName;
}

/**
 * Generate a random window title that sounds legitimate
 */
function generateRandomWindowTitle() {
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
    ];
    return titles[Math.floor(Math.random() * titles.length)];
}

module.exports = {
    generateRandomProcessName,
    generateRandomExecutableName,
    getCurrentRandomName,
    getCurrentRandomDisplayName,
    generateRandomWindowTitle,
};

