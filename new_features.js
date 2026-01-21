
// ==================== NEW FEATURES FUNCTIONALITY ====================

// Dark Mode Toggle
const darkModeToggle = document.getElementById('dark-mode-toggle');
const crisisBtn = document.getElementById('crisis-btn');

// Check for saved dark mode preference
if (localStorage.getItem('darkMode') === 'enabled') {
    document.body.classList.add('dark-mode');
    if (darkModeToggle) darkModeToggle.innerText = '☀️';
}

if (darkModeToggle) {
    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');

        // Update button icon
        darkModeToggle.innerText = isDarkMode ? '☀️' : '🌙';

        // Save preference
        localStorage.setItem('darkMode', isDarkMode ? 'enabled' : 'disabled');
    });
}

// Crisis Resources Modal
const crisisModal = document.getElementById('crisis-modal');
const closeCrisis = document.getElementById('close-crisis');

if (crisisBtn) {
    crisisBtn.addEventListener('click', () => {
        crisisModal.classList.remove('hidden');
    });
}

if (closeCrisis) {
    closeCrisis.addEventListener('click', () => {
        crisisModal.classList.add('hidden');
    });
}

// Click outside modal to close
if (crisisModal) {
    crisisModal.addEventListener('click', (e) => {
        if (e.target === crisisModal) {
            crisisModal.classList.add('hidden');
        }
    });
}

// ===== DAILY AFFIRMATIONS =====
const affirmations = [
    "You are capable of amazing things. 🌟",
    "Your potential is limitless. Keep going! 🚀",
    "You are enough, exactly as you are. 💖",
    "Every day is a fresh start. Make it count! ✨",
    "You are stronger than your struggles. 💪",
    "Your voice matters. Speak your truth. 🗣️",
    "You deserve all the good things coming your way. 🌈",
    "Progress, not perfection. You're doing great! 📈",
    "You are worthy of love and respect. 👑",
    "Your dreams are valid. Chase them! 🎯",
    "You have survived 100% of your worst days. You're undefeated. 🏆",
    "Small steps are still progress. Keep moving forward. 🚶",
    "You are braver than you believe. 🦁",
    "Your story isn't over. The best is yet to come. 📖",
    "You make a difference just by being you. ✨",
    "Believe in yourself. I already do! 💙",
    "You are a masterpiece in progress. 🎨",
    "Every setback is a setup for a comeback. 🔄",
    "You are not alone. You are loved. 🤗",
    "Your mental health matters. Take care of yourself first. 🧠",
    "You can do hard things. One breath at a time. 🫁",
    "Comparison is the thief of joy. You're on your own path. 🛤️",
    "Your feelings are valid. All of them. 💭",
    "You don't have to be perfect to be amazing. ⭐",
    "Rest is productive. Give yourself permission to pause. ☕",
    "You are creating your own story. Make it epic! 📚",
    "Mistakes are proof you're trying. Keep going! 🎯",
    "You are the author of your life. Write a good story. ✍️",
    "Your happiness is a priority, not a luxury. 😊",
    "You've got this, even when it doesn't feel like it. 💪"
];

const affirmationModal = document.getElementById('affirmation-modal');
const closeAffirmation = document.getElementById('close-affirmation');
const affirmationText = document.getElementById('affirmation-text');
const newAffirmationBtn = document.getElementById('new-affirmation');
const openAffirmationBtn = document.getElementById('open-affirmation');

function showRandomAffirmation() {
    const randomAffirmation = affirmations[Math.floor(Math.random() * affirmations.length)];
    if (affirmationText) affirmationText.innerText = randomAffirmation;
}

if (openAffirmationBtn) {
    openAffirmationBtn.addEventListener('click', () => {
        showRandomAffirmation();
        affirmationModal.classList.remove('hidden');
    });
}

if (newAffirmationBtn) {
    newAffirmationBtn.addEventListener('click', showRandomAffirmation);
}

if (closeAffirmation) {
    closeAffirmation.addEventListener('click', () => {
        affirmationModal.classList.add('hidden');
    });
}

if (affirmationModal) {
    affirmationModal.addEventListener('click', (e) => {
        if (e.target === affirmationModal) {
            affirmationModal.classList.add('hidden');
        }
    });
}

