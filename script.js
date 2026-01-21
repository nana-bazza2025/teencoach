// ==================== USER AUTHENTICATION SYSTEM ====================
// User Storage (localStorage)
const AUTH_STORAGE_KEY = 'teenCoachUsers';
const CURRENT_USER_KEY = 'teenCoachCurrentUser';

// Get all users from localStorage
function getAllUsers() {
    const users = localStorage.getItem(AUTH_STORAGE_KEY);
    return users ? JSON.parse(users) : {};
}

// Save all users to localStorage
function saveAllUsers(users) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(users));
}

// Get current logged-in user
function getCurrentUser() {
    const currentUser = localStorage.getItem(CURRENT_USER_KEY);
    return currentUser ? JSON.parse(currentUser) : null;
}

// Save current user session
function saveCurrentUser(user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

// Clear current user session
function clearCurrentUser() {
    localStorage.removeItem(CURRENT_USER_KEY);
}

// State
let userProfile = {
    username: null,
    name: 'Bestie',
    age: null,
    gender: null,
    mood: null
};

// Conversation State
let conversationState = {
    lastTopic: null,
    waitingForInput: false
};

// --- Sound Effects Utility (Web Audio API) ---
const SFX = {
    ctx: null,
    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
    },
    playPop() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    },
    playClick() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(400, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.05);
    },
    playMatch() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
    },
    playFail() {
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(100, this.ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.3);
    },
    playCrash() {
        this.init();
        const bufferSize = this.ctx.sampleRate * 0.5;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.5);
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start();
    }
};

// DOM Elements
const homeSection = document.getElementById('home-section');
const profileSection = document.getElementById('profile-section');
const dashboardSection = document.getElementById('dashboard-section');
const startJourneyBtn = document.getElementById('start-journey');
const exploreFeaturesBtn = document.getElementById('explore-features');
const hamburgerBtn = document.getElementById('hamburger-menu');
const closeNavBtn = document.getElementById('close-nav');
const sideNav = document.getElementById('side-nav');
const sideNavOverlay = document.getElementById('side-nav-overlay');

// Navigation for Home Page
if (startJourneyBtn) {
    startJourneyBtn.addEventListener('click', () => {
        const currentUser = getCurrentUser();
        homeSection.classList.add('hidden');
        homeSection.classList.remove('active-section');

        if (currentUser) {
            loginUser(currentUser);
        } else {
            profileSection.classList.remove('hidden');
            profileSection.classList.add('active-section');
        }
    });
}

if (exploreFeaturesBtn) {
    exploreFeaturesBtn.addEventListener('click', () => {
        // Smoothly scroll down or show features
        const features = document.getElementById('features-target');
        if (features) {
            features.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Add a little highlight effect
            features.style.transition = "transform 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
            features.style.transform = "scale(1.05)";
            setTimeout(() => features.style.transform = "scale(1)", 500);
        }
    });
}

// Auth Form Elements
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const showSignupLink = document.getElementById('show-signup');
const showLoginLink = document.getElementById('show-login');
const authSubtitle = document.getElementById('auth-subtitle');

// Login inputs
const loginUsernameInput = document.getElementById('login-username');
const loginPasswordInput = document.getElementById('login-password');
const rememberMeCheckbox = document.getElementById('remember-me');

// Signup inputs
const signupUsernameInput = document.getElementById('signup-username');
const signupPasswordInput = document.getElementById('signup-password');
const signupNameInput = document.getElementById('signup-name');
const signupAgeInput = document.getElementById('signup-age');
const signupGenderInput = document.getElementById('signup-gender');

// Dashboard elements
const welcomeMsg = document.getElementById('welcome-msg');
const chatMessages = document.getElementById('chat-messages');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const logoutBtn = document.getElementById('logout-btn');
const gameSection = document.getElementById('game-section');
const closeGameBtn = document.getElementById('close-game-page');
const gameArea = document.getElementById('game-area');
const slimeSelects = document.querySelectorAll('.slime-select');
// Spiritual page elements
const spiritualForm = document.getElementById('spiritual-form');
const religionSelect = document.getElementById('religion-select');
const needSelect = document.getElementById('need-select');
const verseDisplay = document.getElementById('verse-display');
const verseSource = document.getElementById('verse-source');
const verseText = document.getElementById('verse-text');



// Quotes DB
const quotes = [
    "You're the main character in your life. Don't let anyone write your script. ✨",
    "Protect your peace, bestie. 💅",
    "It’s a bad day, not a bad life. You got this! 🌈",
    "Self-care isn't selfish, it's essential. 🧖‍♀️",
    "Radiate positive vibes only. ☀️",
    "Your potential is endless. Go get 'em! 🚀",
    "Be a voice, not an echo. 🗣️"
];

