// Apply random process names at startup
const { getCurrentRandomName, getCurrentRandomDisplayName, generateRandomWindowTitle } = require('./processNames');

/**
 * Initialize random process names for the current session
 */
function initializeRandomProcessNames() {
    console.log('Initializing random process names for stealth...');

    const randomName = getCurrentRandomName();
    const randomDisplayName = getCurrentRandomDisplayName();
    const windowTitle = generateRandomWindowTitle();

    console.log(`Process name: ${randomName}`);
    console.log(`Display name: ${randomDisplayName}`);
    console.log(`Window title: ${windowTitle}`);

    // Set process title to appear as a different process in task manager
    setRandomProcessTitle();

    return {
        processName: randomName,
        displayName: randomDisplayName,
        windowTitle: windowTitle,
    };
}

/**
 * Set a random process title for the current process
 */
function setRandomProcessTitle() {
    try {
        const randomProcessName = getCurrentRandomName();
        process.title = randomProcessName;
        console.log(`Set process title to: ${randomProcessName}`);
        return randomProcessName;
    } catch (error) {
        console.warn('Could not set process title:', error.message);
        return null;
    }
}

module.exports = {
    initializeRandomProcessNames,
    setRandomProcessTitle,
};