// ===== MOOD JOURNAL =====
const moodModal = document.getElementById('mood-modal');
const closeMood = document.getElementById('close-mood');
const openMoodBtn = document.getElementById('open-mood');
const moodOptions = document.querySelectorAll('.mood-option');
const moodNoteSection = document.getElementById('mood-note-section');
const saveMoodBtn = document.getElementById('save-mood');
const moodChart = document.getElementById('mood-chart');

let selectedMood = null;

// Open mood journal
if (openMoodBtn) {
    openMoodBtn.addEventListener('click', () => {
        moodModal.classList.remove('hidden');
        updateMoodChart();
    });
}

// Mood selection
moodOptions.forEach(option => {
    option.addEventListener('click', () => {
        // Remove previous selection
        moodOptions.forEach(opt => opt.classList.remove('selected'));

        // Select current mood
        option.classList.add('selected');
        selectedMood = option.dataset.mood;

        // Show note section
        moodNoteSection.classList.remove('hidden');
    });
});

// Save mood entry
if (saveMoodBtn) {
    saveMoodBtn.addEventListener('click', () => {
        if (!selectedMood) {
            alert('Please select a mood first! 😊');
            return;
        }

        const note = document.getElementById('mood-note').value;
        const today = new Date().toLocaleDateString();

        // Get existing mood data
        let moodData = JSON.parse(localStorage.getItem('moodJournal') || '[]');

        // Add new entry
        moodData.push({
            date: today,
            mood: selectedMood,
            note: note,
            timestamp: new Date().toISOString()
        });

        // Keep only last 30 days
        if (moodData.length > 30) {
            moodData = moodData.slice(-30);
        }

        // Save to localStorage
        localStorage.setItem('moodJournal', JSON.stringify(moodData));

        // Reset form
        moodOptions.forEach(opt => opt.classList.remove('selected'));
        document.getElementById('mood-note').value = '';
        moodNoteSection.classList.add('hidden');
        selectedMood = null;

        // Update chart and close
        updateMoodChart();
        alert('Mood saved! 💾 Keep tracking your emotions. 💙');
    });
}

// Update mood chart
function updateMoodChart() {
    if (!moodChart) return;

    const moodData = JSON.parse(localStorage.getItem('moodJournal') || '[]');
    const last7Days = moodData.slice(-7);

    moodChart.innerHTML = '';

    if (last7Days.length === 0) {
        moodChart.innerHTML = '<p style="text-align: center; padding: 20px;">No entries yet. Start tracking your mood! 📝</p>';
        return;
    }

    // Mood values for chart height
    const moodValues = {
        'amazing': 5,
        'great': 4,
        'okay': 3,
        'down': 2,
        'awful': 1
    };

    last7Days.forEach((entry, index) => {
        const bar = document.createElement('div');
        bar.className = 'mood-bar';
        const height = (moodValues[entry.mood] / 5) * 100;
        bar.style.height = `${height}%`;

        const dayName = new Date(entry.timestamp).toLocaleDateString('en-US', { weekday: 'short' });
        bar.innerHTML = `<span>${dayName}</span>`;
        bar.title = `${entry.mood} - ${entry.note || 'No note'}`;

        moodChart.appendChild(bar);
    });
}

// Close mood modal
if (closeMood) {
    closeMood.addEventListener('click', () => {
        moodModal.classList.add('hidden');
    });
}

if (moodModal) {
    moodModal.addEventListener('click', (e) => {
        if (e.target === moodModal) {
            moodModal.classList.add('hidden');
        }
    });
}

// ===== FLOATING ACTION BUTTON =====
const fabToggle = document.getElementById('fab-toggle');
const fabOptions = document.getElementById('fab-options');

if (fabToggle) {
    fabToggle.addEventListener('click', () => {
        fabOptions.classList.toggle('hidden');
    });
}

// Close FAB menu when clicking outside
document.addEventListener('click', (e) => {
    if (fabToggle && fabOptions && !e.target.closest('.floating-menu')) {
        fabOptions.classList.add('hidden');
    }
});

// Close all modals with Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.add('hidden');
        });
    }
});

console.log('✨ Teen Coach - All Features Loaded! Ready to support you. 💙');