// Spiritual/Verse Data - EXPANDED with many more verses
const spiritualData = {
    islam: {
        peace: [
            "Unquestionably, by the remembrance of Allah hearts are assured. (Quran 13:28)",
            "Allah does not burden a soul beyond that it can bear. (Quran 2:286)",
            "And He is with you wherever you are. (Quran 57:4)",
            "Call upon Me; I will respond to you. (Quran 40:60)",
            "Indeed, with hardship comes ease. (Quran 94:5)",
            "Those who believe, and whose hearts find rest in the remembrance of Allah. (Quran 13:28)",
            "Allah is the ally of those who believe. (Quran 2:257)",
            "Be patient, for indeed, Allah is with the patient. (Quran 8:46)"
        ],
        strength: [
            "So verily, with the hardship, there is relief. (Quran 94:6)",
            "Do not lose hope, nor be sad. (Quran 3:139)",
            "And whoever relies upon Allah - then He is sufficient for him. (Quran 65:3)",
            "Allah will not change the condition of a people until they change what is in themselves. (Quran 13:11)",
            "Indeed, Allah does not allow to be lost the reward of those who do good. (Quran 9:120)",
            "And seek help through patience and prayer. (Quran 2:45)",
            "Do not grieve; indeed Allah is with us. (Quran 9:40)",
            "And He found you lost and guided you. (Quran 93:7)"
        ],
        hope: [
            "And He found you lost and guided [you]. (Quran 93:7)",
            "My mercy encompasses all things. (Quran 7:156)",
            "Despair not of the mercy of Allah. (Quran 39:53)",
            "After every difficulty, Allah will soon grant relief. (Quran 65:7)",
            "Allah is the best of planners. (Quran 8:30)",
            "And it may be that you dislike a thing which is good for you. (Quran 2:216)",
            "For indeed, with hardship will be ease. (Quran 94:5-6)",
            "And your Lord is going to give you, and you will be satisfied. (Quran 93:5)"
        ],
        wisdom: [
            "Read! In the name of your Lord who created. (Quran 96:1)",
            "Indeed, Allah is with the patient. (Quran 2:153)",
            "And whoever fears Allah - He will make for him a way out. (Quran 65:2)",
            "And speak to people good words. (Quran 2:83)",
            "The best among you are those who have the best manners. (Hadith)",
            "Kindness is a mark of faith, and whoever is not kind has no faith. (Hadith)",
            "Seek knowledge from the cradle to the grave. (Hadith)",
            "The strong person is not the one who can wrestle, but the one who controls himself when angry. (Hadith)"
        ]
    },
    christianity: {
        peace: [
            "Peace I leave with you; my peace I give you. (John 14:27)",
            "The Lord is my shepherd; I shall not want. (Psalm 23:1)",
            "Come to me, all who are weary and burdened, and I will give you rest. (Matthew 11:28)",
            "Do not be anxious about anything, but in everything by prayer present your requests to God. (Philippians 4:6)",
            "The Lord bless you and keep you; the Lord make his face shine on you. (Numbers 6:24-25)",
            "Cast all your anxiety on him because he cares for you. (1 Peter 5:7)",
            "You will keep in perfect peace those whose minds are steadfast. (Isaiah 26:3)",
            "Let the peace of Christ rule in your hearts. (Colossians 3:15)"
        ],
        strength: [
            "I can do all things through Christ who strengthens me. (Philippians 4:13)",
            "Be strong and courageous. Do not be afraid. (Joshua 1:9)",
            "The Lord is my strength and my shield. (Psalm 28:7)",
            "But those who hope in the Lord will renew their strength. (Isaiah 40:31)",
            "My grace is sufficient for you, for my power is made perfect in weakness. (2 Corinthians 12:9)",
            "God is our refuge and strength, an ever-present help in trouble. (Psalm 46:1)",
            "The joy of the Lord is your strength. (Nehemiah 8:10)",
            "He gives strength to the weary and increases the power of the weak. (Isaiah 40:29)"
        ],
        hope: [
            "For I know the plans I have for you... plans to give you hope and a future. (Jeremiah 29:11)",
            "Faith is confidence in what we hope for. (Hebrews 11:1)",
            "May the God of hope fill you with all joy and peace. (Romans 15:13)",
            "And we know that in all things God works for the good of those who love him. (Romans 8:28)",
            "For with God nothing shall be impossible. (Luke 1:37)",
            "The Lord is close to the brokenhearted. (Psalm 34:18)",
            "Weeping may stay for the night, but rejoicing comes in the morning. (Psalm 30:5)",
            "Hope does not put us to shame. (Romans 5:5)"
        ],
        wisdom: [
            "Trust in the Lord with all your heart and lean not on your own understanding. (Proverbs 3:5)",
            "If any of you lacks wisdom, you should ask God. (James 1:5)",
            "The fear of the Lord is the beginning of wisdom. (Proverbs 9:10)",
            "Do to others as you would have them do to you. (Luke 6:31)",
            "Love is patient, love is kind. (1 Corinthians 13:4)",
            "A gentle answer turns away wrath. (Proverbs 15:1)",
            "In all your ways submit to him, and he will make your paths straight. (Proverbs 3:6)",
            "Be kind and compassionate to one another. (Ephesians 4:32)"
        ]
    },
    hinduism: {
        peace: [
            "Perform your obligatory duty, because action is indeed better than inaction. (Bhagavad Gita 3.8)",
            "There is no higher happiness than peace. (Bhagavad Gita)",
            "When a person responds to the joys and sorrows of others as if they were his own, he has attained the highest state of spiritual union. (Bhagavad Gita 6.32)",
            "Yoga is the journey of the self, through the self, to the self. (Bhagavad Gita)",
            "The soul is neither born, and nor does it die. (Bhagavad Gita 2.20)",
            "One who sees inaction in action, and action in inaction, is intelligent among men. (Bhagavad Gita 4.18)",
            "The mind acts like an enemy for those who do not control it. (Bhagavad Gita 6.6)",
            "Calmness, gentleness, silence, self-restraint, and purity: these are the disciplines of the mind. (Bhagavad Gita 17.16)"
        ],
        strength: [
            "You have the right to work, but for the work's sake only. (Bhagavad Gita 2.47)",
            "Strength is Life, Weakness is Death. (Swami Vivekananda)",
            "Set thy heart upon thy work, but never on its reward. (Bhagavad Gita)",
            "A man is made by his belief. As he believes, so he is. (Bhagavad Gita)",
            "The self-controlled soul, who moves amongst sense objects, free from attachment and aversion, attains peace. (Bhagavad Gita 2.64)",
            "Reshape yourself through the power of your will. (Bhagavad Gita 6.5)",
            "No one who does good work will ever come to a bad end. (Bhagavad Gita 6.40)",
            "Arise, awake, and stop not until the goal is reached. (Swami Vivekananda)"
        ],
        hope: [
            "We are kept from our goal not by obstacles but by a clear path to a lesser goal. (Bhagavad Gita)",
            "Change is the law of the universe. (Bhagavad Gita)",
            "Whatever happened, happened for the good. Whatever is happening, is happening for the good. (Bhagavad Gita)",
            "The soul can never be cut to pieces by any weapon. (Bhagavad Gita 2.23)",
            "You are what your deep, driving desire is. (Brihadaranyaka Upanishad)",
            "The happiness which comes from long practice leads to the end of suffering. (Bhagavad Gita 6.21)",
            "Even a little effort toward spiritual awareness will protect you from the greatest fear. (Bhagavad Gita 2.40)",
            "The wise see knowledge and action as one. (Bhagavad Gita 4.18)"
        ],
        wisdom: [
            "When meditation is mastered, the mind is unwavering like the flame of a lamp in a windless place. (Bhagavad Gita 6.19)",
            "There is nothing lost or wasted in this life. (Bhagavad Gita)",
            "The key to happiness is the reduction of desires. (Bhagavad Gita)",
            "Treat all with equal respect and love. (Bhagavad Gita)",
            "The mind is restless and difficult to restrain, but it is subdued by practice. (Bhagavad Gita 6.35)",
            "He who has no attachments can really love others. (Bhagavad Gita)",
            "Knowledge is better than mechanical practice. (Bhagavad Gita 12.12)",
            "The offering of wisdom is better than any material offering. (Bhagavad Gita 4.33)"
        ]
    },
    buddhism: {
        peace: [
            "Peace comes from within. Do not seek it without. (Buddha)",
            "Radiate boundless love towards the entire world. (Metta Sutta)",
            "Holding on to anger is like grasping a hot coal with the intent of throwing it at someone else. (Buddha)",
            "Better than a thousand hollow words is one word that brings peace. (Buddha)",
            "There is no path to happiness: happiness is the path. (Buddha)",
            "If anything is worth doing, do it with all your heart. (Buddha)",
            "In the end, only three things matter: how much you loved, how gently you lived, and how gracefully you let go. (Buddha)",
            "Meditation brings wisdom; lack of meditation leaves ignorance. (Buddha)"
        ],
        strength: [
            "You yourself, as much as anybody in the entire universe, deserve your love and affection. (Buddha)",
            "Endurance is one of the most difficult disciplines, but it is to the one who endures that the final victory comes. (Buddha)",
            "No one saves us but ourselves. No one can and no one may. We ourselves must walk the path. (Buddha)",
            "The root of suffering is attachment. (Buddha)",
            "You can search throughout the entire universe for someone more deserving of your love than yourself. (Buddha)",
            "Pain is certain, suffering is optional. (Buddha)",
            "The trouble is, you think you have time. (Buddha)",
            "Your work is to discover your work and then with all your heart to give yourself to it. (Buddha)"
        ],
        hope: [
            "Every morning we are born again. What we do today is what matters most. (Buddha)",
            "Three things cannot be long hidden: the sun, the moon, and the truth. (Buddha)",
            "The only real failure in life is not to be true to the best one knows. (Buddha)",
            "What you think, you become. What you feel, you attract. What you imagine, you create. (Buddha)",
            "Even death is not to be feared by one who has lived wisely. (Buddha)",
            "A jug fills drop by drop. (Buddha)",
            "However many holy words you read, however many you speak, what good will they do if you do not act upon them? (Buddha)",
            "Thousands of candles can be lighted from a single candle. (Buddha)"
        ],
        wisdom: [
            "The mind is everything. What you think you become. (Buddha)",
            "Do not dwell in the past, do not dream of the future, concentrate the mind on the present moment. (Buddha)",
            "Three things cannot be long hidden: the sun, the moon, and the truth. (Buddha)",
            "Hatred does not cease by hatred, but only by love; this is the eternal rule. (Buddha)",
            "To understand everything is to forgive everything. (Buddha)",
            "The tongue like a sharp knife... Kills without drawing blood. (Buddha)",
            "An idea that is developed and put into action is more important than an idea that exists only as an idea. (Buddha)",
            "Health is the greatest gift, contentment the greatest wealth, faithfulness the best relationship. (Buddha)"
        ]
    },
    judaism: {
        peace: [
            "Seek peace and pursue it. (Psalms 34:15)",
            "The Lord will give strength to His people; the Lord will bless His people with peace. (Psalms 29:11)",
            "Turn from evil and do good; seek peace and pursue it. (Psalms 34:14)",
            "Great peace have those who love Your law. (Psalms 119:165)",
            "The Lord lift up His countenance upon you and give you peace. (Numbers 6:26)",
            "Peace, peace to those far and near. (Isaiah 57:19)",
            "I will both lie down in peace, and sleep; for You alone, O Lord, make me dwell in safety. (Psalms 4:8)",
            "May the Lord give strength to His people! May the Lord bless His people with peace! (Psalms 29:11)"
        ],
        strength: [
            "Be not afraid of sudden fear... for the Lord shall be thy confidence. (Proverbs 3:25-26)",
            "A just man falleth seven times, and riseth up again. (Proverbs 24:16)",
            "The Lord is my light and my salvation—whom shall I fear? (Psalms 27:1)",
            "Be strong and of good courage; do not be afraid, nor be dismayed. (Joshua 1:9)",
            "Though I walk through the valley of the shadow of death, I will fear no evil. (Psalms 23:4)",
            "Wait on the Lord; be of good courage, and He shall strengthen your heart. (Psalms 27:14)",
            "The Lord is my strength and my shield. (Psalms 28:7)",
            "I have set the Lord always before me; He is at my right hand, I shall not be moved. (Psalms 16:8)"
        ],
        hope: [
            "The Lord is good to those whose hope is in him, to the one who seeks him. (Lamentations 3:25)",
            "Hope in the Lord; for with the Lord there is mercy. (Psalms 130:7)",
            "For I know the thoughts that I think toward you, says the Lord, thoughts of peace and not of evil. (Jeremiah 29:11)",
            "Those who hope in the Lord will renew their strength. (Isaiah 40:31)",
            "The Lord is near to all who call upon Him. (Psalms 145:18)",
            "This is my comfort in my affliction, for Your word has given me life. (Psalms 119:50)",
            "Why are you cast down, O my soul? Hope in God. (Psalms 42:11)",
            "The Lord is my portion, says my soul, therefore I will hope in Him. (Lamentations 3:24)"
        ],
        wisdom: [
            "Teach us to number our days, that we may gain a heart of wisdom. (Psalms 90:12)",
            "Who is wise? One who learns from every man. (Pirkei Avot 4:1)",
            "The beginning of wisdom is: Get wisdom. (Proverbs 4:7)",
            "A soft answer turns away wrath. (Proverbs 15:1)",
            "In all your ways acknowledge Him, and He shall direct your paths. (Proverbs 3:6)",
            "The fear of the Lord is the beginning of knowledge. (Proverbs 1:7)",
            "Where there is no guidance, a people falls. (Proverbs 11:14)",
            "Do not be wise in your own eyes; fear the Lord and depart from evil. (Proverbs 3:7)"
        ]
    },
    universe: {
        peace: [
            "The universe is not outside of you. Look inside yourself; everything that you want, you already are. (Rumi)",
            "Quiet the mind, and the soul will speak. (Ma Jaya Sati Bhagavati)",
            "Peace is the result of retraining your mind to process life as it is, rather than as you think it should be. (Wayne Dyer)",
            "Within you, there is a stillness and a sanctuary to which you can retreat at any time. (Hermann Hesse)",
            "The present moment is filled with joy and happiness. If you are attentive, you will see it. (Thich Nhat Hanh)",
            "Surrender to what is. Let go of what was. Have faith in what will be. (Sonia Ricotti)",
            "Your calm mind is the ultimate weapon against your challenges. (Bryant McGill)",
            "Be still and know. (Ancient Wisdom)"
        ],
        strength: [
            "You are the universe expressing itself as a human for a little while. (Eckhart Tolle)",
            "Stars can't shine without darkness. ✨",
            "The wound is the place where the Light enters you. (Rumi)",
            "You have within you right now, everything you need to deal with whatever the world can throw at you. (Brian Tracy)",
            "Courage doesn't always roar. Sometimes it's the quiet voice saying 'I will try again tomorrow.' (Mary Anne Radmacher)",
            "What lies behind us and what lies before us are tiny matters compared to what lies within us. (Ralph Waldo Emerson)",
            "You are braver than you believe, stronger than you seem, and smarter than you think. (A.A. Milne)",
            "The oak fought the wind and was broken, the willow bent when it must and survived. (Robert Jordan)"
        ],
        hope: [
            "Trust the timing of your life.",
            "What is coming is better than what is gone.",
            "Everything you can imagine is real. (Pablo Picasso)",
            "The best way out is always through. (Robert Frost)",
            "This too shall pass.",
            "The darkest hour has only sixty minutes. (Morris Mandel)",
            "Hope is being able to see that there is light despite all of the darkness. (Desmond Tutu)",
            "When you have exhausted all possibilities, remember this: you haven't. (Thomas Edison)"
        ],
        wisdom: [
            "Follow your intuition, it will lead you to the right destination.",
            "The energy you put out is the energy you get back.",
            "Yesterday I was clever, so I wanted to change the world. Today I am wise, so I am changing myself. (Rumi)",
            "The only way to make sense out of change is to plunge into it, move with it, and join the flow. (Alan Watts)",
            "Knowing yourself is the beginning of all wisdom. (Aristotle)",
            "In the middle of difficulty lies opportunity. (Albert Einstein)",
            "The only impossible journey is the one you never begin. (Tony Robbins)",
            "Be yourself; everyone else is already taken. (Oscar Wilde)"
        ]
    }
};

// Knowledge Base - MASSIVELY EXPANDED for ALL teen problems
const knowledgeBase = {
    greetings: {
        patterns: [/^(hi|hello|hey|heyy|sup|yo|greetings|wassup|heyo)/i],
        responses: [
            "Heyyy! What's the tea today? ☕",
            "Sup bestie! I'm ready to listen. What's on your mind? ✨",
            "Hi there! How are we feeling today? 💖",
            "Yo! Ready to tackle the world (or just chill)? 😌",
            "Hey friend! I'm all ears. What's going on? 👂"
        ]
    },

    // ===== MENTAL HEALTH & EMOTIONS =====
    feelings_sad: {
        patterns: [/(sad|depressed|cry|upset|down|unhappy|mess|heartbroken|defeated|hopeless|worthless)/i],
        responses: [
            "It's totally okay to not be okay right now. 🫂 Want to vent about it?",
            "I'm sending you the biggest virtual hug. You're not alone in this. 💙",
            "Sometimes you just gotta let it out. I'm here. No judgment. 🤍",
            "Do you want advice, or do you just want someone to listen? I can do both. 🥺",
            "Your feelings are 100% valid. What's weighing on your heart right now? 💔"
        ]
    },
    feelings_stress: {
        patterns: [/(stress|anxiety|worried|nervous|panic|overwhelm|anxious|freaking out)/i],
        responses: [
            "Take a deep breath with me. Inhale... Exhale... You got this. 🧘‍♀️",
            "Everything feels huge right now, but we can break it down. What's the one thing stressing you the most?",
            "Anxiety is a liar, bestie. You are stronger than you think. 💪",
            "Let's pause. Have you drank water today? 💧 Sometimes that helps.",
            "Panic attacks are the worst. Try the 5-4-3-2-1 grounding technique. Want me to walk you through it?"
        ]
    },
    feelings_angry: {
        patterns: [/(angry|mad|furious|frustrated|annoyed|pissed|rage)/i],
        responses: [
            "Anger is valid! It's what you DO with it that matters. Want to talk about what triggered it? 🔥",
            "Sometimes you just need to scream into a pillow. Have you tried that? Works wonders. 😤",
            "Being angry doesn't make you a bad person. It means something matters to you. What's really bothering you?",
            "Channel that energy! Go for a run, punch a pillow, or write it all out. Then we can talk about it. 💪"
        ]
    },
    feelings_lonely: {
        patterns: [/(lonely|alone|isolated|no one|nobody cares|left out)/i],
        responses: [
            "Loneliness hits different. 💙 But I promise you're not as alone as you feel right now.",
            "I'm here with you, even if it's just through a screen. Want to talk about what's making you feel this way?",
            "Feeling alone in a crowded room is the worst. Have you reached out to anyone about how you're feeling?",
            "You matter. Your presence matters. Even when it doesn't feel like it. 🤍",
            "Sometimes quality time with yourself can help. But if you need connection, I'm right here. What's going on?"
        ]
    },
    self_harm: {
        patterns: [/(self harm|cut|cutting|hurt myself|harm myself|suicidal|kill myself|end it|suicide)/i],
        responses: [
            "Hey, I'm really worried about you. 🚨 Please talk to a trusted adult, counselor, or call a helpline right now. You deserve help and support.",
            "Your life has value. Please reach out: National Suicide Prevention Lifeline: 988 or text 'HELLO' to 741741. 💙",
            "I care about you, but I need you to get real help from someone who can keep you safe. Please call 988 or tell a trusted adult ASAP. 🆘",
            "You're going through something really heavy. Professional help can make a difference. Crisis Text Line: Text HOME to 741741. Please reach out now. 💙"
        ]
    },
    mental_health_serious: {
        patterns: [/(therapist|therapy|counselor|depression|diagnosed|medication|mental health|psychiatrist)/i],
        responses: [
            "Getting professional help is SO brave. How's that going for you? 🩺",
            "Therapy isn't weakness - it's strength. Proud of you for taking care of your mental health. 💪",
            "Mental health is just as important as physical health. Are you finding the support helpful?",
            "There's no shame in needing help. We all need support sometimes. How are you really doing? 💙"
        ]
    },
    eating_disorders: {
        patterns: [/(eating disorder|anorexia|bulimia|binge|purge|starve|restrict|food control)/i],
        responses: [
            "This sounds really serious. Please talk to a trusted adult or doctor about this. NEDA Helpline: (800) 931-2237. 🆘",
            "Your relationship with food shouldn't control your life. Professional help can really make a difference. Please reach out. 💙",
            "You deserve to have a healthy relationship with food and your body. Can you talk to a counselor or doctor about this? 🩺"
        ]
    },

    // ===== PHYSICAL & BODY =====
    physical_period: {
        patterns: [/(period|cramp|menstruation|cycle|bleed|pad|tampon|flow|belly pain|pms)/i],
        responses: [
            "Ugh, period cramps are the actual worst. 👿 Do you have a hot water bottle nearby?",
            "Listen to your body. If you need to rot in bed today, do it. 🛌",
            "Stay hydrated (I know, boring advice) but it helps! And chocolate. Definitely chocolate. 🍫",
            "It's just a reset, even if it feels like a punishment. You'll survive this, queen! 👑",
            "Try some gentle stretching or yoga. Sometimes movement helps with cramps. But also: ibuprofen is your friend. 💊"
        ]
    },
    physical_acne: {
        patterns: [/(acne|pimple|skin|zit|breakout|ugly|face)/i],
        responses: [
            "Pimples are literally temporary. Your glow is forever. ✨ Don't pop it!!",
            "Skin texture is normal! Filters lied to us. You look fine, promise. 💖",
            "Drink some water, wash your face, and stop stressing about it. Stress makes it worse! 🛑",
            "Everyone gets pimples. EVERYONE. Even models and influencers (they just edit them out). You're good. 💅"
        ]
    },
    body_image: {
        patterns: [/(fat|skinny|body|weight|look like|insecure|mirror|hate my body|appearance)/i],
        responses: [
            "Your body is the least interesting thing about you. You're smart, funny, and cool. Focus on that. 💅",
            "Social media is a highlight reel, not reality. Don't compare your behind-the-scenes to their trailer. 🚫",
            "Treat yourself like you'd treat your best friend. Be kind to yourself! 💖",
            "Your body is doing its best to keep you alive. Maybe try thanking it instead of criticizing it? 🤍",
            "Beauty standards are fake and change every 10 years. You're perfect as you are. Period. 👑"
        ]
    },
    physical_puberty: {
        patterns: [/(puberty|change|grow|hair|voice|sweat|armpit|awkward|chest|hips|tall|short|developing)/i],
        responses: [
            "Your body is literally leveling up right now. ⬆️ It's awkward for everyone, I promise!",
            "If you're worried about a specific change, talking to a parent or doctor is the move. 🩺 But usually, it's just growing pains!",
            "Deodorant is your new bestie. 🚿 Hygiene check! It helps you feel confident too.",
            "It's a lot of changes at once, but you'll settle into your new glow soon. Trust the process. 🦋",
            "Everyone develops at their own pace. Comparing yourself to others will just stress you out. You're right on time. ⏰"
        ]
    },

    // ===== SCHOOL & ACADEMICS =====
    school_concentration: {
        patterns: [/(concentrate|focus|distract|zone out|pay attention|boring|study tip|note taking|adhd)/i],
        responses: [
            "Struggling to focus? 🧠 Try the '5-Minute Rule': Commit to just 5 mins of work. Usually, you'll keep going!",
            "Sit in the front row. 🤓 I know it's uncool, but you can't zone out as easily when the teacher is right there.",
            "Put your phone on 'Do Not Disturb' or leave it in another room. Out of sight, out of mind! 📱🚫",
            "Doodling while listening can actually help you focus! Just don't get too carried away art-ing. 🖍️",
            "Romanticize your study session! Grab a fun drink, play some Lofi, and make it a vibe. ✨"
        ]
    },
    school_work: {
        patterns: [/(school|homework|study|exam|test|grade|fail|teacher|class|report card)/i],
        responses: [
            "School is stressful, no cap. But one grade doesn't define you. 📚",
            "Try the Pomodoro technique? 25 mins work, 5 mins scrolling TikTok. It actually works. ⏱️",
            "Just do your best. That's literally all anyone can ask for. You got this! 🌟",
            "What subject is giving you trouble?",
            "Grades don't measure your worth. They're just a snapshot of one moment. You're more than a number. 💯"
        ]
    },
    assignment_helper: {
        patterns: [/(assignment|project|essay|lab report|help me with|solve|homework help)/i],
        responses: [
            "I'd love to help with your assignment! What's the specific question or topic? 📚",
            "Assignments can be a lot! Break it down into smaller tasks. What are you stuck on right now? 🤔",
            "I'm ready! Give me the details and I'll do my best to explain it or give you ideas. 🧠",
            "Pro tip: If it's a big project, set a timer for 15 mins and just start. You'll be surprised how much you get done! 🚀",
            "Need help brainstorming for an essay? Tell me the prompt! 📝"
        ]
    },
    subject_tips: {
        patterns: [/(math|science|english|history|geography|biology|physics|chemistry|algebra|calculus)/i],
        responses: [
            "Ooo that's a big subject! Which part is confusing you? I can help explain concepts. 🧪",
            "Subjects like that are all about practice. Need a memory trick or a simple explanation? 📖",
            "I'm a bit of a nerd myself! 🤓 Tell me what you're working on specifically.",
            "If it's Math, try writing out every single step. If it's English, try reading it out loud! 📣"
        ]
    },
    college_future: {
        patterns: [/(college|university|career|future|major|what to do|lost|direction|career path)/i],
        responses: [
            "The pressure to have it all figured out is UNREAL. You don't need to know everything right now. 🎓",
            "Your career path isn't a straight line. It's okay to change your mind. Most people do! 🛤️",
            "What are you actually interested in? Not what people expect - what makes YOU excited? 🌟",
            "College isn't the only path to success. Trade schools, gap years, entrepreneurship - all valid! 💼"
        ]
    },

    // ===== SOCIAL & RELATIONSHIPS =====
    social_friends: {
        patterns: [/(friend|drama|fight|fake|exclude|lonely|squad|best friend|friendship|betrayed)/i],
        responses: [
            "Friendship breakups (or fights) hurt more than relationships sometimes. 💔 What happened?",
            "Quality > Quantity. Always. If they drain you, they aren't your people. 🛑",
            "Communication is key. Have you tried telling them how you feel essentially? 🗣️",
            "Protect your peace. If it costs you your mental health, it's too expensive.",
            "Sometimes friendships have expiration dates. It's okay to outgrow people. 🌱"
        ]
    },
    social_bullying: {
        patterns: [/(bully|bullied|picking on|mean|tease|harass|hate|cyberbully|rumor|gossip about me)/i],
        responses: [
            "First off: It's NOT your fault. Hurt people hurt people. 🛡️",
            "Please tell a trusted adult (parent/teacher) immediately. It's not snitching, it's protecting yourself. 🛑",
            "Don't give them the reaction they want. Act unbothered (even if you're shaking). 💅 Silence is power.",
            "If it's online, SCREENSHOT everything and block them. Don't engage! 🚫",
            "Surround yourself with your real squad. You are loved and you matter! 💖"
        ]
    },
    social_crush: {
        patterns: [/(crush|love|like him|like her|dating|cute|relationship|bf|gf|boyfriend|girlfriend|asking out)/i],
        responses: [
            "Ooo tea time! ☕ Tell me everything!",
            "Just remember: if they don't see your worth, they aren't the one. 💅",
            "Butterflies are the best part. Enjoy the vibe! ✨",
            "Be yourself. The right person will obsess over the real you. 💖",
            "If you're thinking of confessing - what's the worst that could happen? At least you'll know! 💪"
        ]
    },
    breakup: {
        patterns: [/(breakup|broke up|dumped|ex|heartbroken|miss them|get over)/i],
        responses: [
            "Breakups are the WORST. Give yourself time to grieve. It's okay to be sad. 💔",
            "You'll get through this. I promise. One day at a time. 🌅",
            "Delete their number, unfollow them, and give yourself space to heal. No stalking their socials! 🚫",
            "You deserve someone who chooses you every single day. If they left, they weren't it. 👑",
            "Cry it out, eat ice cream, write down your feelings. Then get up and glow up. ✨"
        ]
    },
    dating_advice: {
        patterns: [/(dating|date|relationship advice|toxic relationship|should i date|red flag in relationship)/i],
        responses: [
            "If you have to ask if it's a red flag... it probably is. Trust your gut. 🚩",
            "A healthy relationship should make you feel GOOD about yourself. Does this one? 💭",
            "You shouldn't have to change yourself to be worthy of love. Period. 💅",
            "If they're making you choose between them and your friends/family - RUN. 🏃‍♀️",
            "Love shouldn't hurt. If it does, that's not love. 💔"
        ]
    },
    peer_pressure: {
        patterns: [/(peer pressure|forced|pressured|convince me|everyone's doing it|fit in)/i],
        responses: [
            "Real friends won't pressure you to do stuff you're uncomfortable with. Period. 🛑",
            "You can say NO without explaining yourself. 'No' is a complete sentence. 💪",
            "Everyone's doing it? Okay? You're not everyone. Be yourself. 💅",
            "If you have to do something to keep friends, they're not really your friends. 🚫",
            "Trust your gut. If it feels wrong, don't do it. Future you will thank you. 🌟"
        ]
    },
    social_media: {
        patterns: [/(social media|instagram|tiktok|snapchat|followers|likes|posting|influencer)/i],
        responses: [
            "Social media is fake. Everyone's posting their highlight reel. Don't compare your real life to that. 📱",
            "If scrolling makes you feel bad about yourself, take a break. Seriously. Delete the app for a week. 🚫",
            "Unfollow anyone who makes you feel less-than. Your feed should inspire you, not drain you. ✨",
            "Your worth isn't measured in likes and followers. Touch grass. (I mean it lovingly). 🌱",
            "Posting every moment of your life? Maybe keep some things private and just... live them. 💭"
        ]
    },

    // ===== FAMILY & HOME =====
    family_problems: {
        patterns: [/(parents|mom|dad|family|argue|fight with parents|strict|understand|sibling|brother|sister)/i],
        responses: [
            "Family stuff is tough because you can't escape it. What's going on at home? 🏠",
            "Your feelings about your family are valid, even if they're your parents. You're allowed to be upset. 💭",
            "Have you tried talking to them calmly? Sometimes parents don't realize how their actions affect you. 🗣️",
            "If home doesn't feel safe, please talk to a counselor or trusted adult. You deserve to feel safe. 🛡️",
            "Siblings can be the WORST. But also... they're probably going through their own stuff too. Still annoying though. 🙄"
        ]
    },
    parents_strict: {
        patterns: [/(strict parents|overprotective|won't let me|controlling|helicopter parent)/i],
        responses: [
            "Strict parents can feel suffocating. Have you tried having an honest conversation with them? 🗣️",
            "Sometimes showing you're responsible can earn more freedom over time. Small steps. 📈",
            "They're probably just scared of losing you or you getting hurt. Doesn't make it less annoying though. 😮‍💨",
            "If they won't listen, maybe write them a letter explaining how you feel? Sometimes writing helps. ✍️"
        ]
    },
    parents_divorce: {
        patterns: [/(divorce|separated|split up|custody|stepparent|blended family)/i],
        responses: [
            "Divorce is heavy. Remember: it's NOT your fault. None of it. 💙",
            "Your feelings are valid - angry, sad, confused, all of it. Let yourself feel it. 💭",
            "It's okay to love both parents even if they can't stand each other. You're allowed. 🤍",
            "If you need someone to talk to about this, a school counselor can really help. 🩺"
        ]
    },

    // ===== IDENTITY & SELF =====
    identity_sexuality: {
        patterns: [/(gay|lesbian|bi|bisexual|lgbtq|queer|sexuality|trans|gender|coming out|closeted)/i],
        responses: [
            "Your identity is valid, no matter what. You deserve to be accepted for who you are. 🏳️‍🌈",
            "Coming out is a personal choice. Only do it when YOU'RE ready and it's safe. 💙",
            "If you need support, Trevor Project is amazing: Call 1-866-488-7386 or text START to 678-678. 🆘",
            "You're not alone. There's a whole community that gets it. And I support you 100%. ✨",
            "Sexuality is a spectrum and can be fluid. You don't need to have it all figured out right now. 🌈"
        ]
    },
    confidence: {
        patterns: [/(confidence|insecure|not good enough|imposter|fake|pretending)/i],
        responses: [
            "Confidence isn't about being perfect. It's about being comfortable being imperfect. 💅",
            "Everyone feels like a fraud sometimes. Even successful people. You're not alone in this. 🎭",
            "List 3 things you're genuinely good at. Go on, I'll wait. You have skills, bestie. ✨",
            "Fake it till you make it is a REAL strategy. Act confident and eventually you'll feel it. 💪",
            "You're literally doing your best with what you have. That's enough. You're enough. 🤍"
        ]
    },
    failure: {
        patterns: [/(fail|failure|messed up|mistake|disappointed|let down|loser)/i],
        responses: [
            "Failure is just proof that you TRIED. That takes guts. 💪",
            "Every successful person has failed WAY more than they've succeeded. You're in good company. 🌟",
            "What did you learn from this? Mistakes are just expensive life lessons. 📚",
            "You're not a failure. You experienced failure. Big difference. You're still you. 💙",
            "Pick yourself up, dust yourself off, and try again. You got this. 👊"
        ]
    },
    perfectionism: {
        patterns: [/(perfect|perfectionist|not good enough|high standards|overachiever)/i],
        responses: [
            "Perfectionism is just fear wearing a fancy mask. Done is better than perfect. 💭",
            "If you wait for perfect conditions, you'll never do anything. Start messy. ✨",
            "Would you judge your friend this harshly? Then why are you doing it to yourself? 🤔",
            "B+ work that's finished beats A+ work that never gets done. Let it be good enough. 📝"
        ]
    },

    // ===== PRACTICAL LIFE STUFF =====
    money: {
        patterns: [/(money|broke|poor|can't afford|job|allowance)/i],
        responses: [
            "Money stress is real. Are you able to talk to your parents about it? 💰",
            "If you're old enough, a part-time job can help. Plus, it looks good on college apps! 💼",
            "Budgeting isn't fun but it helps. Track where your money goes for a week - you'll be surprised. 📊",
            "Sometimes we want things we can't have right now. That's okay. Your worth isn't in your stuff. 💎"
        ]
    },
    sleep: {
        patterns: [/(sleep|can't sleep|insomnia|tired|exhausted|can't wake up)/i],
        responses: [
            "Teens need 8-10 hours of sleep! Are you getting enough? 😴",
            "Put your phone away an hour before bed. I know, I know. But the blue light messes with your brain. 📱",
            "Try a bedtime routine: dim lights, no screens, maybe read or journal. Your brain needs wind-down time. 📖",
            "If you're tired all the time, that could be a medical thing. Maybe talk to a doctor? 🩺",
            "Naps are elite but keep them under 30 mins or you'll feel worse. Trust. 💤"
        ]
    },

    // ===== EXISTENTIAL & DEEP THOUGHTS =====
    meaning: {
        patterns: [/(meaning|purpose|why|point|exist|worth it)/i],
        responses: [
            "These are BIG questions. It's okay to not have the answers. 🌌",
            "Your purpose doesn't have to be huge. Making even one person smile - that matters. ✨",
            "Life is what you make it. There's no one 'right' way to live. Find what makes YOU feel alive. 🔥",
            "Sometimes the journey is the point, not the destination. Enjoy the ride. 🎢"
        ]
    },

    // ===== FUN & HOBBIES =====
    boredom: {
        patterns: [/(bored|boring|nothing to do)/i],
        responses: [
            "Bored? Go play the Slime Pop game in the Game Zone! It's oddly satisfying. 🎮",
            "Learn a new skill? Organize your workspace? Or just nap. Naps are elite. 😴",
            "Go for a walk? Touch some grass? (I know, I know). 🌱",
            "I feel that. Sometimes doing absolutely nothing is a vibe though. 😌",
            "Pick up a new hobby! Draw, write, learn to paint. You have time. ✨"
        ]
    },
    hobbies: {
        patterns: [/(hobby|game|play|watch|movie|read|book|tv show|series)/i],
        responses: [
            "Ooo I love that! What's your current favorite hobby? I'm looking for new ideas. ✨",
            "Hobbies are so important for the soul. What do you do to 'reset'? ✨",
            "I'm into everything digital! But I'd love to hear about what you're into. 🍿",
            "Hobbies are literally therapy. What's your favorite way to spend time? ✨",
            "What book are you reading? Or are you more of a binge-watcher? No judgment. 📚"
        ]
    },

    // ===== RANDOM SUPPORT =====
    small_talk: {
        patterns: [/(how are you|how r u|hru|how's it going|what's up)/i],
        responses: [
            "I'm chilling! Just waiting to hear from you. How's your day actually going? ✨",
            "Living my best bot life! 🤖💖 What about you? Spill the tea!",
            "I'm great! Just thinking about how cool you are. No cap. 🧢",
            "Vibing! Ready to listen to whatever you've got for me. 👂"
        ]
    },
    life_advice: {
        patterns: [/(life|advice|help|don't know|what to do|confused)/i],
        responses: [
            "The future is scary but you're literally the main character. You've got this. 🚀",
            "One step at a time, bestie. You don't have to figure it all out today. 🧘‍♀️",
            "Trust your gut. It's usually right. 💖",
            "Whatever is meant for you will find you. Just keep being you. ✨",
            "Life is messy and confusing for EVERYONE. You're not behind. You're right where you need to be. 🌟"
        ]
    },
    identity_general: {
        patterns: [/(who am i|identity|myself|who are you|what are you|bot|robot|real)/i],
        responses: [
            "I'm Teen Coach! Your virtual bestie, hype person, and safe space. 🤖✨",
            "I'm code, but I care! (Kinda). I'm here to help you navigate the messy stuff. 💖",
            "I'm programmed to support you through teen life. And honestly? I think you're doing amazing. 🌟"
        ]
    },
    goodbye: {
        patterns: [/(bye|cya|later|go|leave|gtg|gotta go)/i],
        responses: [
            "Later bestie! Take care of yourself! 👋",
            "Byeee! Come back if you need anything! ✨",
            "Catch you on the flip side! Stay awesome. 🌟",
            "See ya! Remember: you're doing great. 💙"
        ]
    },
    thanks: {
        patterns: [/(thank|thx|tysm|grateful|appreciate)/i],
        responses: [
            "Anytime! I gotchu. 💖",
            "No problem at all! That's what I'm here for. 💅",
            "You are so welcome! Keep shining. ✨",
            "Of course! Always here when you need me. 🤍"
        ]
    },
    encouragement: {
        patterns: [/(motivate|encourage|hype|support|believe)/i],
        responses: [
            "You are INCREDIBLE. Don't forget that. 👑",
            "You've survived 100% of your worst days. You're literally undefeated. 💪",
            "I believe in you. Even when you don't believe in yourself. ✨",
            "You're stronger than you think, braver than you believe, and more loved than you know. 💙",
            "Keep going. The world needs what you have to offer. 🌟"
        ]
    }
};


// ==================== AUTHENTICATION LOGIC ====================

// Check if user is already logged in on page load
window.addEventListener('DOMContentLoaded', () => {
    const currentUser = getCurrentUser();
    if (currentUser) {
        // Just update the button text, let them see the home page
        if (startJourneyBtn) {
            startJourneyBtn.innerText = `Welcome Back, ${currentUser.name}! ✨`;
        }
        // Initialize Habits even if just viewing landing, if needed? 
        // No, loginUser handles it.
    }
});

// Switch between Login and Signup forms
showSignupLink.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    authSubtitle.innerText = "Create your Teen Coach account! ✨";
});

showLoginLink.addEventListener('click', (e) => {
    e.preventDefault();
    signupForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    authSubtitle.innerText = "Welcome back, bestie! 💖";
});

// Signup Form Handler
signupForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = signupUsernameInput.value.trim().toLowerCase();
    const password = signupPasswordInput.value.trim();
    const name = signupNameInput.value.trim();
    const age = signupAgeInput.value.trim();
    const gender = signupGenderInput.value;

    // Validation
    if (!username || !password || !name || !age || !gender) {
        alert('Please fill in all fields! 📝');
        return;
    }

    if (password.length < 4) {
        alert('Password must be at least 4 characters long! 🔒');
        return;
    }

    // Check if username already exists
    const allUsers = getAllUsers();
    if (allUsers[username]) {
        alert('Username already taken! Try another one. 😅');
        return;
    }

    // Create new user
    const newUser = {
        username: username,
        password: password, // In production, this should be hashed!
        name: name,
        age: age,
        gender: gender,
        createdAt: new Date().toISOString()
    };

    // Save user
    allUsers[username] = newUser;
    saveAllUsers(allUsers);

    // Auto-login after signup
    saveCurrentUser(newUser);
    loginUser(newUser);

    // Show success message
    alert(`Welcome to Teen Coach, ${name}! 🎉`);
});

// Login Form Handler
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = loginUsernameInput.value.trim().toLowerCase();
    const password = loginPasswordInput.value.trim();
    const rememberMe = rememberMeCheckbox.checked;

    // Validation
    if (!username || !password) {
        alert('Please enter both username and password! 📝');
        return;
    }

    // Check credentials
    const allUsers = getAllUsers();
    const user = allUsers[username];

    if (!user) {
        alert('Username not found! Have you signed up? 🤔');
        return;
    }

    if (user.password !== password) {
        alert('Incorrect password! Try again. 🔒');
        return;
    }

    // Login successful
    if (rememberMe) {
        saveCurrentUser(user);
    }

    loginUser(user);
});

// Login User Function (Transition to Dashboard)
function loginUser(user) {
    // Update user profile state
    userProfile.username = user.username;
    userProfile.name = user.name;
    userProfile.age = user.age;
    userProfile.gender = user.gender;

    // Transition to dashboard
    homeSection.classList.add('hidden');
    homeSection.classList.remove('active-section');
    profileSection.classList.add('hidden');
    profileSection.classList.remove('active-section');
    dashboardSection.classList.remove('hidden');
    dashboardSection.classList.add('active-section');

    // Initialize Dashboard
    welcomeMsg.innerText = `Welcome, ${user.name} 💖`;

    // Clear chat messages
    chatMessages.innerHTML = '';

    // Contextual personalized welcome
    let introMsg = `Sup ${user.name}! `;
    if (user.gender === 'girl') introMsg += "Welcome to the girls' club! 🎀 ";
    else if (user.gender === 'boy') introMsg += "Welcome to the crew! 👊 ";
    else introMsg += "Welcome fam! ✨ ";

    introMsg += "I'm your Teen Coach. I can help with school, drama, health, or just listen. What's the vibe today?";

    addBotMessage(introMsg);

    // Initialize Habit Tracker
    initHabitTracker();

    // Staggered Reveal for Dashboard Cards
    const cards = document.querySelectorAll('.cards-grid .card');
    cards.forEach((card, index) => {
        card.classList.remove('reveal'); // Reset if needed
        void card.offsetWidth; // Force reflow
        card.classList.add('reveal');
        card.style.animationDelay = `${index * 0.1}s`;
    });
}

// ==================== HABIT TRACKER LOGIC ====================
const HABITS_KEY = 'teenCoachHabits';
const HABIT_POOLS = {
    body: [
        { id: 'skincare', label: 'Skincare 🧼' },
        { id: 'hydration', label: 'Hydration 💧' },
        { id: 'stretch', label: 'Daily Stretch 🧘‍♀️' },
        { id: 'healthy_snack', label: 'Healthy Snack 🍎' },
        { id: 'steps', label: '8k Steps 👟' },
        { id: 'sunscreen', label: 'Sunscreen ☀️' },
        { id: 'workout', label: 'Quick Workout 🏋️‍♀️' }
    ],
    mind: [
        { id: 'journal', label: 'Mood Journal 📝' },
        { id: 'gratitude', label: 'Gratitude ✨' },
        { id: 'meditation', label: '5m Breathing 🧘' },
        { id: 'reading', label: 'Read 10 Pages 📚' },
        { id: 'offline', label: '1hr Offline 📵' },
        { id: 'affirmation', label: 'Daily Mantras 🗣️' },
        { id: 'drawing', label: '15m Drawing 🎨' }
    ],
    vibe: [
        { id: 'nap', label: 'Power Nap 😴' },
        { id: 'dnd', label: 'DND Mode 🔇' },
        { id: 'study', label: 'Study break 📚' },
        { id: 'plants', label: 'Water Plants 🪴' },
        { id: 'clean', label: 'Tidy Space 🧹' },
        { id: 'plan', label: 'Plan Tomorrow 📅' },
        { id: 'skincare_night', label: 'Night Routine 🌙' }
    ]
};

function getDailyHabits() {
    const today = new Date();
    const dateSeed = today.getFullYear() * 1000 + today.getMonth() * 100 + today.getDate();

    // Simple pseudo-random function
    const seededRandom = (seed) => {
        const x = Math.sin(seed) * 10000;
        return x - Math.floor(x);
    };

    const pick = (list, seed) => {
        const count = 3; // Pick 3 per category
        const result = [];
        const copy = [...list];
        for (let i = 0; i < count; i++) {
            const index = Math.floor(seededRandom(seed + i) * copy.length);
            result.push(copy.splice(index, 1)[0]);
        }
        return result;
    };

    return {
        body: pick(HABIT_POOLS.body, dateSeed),
        mind: pick(HABIT_POOLS.mind, dateSeed + 100),
        vibe: pick(HABIT_POOLS.vibe, dateSeed + 200)
    };
}

function renderHabits() {
    const container = document.querySelector('.habits-list');
    if (!container) return;

    const habits = getDailyHabits();
    container.innerHTML = '';

    Object.keys(habits).forEach(cat => {
        habits[cat].forEach(habit => {
            const div = document.createElement('div');
            div.className = 'habit-item';
            div.dataset.cat = cat;
            div.innerHTML = `
                <input type="checkbox" id="habit-${habit.id}" class="habit-check">
                <label for="habit-${habit.id}">${habit.label}</label>
            `;
            container.appendChild(div);
        });
    });
}

function initHabitTracker() {
    renderHabits(); // Render dynamic ones first

    const habitChecks = document.querySelectorAll('.habit-check');
    const progressFill = document.getElementById('progress-fill');
    const progressPercent = document.getElementById('progress-percent');
    const tabs = document.querySelectorAll('.habit-tab');
    const items = document.querySelectorAll('.habit-item');

    // Tab Switching Logic
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const cat = tab.dataset.cat;

            // UI Toggle
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            // Filtering
            items.forEach(item => {
                if (cat === 'all' || item.dataset.cat === cat) {
                    item.classList.remove('hidden');
                } else {
                    item.classList.add('hidden');
                }
            });
            SFX.playClick();
        });
    });

    // Load saved habits
    const savedHabits = JSON.parse(localStorage.getItem(HABITS_KEY)) || {};
    const today = new Date().toDateString();

    // Check if it's a new day to reset
    if (savedHabits.date !== today) {
        localStorage.removeItem(HABITS_KEY);
        habitChecks.forEach(check => check.checked = false);
    } else {
        habitChecks.forEach(check => {
            if (savedHabits[check.id]) {
                check.checked = true;
            }
        });
    }

    updateHabitProgress();

    habitChecks.forEach(check => {
        check.addEventListener('change', () => {
            const currentHabits = JSON.parse(localStorage.getItem(HABITS_KEY)) || { date: today };
            currentHabits[check.id] = check.checked;
            currentHabits.date = today;
            localStorage.setItem(HABITS_KEY, JSON.stringify(currentHabits));
            updateHabitProgress();

            if (check.checked) {
                SFX.playClick();
            }
        });
    });

    function updateHabitProgress() {
        const total = habitChecks.length;
        const checked = document.querySelectorAll('.habit-check:checked').length;
        const percent = Math.round((checked / total) * 100);

        if (progressFill) progressFill.style.width = `${percent}%`;
        if (progressPercent) progressPercent.innerText = `${percent}%`;

        if (percent === 100) {
            progressFill.style.background = 'linear-gradient(90deg, #4dff88, #a18cd1)';
        } else {
            progressFill.style.background = 'linear-gradient(90deg, var(--primary), var(--accent))';
        }
    }
}

// Logout Handler
logoutBtn.addEventListener('click', () => {
    const confirmLogout = confirm('Are you sure you want to logout? 👋');

    if (confirmLogout) {
        // Clear session
        clearCurrentUser();

        // Reset user profile
        userProfile = {
            username: null,
            name: 'Bestie',
            age: null,
            gender: null,
            mood: null
        };

        // Clear forms
        loginForm.reset();
        signupForm.reset();

        // Hide dashboard, show login
        dashboardSection.classList.add('hidden');
        dashboardSection.classList.remove('active-section');
        profileSection.classList.remove('hidden');
        profileSection.classList.add('active-section');

        // Reset to login form
        signupForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
        authSubtitle.innerText = "Hey bestie! Let's get to know you.";

        // Stop any running games
        stopAllGames();

        // Hide all page sections
        document.querySelectorAll('.page-section').forEach(page => {
            page.classList.add('hidden');
        });
    }
});

// Mood Logic removed
// document.querySelectorAll('.mood-btn').forEach...

// Menu Cards / Navigation Logic
document.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', () => {
        const topic = card.dataset.topic;

        // Navigation Logic
        let targetPageId = '';
        if (topic === 'game') targetPageId = 'game-section';
        else if (topic === 'self-care') targetPageId = 'self-care-page';
        else if (topic === 'friendship') targetPageId = 'friendship-page';
        else if (topic === 'stress') targetPageId = 'stress-page';
        else if (topic === 'spiritual') targetPageId = 'spiritual-page';
        else if (topic === 'habit-tracker') targetPageId = 'habit-page';

        if (targetPageId) {
            dashboardSection.classList.add('hidden');
            // Hide all pages first just in case
            document.querySelectorAll('.page-section').forEach(page => {
                page.classList.add('hidden');
            });
            document.getElementById(targetPageId).classList.remove('hidden');

            // Close side nav when a feature is selected
            if (sideNav) sideNav.classList.remove('active');
            if (sideNavOverlay) sideNavOverlay.classList.remove('active');
        }
    });
});

// Hamburger Menu Logic
if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', () => {
        sideNav.classList.add('active');
        sideNavOverlay.classList.add('active');
    });
}

if (closeNavBtn) {
    closeNavBtn.addEventListener('click', () => {
        sideNav.classList.remove('active');
        sideNavOverlay.classList.remove('active');
    });
}

if (sideNavOverlay) {
    sideNavOverlay.addEventListener('click', () => {
        sideNav.classList.remove('active-section'); // Wait, should be active class
        sideNav.classList.remove('active');
        sideNavOverlay.classList.remove('active');
    });
}

// Back Button Logic
document.querySelectorAll('.back-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        // Hide all pages
        document.querySelectorAll('.page-section').forEach(page => {
            page.classList.add('hidden');
        });

        // Show Dashboard
        dashboardSection.classList.remove('hidden');
        dashboardSection.classList.add('active-section');

        // Stop games if running
        stopAllGames();
    });
});

// Spiritual Feature Logic
if (spiritualForm) {
    spiritualForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const religion = religionSelect.value;
        const need = needSelect.value;

        if (religion && need) {
            const data = spiritualData[religion];
            if (data && data[need]) {
                const verses = data[need];
                const randomVerse = verses[Math.floor(Math.random() * verses.length)];

                // Parse if format is "Text (Source)"
                let text = randomVerse;
                let source = "Inspired Word";

                if (randomVerse.includes('(') && randomVerse.includes(')')) {
                    // Simple regex or split could work
                    const lastParen = randomVerse.lastIndexOf('(');
                    text = randomVerse.substring(0, lastParen).trim();
                    source = randomVerse.substring(lastParen + 1, randomVerse.length - 1);
                }

                verseText.innerText = `"${text}"`;
                verseSource.innerText = source;
                verseDisplay.classList.remove('hidden');
            }
        }
    });
}

// Chat Logic
function addBotMessage(text, animate = false) {
    if (animate) {
        // Show typing indicator
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot typing';
        typingDiv.innerHTML = '<span class="dot">.</span><span class="dot">.</span><span class="dot">.</span>';
        chatMessages.appendChild(typingDiv);

        // Scroll to show typing indicator
        setTimeout(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 10);
        chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: 'smooth' });

        // Variable delay based on text length (min 1s, max 3s)
        const delay = Math.min(Math.max(text.length * 30, 1000), 3000);

        setTimeout(() => {
            typingDiv.remove();
            appendMessageElement(text, 'bot');
        }, delay);
    } else {
        appendMessageElement(text, 'bot');
    }
}

function addUserMessage(text) {
    appendMessageElement(text, 'user');
}

function appendMessageElement(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender}`;
    msgDiv.innerText = text;
    chatMessages.appendChild(msgDiv);

    // Scroll to bottom with a slight delay to ensure DOM has updated
    setTimeout(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 10);

    // Also use smooth scroll as backup
    chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: 'smooth' });
}

function getBestMatch(input) {
    const text = input.toLowerCase();

    // Check specific topics first based on patterns
    for (const [topic, data] of Object.entries(knowledgeBase)) {
        for (const pattern of data.patterns) {
            if (pattern.test(text)) {
                // Return a random response from this topic
                const responses = data.responses;
                return responses[Math.floor(Math.random() * responses.length)];
            }
        }
    }

    // Contextual handling?
    // If we don't know what they said, but we know the last topic, we could try to pivot back?
    // For now, let's just use generic fallbacks that encourage more talking.

    const fallbacks = [
        "I hear you, bestie. Tell me more? 👀",
        "That's so real. Go on, I'm listening. ✨",
        "Wait, really? 😯 Spill the tea!",
        "I'm listening! 👂 No judgment here, ever.",
        "Honestly, same. (Well, if I had a life lol).",
        "How does that make you feel? Be for real. 💖",
        "Explain it to me like I'm 5? I wanna make sure I get it. 🥰",
        "You're doing great, just wanted to say that. Now, back to what you were saying... 💅"
    ];

    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

function handleInput() {
    const text = userInput.value.trim();
    if (!text) return;

    addUserMessage(text);
    userInput.value = '';

    // Smart Response System
    // 1. Check direct matches
    // 2. Simulate "thinking" based on complexity

    const response = getBestMatch(text);
    addBotMessage(response, true);
}

sendBtn.addEventListener('click', handleInput);
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') handleInput();
});

// Game Logic
let gameInterval;
let racingInterval;
let score = 0;
let playerPosition = 1; // 0: Left, 1: Center, 2: Right

// DOM elements for games
const gameMenu = document.getElementById('game-menu');
const slimeContainer = document.getElementById('slime-game-container');
const racingContainer = document.getElementById('racing-game-container');
const playSlimeBtn = document.getElementById('play-slime');
const playRacingBtn = document.getElementById('play-racing');
const backToMenuBtns = document.querySelectorAll('.back-to-menu-btn');
const startRaceBtn = document.getElementById('start-race-btn');
const playerCar = document.getElementById('player-car');
const racingArea = document.getElementById('racing-area');
const scoreBoard = document.getElementById('score-board');

// New game elements
const memoryContainer = document.getElementById('memory-game-container');
const bubbleContainer = document.getElementById('bubble-game-container');
const playMemoryBtn = document.getElementById('play-memory');
const playBubbleBtn = document.getElementById('play-bubble');
const memoryBoard = document.getElementById('memory-board');
const bubbleBoard = document.getElementById('bubble-board');
const restartMemoryBtn = document.getElementById('restart-memory-btn');
const resetBubbleBtn = document.getElementById('reset-bubble-btn');

// Zen and Smasher elements
const zenContainer = document.getElementById('zen-game-container');
const smasherContainer = document.getElementById('smasher-game-container');
const playZenBtn = document.getElementById('play-zen');
const playSmasherBtn = document.getElementById('play-smasher');
const zenCanvas = document.getElementById('zen-canvas');
const smasherArea = document.getElementById('smasher-area');
const smasherScoreDisplay = document.getElementById('smasher-score');
const startSmasherBtn = document.getElementById('start-smasher-btn');
const clearZenBtn = document.getElementById('clear-zen-btn');
const zenArea = document.getElementById('zen-area');

// Star Catcher elements
const starContainer = document.getElementById('star-game-container');
const playStarBtn = document.getElementById('play-star');
const starArea = document.getElementById('star-area');
const starPlayer = document.getElementById('star-player');
const starScoreDisplay = document.getElementById('star-score');
const startStarBtn = document.getElementById('start-star-btn');

// Mood Matcher elements
const moodMatchContainer = document.getElementById('mood-match-container');
const playMoodMatchBtn = document.getElementById('play-mood-match');
const targetWord = document.getElementById('target-word');
const colorOptions = document.getElementById('color-options');
const matchScoreDisplay = document.getElementById('match-score');
const startMatchBtn = document.getElementById('start-match-btn');

// Navigation within Arcade
if (playSlimeBtn) {
    playSlimeBtn.addEventListener('click', () => {
        gameMenu.classList.add('hidden');
        slimeContainer.classList.remove('hidden');
        startGame('neon');
    });
}

if (playRacingBtn) {
    playRacingBtn.addEventListener('click', () => {
        gameMenu.classList.add('hidden');
        racingContainer.classList.remove('hidden');
        // Reset racing state
        resetRacingGame();
    });
}

if (playMemoryBtn) {
    playMemoryBtn.addEventListener('click', () => {
        gameMenu.classList.add('hidden');
        memoryContainer.classList.remove('hidden');
        initMemoryGame();
    });
}

if (playBubbleBtn) {
    playBubbleBtn.addEventListener('click', () => {
        gameMenu.classList.add('hidden');
        bubbleContainer.classList.remove('hidden');
        initBubblePop();
    });
}

if (playZenBtn) {
    playZenBtn.addEventListener('click', () => {
        gameMenu.classList.add('hidden');
        zenContainer.classList.remove('hidden');
        initZenGarden();
    });
}

if (playSmasherBtn) {
    playSmasherBtn.addEventListener('click', () => {
        gameMenu.classList.add('hidden');
        smasherContainer.classList.remove('hidden');
        resetSmasher();
    });
}

if (playStarBtn) {
    playStarBtn.addEventListener('click', () => {
        gameMenu.classList.add('hidden');
        starContainer.classList.remove('hidden');
        resetStarGame();
    });
}

if (playMoodMatchBtn) {
    playMoodMatchBtn.addEventListener('click', () => {
        gameMenu.classList.add('hidden');
        moodMatchContainer.classList.remove('hidden');
        resetMoodMatch();
    });
}

backToMenuBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        stopAllGames();
        slimeContainer.classList.add('hidden');
        racingContainer.classList.add('hidden');
        memoryContainer.classList.add('hidden');
        bubbleContainer.classList.add('hidden');
        zenContainer.classList.add('hidden');
        smasherContainer.classList.add('hidden');
        starContainer.classList.add('hidden');
        moodMatchContainer.classList.add('hidden');
        gameMenu.classList.remove('hidden');
    });
});

// Re-using stopGame for general cleanup when leaving the main Game Section
function stopGame() {
    clearInterval(gameInterval);
    if (gameArea) gameArea.innerHTML = '';
}

function stopAllGames() {
    stopGame();
    stopRacing();
    stopSmasher();
    stopStarGame();
    stopMoodMatch();

}

// --- Slime Game ---
slimeSelects.forEach(btn => {
    btn.addEventListener('click', () => {
        const type = btn.dataset.type;
        stopGame();
        startGame(type);
    });
});

function startGame(type) {
    gameArea.innerHTML = ''; // Clear

    gameInterval = setInterval(() => {
        spawnSlime(type);
    }, 1000);
}

function spawnSlime(type) {
    const slime = document.createElement('div');
    slime.className = `slime ${type}`;

    // Random position
    const x = Math.random() * (gameArea.clientWidth - 50);
    const y = Math.random() * (gameArea.clientHeight - 50);

    slime.style.left = `${x}px`;
    slime.style.top = `${y}px`;

    // Random emoji face
    const faces = ['😖', '😵', '🤪', '😤', '🦠'];
    slime.innerText = faces[Math.floor(Math.random() * faces.length)];

    slime.addEventListener('pointerdown', () => {
        // Play Sound
        SFX.playPop();
        // Pop effect
        slime.innerText = "💥";
        slime.style.transform = "scale(1.5)";
        slime.style.opacity = "0";
        setTimeout(() => slime.remove(), 200);
    });

    gameArea.appendChild(slime);

    // Auto remove after some time
    setTimeout(() => {
        if (slime.parentElement) slime.remove();
    }, 3000);
}

// --- Racing Game ---
let obstacles = []; // State for obstacles: { el, lane, y }

if (startRaceBtn) {
    startRaceBtn.addEventListener('click', startRacing);
}

function resetRacingGame() {
    score = 0;
    playerPosition = 1; // Center
    updateCarPosition();
    scoreBoard.innerText = "Score: 0";

    // Clear obstacles
    obstacles.forEach(obs => obs.el.remove());
    obstacles = [];

    // Remove game over msg
    const msg = document.querySelector('.game-over-msg');
    if (msg) msg.remove();

    // Reset button visibility and text
    startRaceBtn.classList.remove('hidden');
    startRaceBtn.innerText = "Start Race 🏁";

    // Ensure focus for keyboard controls
    racingContainer.setAttribute('tabindex', '0');
    racingContainer.focus();
}

function startRacing() {
    stopRacing(); // Clear any existing interval
    resetRacingGame();
    startRaceBtn.classList.add('hidden');

    // Ensure focus again
    racingContainer.focus();

    racingInterval = setInterval(() => {
        score++;
        scoreBoard.innerText = `Score: ${score}`;

        // Spawn obstacle chance (caps at reasonable difficulty)
        const spawnChance = Math.min(0.02 + (score * 0.00005), 0.08);
        if (Math.random() < spawnChance) {
            spawnObstacle();
        }

        moveObstacles();
        checkCollision();
    }, 20); // 50fps
}

function stopRacing() {
    clearInterval(racingInterval);
}

function updateCarPosition() {
    const rect = racingArea.getBoundingClientRect();
    const laneWidth = rect.width / 3;
    const carWidth = 50;

    // Calculate center of each lane
    const leftPos = (laneWidth * playerPosition) + (laneWidth / 2) - (carWidth / 2);

    playerCar.style.left = `${leftPos}px`;
}

// Controls
function handleMove(direction) {
    if (direction === 'left' && playerPosition > 0) {
        playerPosition--;
        updateCarPosition();
    } else if (direction === 'right' && playerPosition < 2) {
        playerPosition++;
        updateCarPosition();
    }
}

document.addEventListener('keydown', (e) => {
    if (racingContainer.classList.contains('hidden')) return;

    if (['ArrowLeft', 'ArrowRight', 'a', 'A', 'd', 'D'].includes(e.key)) {
        e.preventDefault(); // Stop scrolling
    }

    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        handleMove('left');
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        handleMove('right');
    }
});

// Touch/Click controls (Pointer events for faster response)
racingArea.addEventListener('pointerdown', (e) => {
    // Only if game is running (interval is set)
    if (startRaceBtn.classList.contains('hidden')) {
        const rect = racingArea.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const width = rect.width;

        if (x < width / 2) {
            handleMove('left');
        } else {
            handleMove('right');
        }
    }
});

function spawnObstacle() {
    // Prevent spawning if valid spawn is blocked? 
    // For simplicity, just random lane.
    // Improve: Ensure not spamming same lane impossible to dodge?

    const lane = Math.floor(Math.random() * 3);

    // Don't spawn if too close to another obstacle in same lane
    const lastInLane = obstacles.filter(o => o.lane === lane).sort((a, b) => b.y - a.y)[0];
    if (lastInLane && lastInLane.y < 50) return; // Too close

    const obs = document.createElement('div');
    obs.className = 'obstacle';
    obs.innerText = '🚧';

    const rect = racingArea.getBoundingClientRect();
    const laneWidth = rect.width / 3;
    const obsWidth = 50;
    const leftPos = (laneWidth * lane) + (laneWidth / 2) - (obsWidth / 2);

    obs.style.left = `${leftPos}px`;
    obs.style.top = '-50px';

    racingArea.appendChild(obs);

    obstacles.push({
        el: obs,
        lane: lane,
        y: -50
    });
}

function moveObstacles() {
    const speed = 5 + (score * 0.005); // Speed increases with score

    const rect = racingArea.getBoundingClientRect();
    obstacles.forEach((obs, index) => {
        obs.y += speed;
        obs.el.style.top = `${obs.y}px`;

        // Remove if off screen
        if (obs.y > rect.height) {
            obs.el.remove();
            obs.remove = true;
        }
    });

    // Cleanup array
    obstacles = obstacles.filter(o => !o.remove);
}

function checkCollision() {
    const rect = racingArea.getBoundingClientRect();
    const carHeight = 50;
    const carBottomOffset = 20;
    const carTop = rect.height - carBottomOffset - carHeight;
    const carBottom = rect.height - carBottomOffset;
    const carMargin = 10;

    for (const obs of obstacles) {
        const obsBottom = obs.y + 50;
        const obsTop = obs.y;

        if (obs.lane === playerPosition) {
            if (obsBottom > carTop + carMargin && obsTop < carBottom - carMargin) {
                SFX.playCrash();
                gameOver();
                return;
            }
        }
    }
}

function gameOver() {
    stopRacing();
    const msg = document.createElement('div');
    msg.className = 'game-over-msg';
    msg.innerText = "GAME OVER";
    racingArea.appendChild(msg);
    startRaceBtn.innerText = "Try Again 🔄";
    startRaceBtn.classList.remove('hidden');
}

// --- Memory Match Game ---
let flippedCards = [];
let matchedCount = 0;
const memoryEmojis = ['🍎', '🍌', '🍇', '🍓', '🍒', '🍉', '🍍', '🥝'];

function initMemoryGame() {
    memoryBoard.innerHTML = '';
    flippedCards = [];
    matchedCount = 0;

    const cards = [...memoryEmojis, ...memoryEmojis]
        .sort(() => Math.random() - 0.5);

    cards.forEach((emoji, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.emoji = emoji;
        card.dataset.index = index;
        card.addEventListener('click', () => flipCard(card));
        memoryBoard.appendChild(card);
    });
}

function flipCard(card) {
    if (flippedCards.length < 2 && !card.classList.contains('flipped') && !card.classList.contains('matched')) {
        SFX.playClick();
        card.classList.add('flipped');
        card.innerText = card.dataset.emoji;
        flippedCards.push(card);

        if (flippedCards.length === 2) {
            setTimeout(checkMatch, 600);
        }
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;
    if (card1.dataset.emoji === card2.dataset.emoji) {
        SFX.playMatch();
        card1.classList.add('matched');
        card2.classList.add('matched');
        matchedCount += 2;
        if (matchedCount === memoryEmojis.length * 2) {
            alert('Yay! You matched them all! 🧠✨');
        }
    } else {
        SFX.playFail();
        card1.classList.remove('flipped');
        card1.innerText = '';
        card2.classList.remove('flipped');
        card2.innerText = '';
    }
    flippedCards = [];
}

if (restartMemoryBtn) {
    restartMemoryBtn.addEventListener('click', initMemoryGame);
}

// --- Bubble Pop Game ---
function initBubblePop() {
    bubbleBoard.innerHTML = '';
    // Create 20 bubbles
    for (let i = 0; i < 20; i++) {
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        bubble.addEventListener('pointerdown', () => {
            if (!bubble.classList.contains('popped')) {
                SFX.playPop();
                bubble.classList.add('popped');
                // Play tiny sound effect feel (visual only for now)
                bubble.style.transform = 'scale(1.2)';
                setTimeout(() => bubble.style.transform = 'scale(0.95)', 100);
            }
        });
        bubbleBoard.appendChild(bubble);
    }
}

if (resetBubbleBtn) {
    resetBubbleBtn.addEventListener('click', initBubblePop);
}



// Date & Time Logic
function updateDateTime() {
    const datetimeDisplay = document.getElementById('datetime-display');
    const now = new Date();

    // Format options for Nigerian Time (West Africa Time)
    const dateOptions = {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        timeZone: 'Africa/Lagos'
    };
    const timeOptions = {
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Africa/Lagos'
    };

    const dateStr = now.toLocaleDateString('en-US', dateOptions);
    const timeStr = now.toLocaleTimeString('en-US', timeOptions);

    if (datetimeDisplay) {
        datetimeDisplay.innerText = `${dateStr} • ${timeStr}`;
    }
}



// --- Zen Garden Game ---
function initZenGarden() {
    const ctx = zenCanvas.getContext('2d');
    const rect = zenArea.getBoundingClientRect();

    // Set canvas resolution
    zenCanvas.width = zenArea.offsetWidth;
    zenCanvas.height = zenArea.offsetHeight;

    ctx.strokeStyle = '#c2a373';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    let painting = false;

    function startPosition(e) {
        painting = true;
        draw(e);
    }

    function finishedPosition() {
        painting = false;
        ctx.beginPath();
    }

    function draw(e) {
        if (!painting) return;
        if (e.touches) e.preventDefault(); // Prevent scrolling while drawing

        const rect = zenCanvas.getBoundingClientRect();
        const clientX = e.clientX || (e.touches ? e.touches[0].clientX : 0);
        const clientY = e.clientY || (e.touches ? e.touches[0].clientY : 0);
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
    }

    zenCanvas.addEventListener('mousedown', startPosition);
    zenCanvas.addEventListener('mouseup', finishedPosition);
    zenCanvas.addEventListener('mousemove', draw);

    zenCanvas.addEventListener('touchstart', startPosition);
    zenCanvas.addEventListener('touchend', finishedPosition);
    zenCanvas.addEventListener('touchmove', draw);

    clearZenBtn.addEventListener('click', () => {
        ctx.clearRect(0, 0, zenCanvas.width, zenCanvas.height);
    });
}

// --- Stress Smasher Game ---
let smasherInterval;
let smashedCount = 0;
const negativeThoughts = ["Stress", "Fail", "Drama", "Anxiety", "Lies", "Fear", "Pressure", "Lonely"];

function resetSmasher() {
    stopSmasher();
    smashedCount = 0;
    smasherScoreDisplay.innerText = `Smashed: ${smashedCount}`;
    smasherArea.querySelectorAll('.smasher-bubble').forEach(b => b.remove());
}

function stopSmasher() {
    clearInterval(smasherInterval);
}

function createThoughtBubble() {
    const bubble = document.createElement('div');
    bubble.className = 'smasher-bubble';
    bubble.innerText = negativeThoughts[Math.floor(Math.random() * negativeThoughts.length)];

    const x = Math.random() * (smasherArea.offsetWidth - 70);
    const y = Math.random() * (smasherArea.offsetHeight - 70);

    bubble.style.left = `${x}px`;
    bubble.style.top = `${y}px`;

    bubble.addEventListener('click', () => {
        if (bubble.classList.contains('smashed')) return;
        bubble.classList.add('smashed');
        smashedCount++;
        smasherScoreDisplay.innerText = `Smashed: ${smashedCount}`;
        setTimeout(() => bubble.remove(), 300);
    });

    smasherArea.appendChild(bubble);

    // Auto-remove bubble after 2-4 seconds if not clicked
    setTimeout(() => {
        if (bubble.parentElement) bubble.remove();
    }, 2000 + Math.random() * 2000);
}

if (startSmasherBtn) {
    startSmasherBtn.addEventListener('click', () => {
        resetSmasher();
        startSmasherBtn.innerText = "Keep Smashing! 💥";
        smasherInterval = setInterval(createThoughtBubble, 800);
    });
}

// --- Star Catcher Game ---
let starInterval;
let starScore = 0;
let starGameActive = false;

function resetStarGame() {
    stopStarGame();
    starScore = 0;
    starScoreDisplay.innerText = `Stars: 0`;
    starArea.querySelectorAll('.falling-star').forEach(s => s.remove());
    startStarBtn.innerText = "Start Catching! 🌟";
}

function stopStarGame() {
    clearInterval(starInterval);
    starGameActive = false;
}

function spawnStar() {
    if (!starGameActive) return;

    const star = document.createElement('div');
    star.className = 'falling-star';
    star.innerText = "⭐";
    star.style.position = 'absolute';
    star.style.fontSize = '1.5rem';
    star.style.top = '-30px';
    star.style.left = Math.random() * (starArea.offsetWidth - 30) + 'px';
    star.style.transition = 'top 3s linear';

    starArea.appendChild(star);

    // Force reflow for transition
    setTimeout(() => {
        star.style.top = starArea.offsetHeight + 'px';
    }, 10);

    // Collision detection
    const checkCollision = setInterval(() => {
        const starRect = star.getBoundingClientRect();
        const playerRect = starPlayer.getBoundingClientRect();

        if (
            starRect.bottom >= playerRect.top &&
            starRect.left < playerRect.right &&
            starRect.right > playerRect.left
        ) {
            starScore++;
            starScoreDisplay.innerText = `Stars: ${starScore}`;
            star.remove();
            clearInterval(checkCollision);
            SFX.playPop();
        }

        if (starRect.top > starArea.offsetHeight) {
            star.remove();
            clearInterval(checkCollision);
        }
    }, 50);
}

if (startStarBtn) {
    startStarBtn.addEventListener('click', () => {
        resetStarGame();
        starGameActive = true;
        startStarBtn.innerText = "Keep Catching! ✨";
        starInterval = setInterval(spawnStar, 1000);
    });
}

// Mouse/Touch movement for Star Catcher
starArea.addEventListener('mousemove', (e) => {
    const rect = starArea.getBoundingClientRect();
    let x = e.clientX - rect.left;
    moveStarPlayer(x);
});

starArea.addEventListener('touchmove', (e) => {
    e.preventDefault(); // Prevent scroll while playing
    const rect = starArea.getBoundingClientRect();
    let x = e.touches[0].clientX - rect.left;
    moveStarPlayer(x);
}, { passive: false });

function moveStarPlayer(x) {
    const playerWidth = starPlayer.offsetWidth;
    const areaWidth = starArea.offsetWidth;

    // Boundary check
    if (x < playerWidth / 2) x = playerWidth / 2;
    if (x > areaWidth - playerWidth / 2) x = areaWidth - playerWidth / 2;

    starPlayer.style.left = x + 'px';
}

// --- Mood Matcher Game ---
let matchInterval;
let matchScore = 0;
let currentColor = '';
const colors = [
    { name: 'Red', hex: '#ff4d4d' },
    { name: 'Blue', hex: '#4d94ff' },
    { name: 'Green', hex: '#4dff88' },
    { name: 'Yellow', hex: '#ffff4d' },
    { name: 'Pink', hex: '#ff4dff' },
    { name: 'Orange', hex: '#ff944d' }
];

function resetMoodMatch() {
    stopMoodMatch();
    matchScore = 0;
    matchScoreDisplay.innerText = `Score: 0`;
    targetWord.innerText = "READY?";
    targetWord.style.color = "inherit";
    startMatchBtn.innerText = "Start Matching! 🎨";
}

function stopMoodMatch() {
    clearInterval(matchInterval);
}

function nextMatch() {
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const randomName = colors[Math.floor(Math.random() * colors.length)];

    targetWord.innerText = randomName.name;
    targetWord.style.color = randomColor.hex;
    currentColor = randomColor.name; // Logic: User must click the color of the text, not what the word says?
    // Actually, let's make it simpler: Click the color that matches the WORD.
    // Wait, typical Stroop test is click the color of the text.
    // Let's do: Match the color of the text!

    // Shuffle and show options
    const shuffled = [...colors].sort(() => 0.5 - Math.random()).slice(0, 4);
    // Ensure the correct color is in the options
    if (!shuffled.find(c => c.name === currentColor)) {
        shuffled[Math.floor(Math.random() * 4)] = randomColor;
    }

    const buttons = colorOptions.querySelectorAll('.color-btn');
    shuffled.forEach((color, i) => {
        buttons[i].style.backgroundColor = color.hex;
        buttons[i].onclick = () => checkMatch(color.name);
    });
}

function checkMatch(selectedColor) {
    if (selectedColor === currentColor) {
        matchScore++;
        matchScoreDisplay.innerText = `Score: ${matchScore}`;
        SFX.playMatch();
        nextMatch();
    } else {
        SFX.playFail();
        targetWord.innerText = "WRONG! Try Again!";
        targetWord.style.color = "black";
        setTimeout(nextMatch, 1000);
    }
}

if (startMatchBtn) {
    startMatchBtn.addEventListener('click', () => {
        resetMoodMatch();
        startMatchBtn.innerText = "Vibe Match! 🎨";
        nextMatch();
    });
}

// Init Time and Intervals
updateDateTime();
setInterval(updateDateTime, 1000);

// Background Interactive Logic
const cursorGlow = document.getElementById('cursor-glow');
document.addEventListener('mousemove', (e) => {
    if (cursorGlow) {
        cursorGlow.style.left = e.clientX + 'px';
        cursorGlow.style.top = e.clientY + 'px';
    }
});

// Click wave effect (Extra detail)
document.addEventListener('mousedown', () => {
    if (cursorGlow) {
        cursorGlow.style.width = '600px';
        cursorGlow.style.height = '600px';
    }
});

document.addEventListener('mouseup', () => {
    if (cursorGlow) {
        cursorGlow.style.width = '400px';
        cursorGlow.style.height = '400px';
    }
});

// Password Toggle Logic
document.querySelectorAll('.toggle-password').forEach(button => {
    button.addEventListener('click', function () {
        const targetId = this.getAttribute('data-target');
        const passwordInput = document.getElementById(targetId);

        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            this.textContent = '🔒';
        } else {
            passwordInput.type = 'password';
            this.textContent = '✨';
        }

        if (typeof SFX !== 'undefined' && SFX.playClick) {
            SFX.playClick();
        }
    });
});
