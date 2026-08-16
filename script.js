/**
 * idea2reel — Full-Stack AI Reel Director Engine
 * Integrates interactive Director Wizard, Live Phone Simulator (Animated Subtitles),
 * and MongoDB CRUD Backend (Saving, Community Gallery Feed, Likes, Delete, Analytics).
 */

// Application State
const state = {
    userPrompt: '',
    category: 'dance',
    currentStep: 1,
    userSelections: {
        music: '',
        theme: '',
        cover: '',
        duration: '30s'
    },
    generatedBlueprint: null,
    currentReelDocId: null,
    sim: {
        isPlaying: false,
        currentTime: 0,
        totalTime: 30,
        interval: null,
        likes: 48200,
        isLiked: false,
        activeShotIndex: 0
    },
    gallery: {
        category: 'all',
        sort: 'recent',
        search: '',
        searchTimeout: null,
        reels: [],
        stats: null
    }
};

// High-Resolution Live Photos & Category Knowledge Base
const NICHE_DATA = {
    dance: {
        label: "Dance & Choreography",
        icon: "💃",
        livePhoto: "https://images.unsplash.com/photo-1547153760-18fc86324498?auto=format&fit=crop&w=800&q=80",
        postTime: "6:30 PM - 9:00 PM IST (Peak Reels Traffic)",
        questions: {
            q1: {
                title: "Konsa Music ya Beat lagana chahenge dance ke liye?",
                options: [
                    { icon: "🔥", title: "Trending Bollywood Beat", desc: "Tauba Tauba / High-energy Hindi track with fast beat drops" },
                    { icon: "⚡", title: "Punjabi High-Bass Anthem", desc: "AP Dhillon / Diljit / Karan Aujla heavy bass groove" },
                    { icon: "🎧", title: "Aesthetic Lofi / Chill Remix", desc: "Slowed & Reverb emotional / romantic contemporary dance" },
                    { icon: "🌍", title: "Global Viral Pop / Afrobeat", desc: "Tyla / Dua Lipa rhythm with smooth hip rolls" },
                    { icon: "💥", title: "Phonk / Brazilian Funk", desc: "Ultra fast 130+ BPM footwork and shuffle transitions" }
                ]
            },
            q2: {
                title: "Reel ka Visual Theme & Lighting kaisa hona chahiye?",
                options: [
                    { icon: "🌅", title: "Golden Hour Sunlight Glow", desc: "Warm cinematic glow outdoors / terrace with natural lens flares" },
                    { icon: "🟣", title: "Urban Neon Street Studio", desc: "Cyberpunk vibe with violet & electric blue night lighting" },
                    { icon: "🪞", title: "Clean Studio Mirror Setup", desc: "Minimalist studio room with soft ring light and crisp reflections" },
                    { icon: "🎞️", title: "Vintage 90s Film Grain", desc: "Retro VHS aesthetic with warm film tones and casual vibe" }
                ]
            },
            q3: {
                title: "Cover Page / First Frame me konsi photo ya pose lagayein?",
                options: [
                    { icon: "🚀", title: "Mid-Air Action Freeze Frame", desc: "High jump or freeze-step with motion trail effect" },
                    { icon: "👀", title: "Face Close-up with Bold Text", desc: "'WAIT FOR THE DROP 🔥' placed in upper middle" },
                    { icon: "🌆", title: "Silhouette Against Sunset", desc: "Aesthetic body outline with high contrast shadow" },
                    { icon: "✨", title: "Smooth Turn & Outfit Swag", desc: "Back turned, then sharp head turn to camera on 0.1s" }
                ]
            },
            q4: {
                title: "Reel ki Duration aur Cutting Pace kitni rakhein?",
                options: [
                    { icon: "⚡", title: "15 Seconds (Fast Trend)", desc: "Quick hook + 4 rapid beat cuts + instant climax (Highest retention)" },
                    { icon: "🎬", title: "30 Seconds (Full Routine)", desc: "Hook + buildup + 2 outfit/angle switches + signature drop" },
                    { icon: "📖", title: "60 Seconds (Step Tutorial)", desc: "Full performance + slowed down 3-step breakdown tutorial" }
                ]
            }
        }
    },

    gym: {
        label: "Fitness & Gym Transformation",
        icon: "💪",
        livePhoto: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80",
        postTime: "7:00 AM - 9:30 AM or 7:30 PM IST",
        questions: {
            q1: {
                title: "Workout ke liye konsa Audio Beat chahiye?",
                options: [
                    { icon: "🏋️", title: "Aggressive Phonk / Hardstyle", desc: "Extreme bass for heavy PR lifts and hype energy" },
                    { icon: "🎤", title: "Motivational Speech + Trap Beat", desc: "David Goggins / Kobe audio over deep atmospheric beats" },
                    { icon: "🔥", title: "Hip-Hop / Drill Trend", desc: "Sidhu Moosewala / Drake heavy kick drums" },
                    { icon: "✨", title: "Aesthetic Synthwave", desc: "Chill bodybuilding aesthetics (Zyzz / CBum vibe)" }
                ]
            },
            q2: {
                title: "Visual Theme & Lighting kaisa rakhein?",
                options: [
                    { icon: "🖤", title: "Dark Aesthetic High-Contrast", desc: "Shadow lighting highlighting muscle cuts and vascularity" },
                    { icon: "⚡", title: "Clean Commercial Gym", desc: "Bright professional lighting showcasing full machine setups" },
                    { icon: "🌅", title: "Outdoor Sunset Calisthenics", desc: "Pull-ups and dips against a dramatic golden sky" }
                ]
            },
            q3: {
                title: "Thumbnail / Cover page ka hook frame kaisa ho?",
                options: [
                    { icon: "💥", title: "Peak Pump Flex Freeze Frame", desc: "Veins pop with text: 'STOP DOING THIS MISTAKE ❌'" },
                    { icon: "⚖️", title: "Split Screen Day 1 vs Day 90", desc: "Classic insane transformation side-by-side" },
                    { icon: "😤", title: "Heavy Weight Struggling Rep", desc: "High intensity facial expression right before lockout" }
                ]
            },
            q4: {
                title: "Video Duration & Cutting Pace kitni ho?",
                options: [
                    { icon: "⚡", title: "15 Seconds (Pure Hype)", desc: "3 quick workout snippets + heavy drop flex" },
                    { icon: "🎬", title: "30 Seconds (Story / Routine)", desc: "Exercise form tip + 3 sets breakdown + aesthetic finisher" }
                ]
            }
        }
    },

    travel: {
        label: "Travel Vlog & Scenic Moments",
        icon: "🏖️",
        livePhoto: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
        postTime: "12:00 PM - 2:00 PM or 8:00 PM IST",
        questions: {
            q1: {
                title: "Travel Reel ka Music & Vibe kaisa ho?",
                options: [
                    { icon: "🌊", title: "Aesthetic Acoustic / Indie", desc: "Feel-good roadtrip guitar & breezy vocals (Prateek Kuhad vibe)" },
                    { icon: "🎻", title: "Cinematic Orchestral Swell", desc: "Hans Zimmer / Epic drone soundtrack for mountains" },
                    { icon: "🌴", title: "Tropical House / Upbeat", desc: "Beach vibes with happy synth drops" }
                ]
            },
            q2: {
                title: "Visual Color Grading & Mood?",
                options: [
                    { icon: "🌅", title: "Teal & Orange Sunset Film", desc: "Warm golden sky contrasting deep blue waters" },
                    { icon: "🌲", title: "Moody Foggy Forest Greens", desc: "Cool misty mountain vibes with deep pine tree tones" }
                ]
            },
            q3: {
                title: "First Frame / Cover Photo?",
                options: [
                    { icon: "🏞️", title: "Wide Drone Landscape Shot", desc: "Tiny person standing on cliff edge looking over valley" },
                    { icon: "☕", title: "Balcony Coffee POV", desc: "Cup in hand overlooking misty mountains" }
                ]
            },
            q4: {
                title: "Duration & Story Pacing?",
                options: [
                    { icon: "⚡", title: "15 Seconds (Rapid Snaps)", desc: "10 rapid 1-second cuts synced to fast beat" },
                    { icon: "🎬", title: "30 Seconds (Cinematic Journey)", desc: "Arrival + Hotel Room + Sunset Point + Night Market" }
                ]
            }
        }
    },

    fashion: {
        label: "GRWM & Fashion Transitions",
        icon: "👗",
        livePhoto: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80",
        postTime: "5:00 PM - 8:30 PM IST",
        questions: {
            q1: {
                title: "Fashion / GRWM ke liye Audio Track?",
                options: [
                    { icon: "👠", title: "High-Fashion Runway Beat", desc: "Vogue / sleek electronic beat with snapping snares" },
                    { icon: "💖", title: "Viral Chic Pop / R&B", desc: "Confident sassy track for outfit transitions" }
                ]
            },
            q2: {
                title: "Visual Aesthetic & Studio Setup?",
                options: [
                    { icon: "🕯️", title: "Parisian Clean Chic", desc: "Soft white walls, full-length mirror, neutral aesthetic tones" },
                    { icon: "✨", title: "Glam Golden Hour Luxury", desc: "Sparkling jewelry close-ups with warm sunset window light" }
                ]
            },
            q3: {
                title: "Cover Page / Transition Hook?",
                options: [
                    { icon: "👟", title: "Shoe Drop / Kick to Camera", desc: "Dropping heel on floor transforms whole outfit instantly" },
                    { icon: "👗", title: "Final Look Glam Pose", desc: "High fashion editorial pose with outfit pricing breakdown" }
                ]
            },
            q4: {
                title: "Duration & Structure?",
                options: [
                    { icon: "⚡", title: "15 Seconds (Single Snap Transition)", desc: "Casual loungewear -> 1 snap -> party look" },
                    { icon: "🎬", title: "30 Seconds (Step-by-step Styling)", desc: "Base outfit + layering jacket + shoes + accessories reveal" }
                ]
            }
        }
    },

    comedy: {
        label: "Relatable Comedy & Skits",
        icon: "😂",
        livePhoto: "https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=800&q=80",
        postTime: "1:00 PM - 3:00 PM or 9:00 PM IST",
        questions: {
            q1: {
                title: "Audio & Background Sound Effects?",
                options: [
                    { icon: "😂", title: "Viral Hindi Dialogue / Sound", desc: "Bollywood comedy punch audio or relatable voiceover" },
                    { icon: "🎵", title: "Funny Playful Strings", desc: "Quirky cartoon background music with dramatic pause" }
                ]
            },
            q2: {
                title: "Acting Style & Scene Atmosphere?",
                options: [
                    { icon: "🏠", title: "Everyday Desi Household", desc: "Living room / kitchen setup with relatable family banter" },
                    { icon: "🏢", title: "Corporate / Office Desk", desc: "Laptop typing, boss calls, and salary day struggles" }
                ]
            },
            q3: {
                title: "Cover Page / Thumbnail Hook?",
                options: [
                    { icon: "😱", title: "Extreme Shocked Reaction Face", desc: "Hand on head with bold text: 'POV: Salary credited vs Debited'" }
                ]
            },
            q4: {
                title: "Duration & Timing?",
                options: [
                    { icon: "⚡", title: "15 Seconds (Single Quick Joke)", desc: "Fast setup -> unexpected 3-second punchline -> freeze" },
                    { icon: "🎬", title: "30 Seconds (Relatable Scenario)", desc: "Expectation vs Reality 2-part comedy breakdown" }
                ]
            }
        }
    },

    food: {
        label: "Food & ASMR Cooking",
        icon: "🍔",
        livePhoto: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
        postTime: "11:30 AM - 1:30 PM or 7:30 PM IST",
        questions: {
            q1: {
                title: "Audio Style for Food Video?",
                options: [
                    { icon: "🔊", title: "Pure Crisp ASMR Sizzle", desc: "Crunchy bites, oil sizzle, and knife chop sounds" },
                    { icon: "🎷", title: "Upbeat Lo-fi Cafe Jazz", desc: "Smooth coffeehouse instruments with subtle cooking sounds" }
                ]
            },
            q2: {
                title: "Lighting & Presentation Angle?",
                options: [
                    { icon: "🍳", title: "Top-down 90° Overhead POV", desc: "Clean wooden cutting board with smooth ingredient drops" },
                    { icon: "🧀", title: "Macro Cheese-Pull Close-Up", desc: "Extreme 4K slow motion zoom on hot melting cheese/sauce" }
                ]
            },
            q3: {
                title: "Thumbnail / Cover Shot?",
                options: [
                    { icon: "🧀", title: "The Ultimate Cheese Pull / Slice", desc: "Mouth-watering first bite shot with title '5-MIN RECIPE 🤤'" }
                ]
            },
            q4: {
                title: "Duration?",
                options: [
                    { icon: "⚡", title: "15 Seconds (Mouthwatering Teaser)", desc: "Quick 1-second cuts of each step + epic final bite" },
                    { icon: "🎬", title: "30 Seconds (Full Quick Recipe)", desc: "Ingredients list + cooking trick + taste reaction" }
                ]
            }
        }
    }
};

NICHE_DATA.general = NICHE_DATA.dance;

// Helper: Safely get DOM element
function getEl(id) {
    return document.getElementById(id);
}

// -------------------------------------------------------------
// 🌐 REST API CLIENT SERVICE (Express & MongoDB Integration)
// -------------------------------------------------------------
const getApiBaseUrl = () => {
    if (window.location.protocol === 'file:') {
        return 'http://127.0.0.1:5000';
    }
    if (window.location.port === '5000') {
        return '';
    }
    // When opened via VS Code Live Server (e.g. port 5500, 5501, 3000)
    const hostname = window.location.hostname || '127.0.0.1';
    return `${window.location.protocol}//${hostname}:5000`;
};

const API_BASE = getApiBaseUrl();

const safeJson = async (res) => {
    try {
        const text = await res.text();
        if (!text) return { success: false, message: 'Empty response from server' };
        return JSON.parse(text);
    } catch (err) {
        return { success: false, status: res.status, message: `Server error: ${err.message}` };
    }
};

const apiService = {
    async checkHealth() {
        try {
            const res = await fetch(`${API_BASE}/api/health`);
            return await safeJson(res);
        } catch (e) {
            return { status: 'offline', database: { isConnected: false } };
        }
    },

    async saveReel(reelData) {
        try {
            const res = await fetch(`${API_BASE}/api/reels/save`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(reelData)
            });
            return await safeJson(res);
        } catch (e) {
            console.error('[API Error saveReel]', e);
            return { success: false, message: e.message };
        }
    },

    async getReels(params = {}) {
        try {
            const query = new URLSearchParams(params).toString();
            const res = await fetch(`${API_BASE}/api/reels?${query}`);
            return await safeJson(res);
        } catch (e) {
            console.error('[API Error getReels]', e);
            return { success: false, data: [] };
        }
    },

    async getReelById(id) {
        try {
            const res = await fetch(`${API_BASE}/api/reels/${id}`);
            return await safeJson(res);
        } catch (e) {
            console.error('[API Error getReelById]', e);
            return { success: false, message: e.message };
        }
    },

    async likeReel(id) {
        try {
            const res = await fetch(`${API_BASE}/api/reels/${id}/like`, { method: 'POST' });
            return await safeJson(res);
        } catch (e) {
            console.error('[API Error likeReel]', e);
            return { success: false, message: e.message };
        }
    },

    async deleteReel(id) {
        try {
            const res = await fetch(`${API_BASE}/api/reels/${id}`, { method: 'DELETE' });
            return await safeJson(res);
        } catch (e) {
            console.error('[API Error deleteReel]', e);
            return { success: false, message: e.message };
        }
    },

    async getStats() {
        try {
            const res = await fetch(`${API_BASE}/api/stats`);
            return await safeJson(res);
        } catch (e) {
            return { success: false, stats: {} };
        }
    }
};


// -------------------------------------------------------------
// 🚀 APPLICATION LIFECYCLE & INITIALIZATION
// -------------------------------------------------------------
document.addEventListener('DOMContentLoaded', async () => {
    // Check MongoDB / Server Health
    checkDbHealth();
    // Fetch initial stats & update counts
    fetchAndUpdateStats();
});

async function checkDbHealth() {
    const health = await apiService.checkHealth();
    const pill = getEl('dbStatusPill');
    const text = getEl('dbStatusText');

    if (health.status === 'online') {
        const dbConnected = health.database && health.database.isConnected;
        if (pill) {
            pill.innerHTML = `
        <span class="status-indicator-dot ${dbConnected ? 'online' : 'hybrid'}"></span>
        <span>${dbConnected ? 'MongoDB Online' : 'Active (Local Sync)'}</span>
      `;
        }
    } else {
        if (pill) {
            pill.innerHTML = `
        <span class="status-indicator-dot offline"></span>
        <span>Offline Mode</span>
      `;
        }
    }
}

async function fetchAndUpdateStats() {
    const res = await apiService.getStats();
    if (res.success && res.stats) {
        state.gallery.stats = res.stats;
        const totalScriptsEl = getEl('statTotalScripts');
        if (totalScriptsEl) totalScriptsEl.textContent = `${(res.stats.totalReels || 30000).toLocaleString()}+`;

        const totalLikesEl = getEl('statTotalLikes');
        if (totalLikesEl) totalLikesEl.textContent = `${Math.round((res.stats.totalLikes || 110000) / 1000)}K+`;

        const savedCountBadge = getEl('savedCountBadge');
        if (savedCountBadge) savedCountBadge.textContent = res.stats.actualSavedCount || 0;

        const statsSaved = getEl('statsSavedCount');
        if (statsSaved) statsSaved.textContent = (res.stats.actualSavedCount || 0).toLocaleString();

        const statsLikes = getEl('statsTotalLikes');
        if (statsLikes) statsLikes.textContent = (res.stats.totalLikes || 0).toLocaleString();

        const statsViral = getEl('statsAvgViral');
        if (statsViral) statsViral.textContent = `${res.stats.avgViralScore || 99}%`;
    }
}

// -------------------------------------------------------------
// 🧭 NAVIGATION & SECTION CONTROLS
// -------------------------------------------------------------
function showSection(sectionId) {
    const sections = ['heroInputSection', 'aiThinkingSection', 'questionWizardSection', 'resultsSection', 'gallerySection'];
    sections.forEach(id => {
        const sec = getEl(id);
        if (sec) {
            if (id === sectionId) sec.classList.remove('hidden');
            else sec.classList.add('hidden');
        }
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetApp() {
    state.currentStep = 1;
    state.generatedBlueprint = null;
    state.currentReelDocId = null;
    pauseSimPlayback();

    const input = getEl('userPromptInput');
    if (input) input.value = '';

    showSection('heroInputSection');
}

// -------------------------------------------------------------
// 💡 PRESET PROMPT HANDLER & CATEGORY DETECTION
// -------------------------------------------------------------
function selectPresetPrompt(text) {
    const input = getEl('userPromptInput');
    if (input) {
        input.value = text;
        input.focus();
    }
}

function detectCategory(prompt) {
    const p = (prompt || '').toLowerCase();
    if (p.includes('dance') || p.includes('nach') || p.includes('step') || p.includes('choreo') || p.includes('thumka')) return 'dance';
    if (p.includes('gym') || p.includes('workout') || p.includes('fitness') || p.includes('transform') || p.includes('muscle') || p.includes('phonk')) return 'gym';
    if (p.includes('travel') || p.includes('trip') || p.includes('goa') || p.includes('vlog') || p.includes('beach') || p.includes('mountain')) return 'travel';
    if (p.includes('grwm') || p.includes('outfit') || p.includes('fashion') || p.includes('kapde') || p.includes('style') || p.includes('glam')) return 'fashion';
    if (p.includes('comedy') || p.includes('funny') || p.includes('skit') || p.includes('meme') || p.includes('haso') || p.includes('salary')) return 'comedy';
    if (p.includes('food') || p.includes('cook') || p.includes('recipe') || p.includes('asmr') || p.includes('khana') || p.includes('snack')) return 'food';
    return 'dance';
}

// -------------------------------------------------------------
// 🧙‍♂️ AI DIRECTOR SCANNER & WIZARD FLOW
// -------------------------------------------------------------
function handleStartDirector() {
    const input = getEl('userPromptInput');
    const inputVal = input ? input.value.trim() : '';

    if (!inputVal) {
        showToast("⚠️ Pehle apna idea likhiye (jaise: 'mai dance kar ru so reel banao')", "warning");
        if (input) input.focus();
        return;
    }

    state.userPrompt = inputVal;
    state.category = detectCategory(inputVal);

    showSection('aiThinkingSection');

    const displayPrompt = getEl('displayUserPrompt');
    if (displayPrompt) displayPrompt.textContent = `"${state.userPrompt}"`;

    const bar = getEl('thinkingProgressBar');
    const title = getEl('thinkingTitle');
    const subtitle = getEl('thinkingSubtitle');

    let progress = 0;
    if (bar) bar.style.width = '0%';

    const statuses = [
        { at: 20, t: "Analyzing Concept & Rhythm...", s: "Detecting choreography tempo, soundwave drops & hook..." },
        { at: 55, t: "Selecting Best Music & Aesthetic...", s: `Matching trending styles for ${NICHE_DATA[state.category].label}...` },
        { at: 85, t: "Generating Director Questions...", s: "Ready to tailor your creative choices!" }
    ];

    const interval = setInterval(() => {
        progress += 4;
        if (bar) bar.style.width = `${Math.min(progress, 100)}%`;

        const cur = statuses.find(st => progress >= st.at && progress < st.at + 30);
        if (cur) {
            if (title) title.textContent = cur.t;
            if (subtitle) subtitle.textContent = cur.s;
        }

        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => {
                populateQuestionsForCategory(state.category);
                state.currentStep = 1;
                updateWizardStepUI();
                showSection('questionWizardSection');
            }, 250);
        }
    }, 30);
}

function populateQuestionsForCategory(cat) {
    const data = NICHE_DATA[cat] || NICHE_DATA.dance;

    renderOptions(getEl('q1Options'), data.questions.q1.options, (selected) => { state.userSelections.music = selected; });
    renderOptions(getEl('q2Options'), data.questions.q2.options, (selected) => { state.userSelections.theme = selected; });
    renderOptions(getEl('q3Options'), data.questions.q3.options, (selected) => { state.userSelections.cover = selected; });
    renderOptions(getEl('q4Options'), data.questions.q4.options, (selected) => { state.userSelections.duration = selected; });

    autoSelectDefault(getEl('q1Options'), 'music');
    autoSelectDefault(getEl('q2Options'), 'theme');
    autoSelectDefault(getEl('q3Options'), 'cover');
    autoSelectDefault(getEl('q4Options'), 'duration');
}

function renderOptions(container, optionsList, onSelect) {
    if (!container || !optionsList) return;
    container.innerHTML = '';
    optionsList.forEach((opt, idx) => {
        const card = document.createElement('div');
        card.className = `opt-pill-card ${idx === 0 ? 'selected' : ''}`;
        card.innerHTML = `
      <span class="opt-icon">${opt.icon}</span>
      <span class="opt-title">${opt.title}</span>
      <span class="opt-desc">${opt.desc}</span>
    `;

        card.addEventListener('click', () => {
            container.querySelectorAll('.opt-pill-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            onSelect(opt.title);
            card.style.transform = 'scale(0.96)';
            setTimeout(() => { card.style.transform = ''; }, 180);
        });

        container.appendChild(card);
    });
}

function autoSelectDefault(container, fieldName) {
    if (!container) return;
    const firstCard = container.querySelector('.opt-pill-card');
    if (firstCard) {
        const title = firstCard.querySelector('.opt-title');
        if (title) state.userSelections[fieldName] = title.textContent;
    }
}

function updateWizardStepUI() {
    for (let i = 1; i <= 4; i++) {
        const pill = getEl(`stepPill${i}`);
        if (pill) {
            if (i === state.currentStep) pill.classList.add('active');
            else pill.classList.remove('active');
        }

        const card = getEl(`qCard${i}`);
        if (card) {
            if (i === state.currentStep) card.classList.remove('hidden');
            else card.classList.add('hidden');
        }
    }

    const backBtn = getEl('wizardBackBtn');
    if (backBtn) backBtn.style.visibility = state.currentStep > 1 ? 'visible' : 'hidden';

    const nextBtn = getEl('wizardNextBtn');
    if (nextBtn) {
        if (state.currentStep === 4) {
            nextBtn.innerHTML = `<span>🚀 Generate Master Reel</span>`;
        } else {
            nextBtn.innerHTML = `<span>Next Question</span> →`;
        }
    }
}

function handleWizardNext() {
    captureCustomInputs(state.currentStep);
    if (state.currentStep < 4) {
        state.currentStep++;
        updateWizardStepUI();
    } else {
        generateAndDisplayBlueprint();
    }
}

function handleWizardBack() {
    if (state.currentStep > 1) {
        state.currentStep--;
        updateWizardStepUI();
    }
}

function handleWizardSkip() {
    captureCustomInputs(1);
    captureCustomInputs(2);
    captureCustomInputs(3);
    captureCustomInputs(4);
    generateAndDisplayBlueprint();
}

function captureCustomInputs(step) {
    const input = getEl(`q${step}CustomInput`);
    if (input && input.value.trim()) {
        const map = { 1: 'music', 2: 'theme', 3: 'cover', 4: 'duration' };
        state.userSelections[map[step]] = input.value.trim();
    }
}

// -------------------------------------------------------------
// 🎬 BLUEPRINT GENERATOR & MONGODB AUTO-SAVE
// -------------------------------------------------------------
async function generateAndDisplayBlueprint() {
    const cat = state.category;
    const niche = NICHE_DATA[cat] || NICHE_DATA.dance;
    const { music, theme, cover, duration } = state.userSelections;

    let durSec = 30;
    if (duration && duration.includes('15')) durSec = 15;
    else if (duration && duration.includes('60')) durSec = 60;

    state.sim.totalTime = durSec;
    state.sim.currentTime = 0;
    state.sim.activeShotIndex = 0;

    const simTotal = getEl('simTotalTime');
    if (simTotal) simTotal.textContent = `00:${durSec < 10 ? '0' + durSec : durSec}`;

    const bpTitle = getEl('blueprintTitle');
    if (bpTitle) bpTitle.textContent = `${niche.label} Master Reel Blueprint`;
    const bpSub = getEl('blueprintSubtitle');
    if (bpSub) bpSub.textContent = `Idea: "${state.userPrompt}" • Theme: ${theme || 'Cinematic'}`;

    const mAudio = getEl('mAudioName');
    if (mAudio) mAudio.textContent = music || 'Trending High-Energy Beat';
    const mTheme = getEl('mThemeName');
    if (mTheme) mTheme.textContent = theme || 'Golden Hour Cinematic';
    const mDur = getEl('mDurationName');
    if (mDur) mDur.textContent = `${durSec}s (${durSec <= 15 ? '4 Fast Cuts' : '7 Dynamic Cuts'})`;
    const mPost = getEl('mPostTime');
    if (mPost) mPost.textContent = niche.postTime;

    const hooks = generateHooks(cat);
    renderHooks(hooks);

    const shots = generateStoryboardShots(cat, durSec, theme, music);
    renderStoryboard(shots);

    const captionData = generateCaptionAndHashtags(cat, music);
    const capContent = getEl('captionContent');
    if (capContent) capContent.textContent = captionData.caption;
    renderHashtags(captionData.hashtags);

    const simBg = getEl('simulatedBg');
    if (simBg) simBg.style.backgroundImage = `url('${niche.livePhoto}')`;

    const capPrev = getEl('simCaptionPreview');
    if (capPrev) capPrev.innerHTML = `<strong>@idea2reel_ai</strong> ${captionData.caption.substring(0, 75)}... <span style="color:#0284c7;">more</span>`;

    const ticker = getEl('simAudioTicker');
    if (ticker) ticker.textContent = `Original Audio — ${music || 'Trending Beat'} • idea2reel AI`;

    if (shots && shots.length > 0) {
        renderKaraokeSubtitles(shots[0].textOverlay, 0);
    }

    state.generatedBlueprint = {
        userPrompt: state.userPrompt,
        category: cat,
        music: music || 'Trending Beat',
        theme: theme || 'Cinematic',
        cover: cover || 'Freeze Frame Hook',
        duration: `${durSec}s`,
        durationSec: durSec,
        viralScore: 99,
        viralHooks: hooks,
        storyboardShots: shots,
        caption: captionData.caption,
        hashtags: captionData.hashtags,
        likesCount: 48200,
        viewsCount: 154000
    };

    showSection('resultsSection');
    launchConfettiBurst();

    // Auto-save blueprint to MongoDB Backend!
    await autoSaveCurrentBlueprint();

    // Start live simulator playback
    startSimPlayback();
}

async function autoSaveCurrentBlueprint() {
    if (!state.generatedBlueprint) return;

    const tag = getEl('blueprintDbTag');
    const docIdSpan = getEl('currentDocId');
    if (tag) tag.innerHTML = `<span class="spinner-dot-sm"></span> Saving to MongoDB...`;

    const res = await apiService.saveReel(state.generatedBlueprint);
    if (res.success && res.data) {
        state.currentReelDocId = res.data._id;
        if (tag) {
            tag.innerHTML = `<span class="pulse-dot-green"></span> Saved to MongoDB: <code id="currentDocId">${res.data._id}</code>`;
        }
        showToast("✅ Reel Blueprint saved to MongoDB!", "success");
        fetchAndUpdateStats();
    } else {
        if (tag) tag.innerHTML = `⚠️ Saved locally (Database offline)`;
    }
}

async function handleManualSave() {
    if (!state.generatedBlueprint) return;
    const btn = getEl('saveManualBtn');
    if (btn) btn.textContent = 'Saving...';

    const res = await apiService.saveReel(state.generatedBlueprint);
    if (res.success) {
        showToast("💾 Blueprint saved to MongoDB successfully!", "success");
        if (btn) btn.textContent = '✅ Saved';
        setTimeout(() => { if (btn) btn.textContent = '💾 Save to DB'; }, 2000);
        fetchAndUpdateStats();
    } else {
        showToast("⚠️ Could not reach database server", "warning");
        if (btn) btn.textContent = '💾 Save to DB';
    }
}

// -------------------------------------------------------------
// 🧠 CREATIVE CONTENT GENERATORS (Hooks, Storyboard, Captions)
// -------------------------------------------------------------
function generateHooks(cat) {
    const hooksMap = {
        dance: [
            { type: "🔥 High Curiosity Hook", text: "Nobody expected this dance move at the beat drop 😱", titleOverlay: "WAIT FOR IT 🔥" },
            { type: "⚡ Challenge Hook", text: "Trying the hardest viral Bollywood choreo in 1 take!", titleOverlay: "1 TAKE ONLY 🚀" },
            { type: "👀 Relatable Hook", text: "When this song plays vs when the beat actually drops...", titleOverlay: "BEAT DROP ⚡" }
        ],
        gym: [
            { type: "❌ Warning Hook", text: "Stop doing your workout like this if you want results!", titleOverlay: "STOP THIS ❌" },
            { type: "🔥 Transformation Hook", text: "They said 90 days won't change anything... watch this.", titleOverlay: "DAY 1 VS 90 💪" },
            { type: "⚡ PR Lift Hook", text: "The moment my mind gave up vs when the beat saved me.", titleOverlay: "MAX EFFORT 😤" }
        ],
        travel: [
            { type: "📍 Hidden Gem Hook", text: "This secret spot in India feels like Switzerland 🏔️", titleOverlay: "SECRET SPOT 📍" },
            { type: "✨ Cinematic Hook", text: "POV: You booked a spontaneous flight with zero plans.", titleOverlay: "PURE MAGIC ✨" },
            { type: "✈️ Itinerary Hook", text: "How we did Goa under ₹5,000 without missing anything!", titleOverlay: "GOA BUDGET 🏝️" }
        ],
        fashion: [
            { type: "👗 Glam Hook", text: "How I turn a basic ₹300 tee into a runway look ✨", titleOverlay: "RUNWAY GLAM 👠" },
            { type: "✨ Outfit Formula", text: "The 3-second sandwich rule to elevate ANY outfit!", titleOverlay: "STYLE HACK 💡" },
            { type: "🔥 Transition Hook", text: "From pajama couch potato to 10/10 date night.", titleOverlay: "TRANSFORMATION 💄" }
        ],
        comedy: [
            { type: "😂 Relatable Hook", text: "POV: You told your friend 'mai bas 5 min me nikal raha hu'", titleOverlay: "ME EVERYTIME 😂" },
            { type: "💼 Corporate Punch", text: "Salary credited on 1st vs bank balance on 5th...", titleOverlay: "SALARY REALITY 💸" },
            { type: "👀 Desi Parent Hook", text: "When you ask Indian parents for permission to go on a trip.", titleOverlay: "GOA PERMISSION ❌" }
        ],
        food: [
            { type: "🤤 ASMR Hook", text: "Hear this sizzle before you try this 5-minute snack!", titleOverlay: "LISTEN TO THIS 🔊" },
            { type: "🧀 Cheese Pull Hook", text: "This secret melted cheese recipe will ruin all diets.", titleOverlay: "CHEESE PULL 🧀" },
            { type: "⚡ 5-Minute Recipe", text: "Why pay ₹400 in a cafe when you can make this in 3 steps?", titleOverlay: "CAFE HACK ☕" }
        ]
    };

    return hooksMap[cat] || hooksMap.dance;
}

function generateStoryboardShots(cat, durationSec, theme, music) {
    if (cat === 'dance') {
        return [
            {
                time: "0:00 - 0:03",
                tag: "The Hook",
                title: "Sharp Eye Contact + Freeze Intro",
                camera: "Medium Close-up • Push-in",
                action: "Stand still facing away, sudden head snap to camera on beat 1",
                textOverlay: "🔥 WAIT FOR THE DROP",
                audioCue: "Intro beat starts building"
            },
            {
                time: "0:03 - 0:08",
                tag: "The Buildup",
                title: "Rhythm Footwork Transition",
                camera: "Low Angle • Tracking Step",
                action: "Fast footwork synced with drum claps, gradual speed-up",
                textOverlay: "READY? ⚡",
                audioCue: "Snare roll build up"
            },
            {
                time: "0:08 - 0:18",
                tag: "Climax Drop",
                title: "Signature Hook Step Explosive Drop",
                camera: "Wide Dynamic Dolly Out",
                action: "Full energy signature hook step with hair flip and bass sync",
                textOverlay: "DROP IS HERE! 💥",
                audioCue: "HEAVY BASS DROP"
            },
            {
                time: "0:18 - 0:24",
                tag: "Outfit Transition",
                title: "Shoe Tap Quick Angle Cut",
                camera: "Close-up Feet to Waist",
                action: "Jump spin landing in stylish alternate look",
                textOverlay: "OUTFIT SWITCH ✨",
                audioCue: "Vocal sample punch"
            },
            {
                time: "0:24 - 0:30",
                tag: "Outro Loop",
                title: "Final Freeze Pose + Seamless Loop",
                camera: "Frontal Portrait Zoom",
                action: "Signature salute pose looping smoothly back to frame 1",
                textOverlay: "RATE THIS 1-10? 👇",
                audioCue: "Bass fade out"
            }
        ];
    } else if (cat === 'gym') {
        return [
            {
                time: "0:00 - 0:03",
                tag: "The Hook",
                title: "Chalk Powder Slap in Dark Lighting",
                camera: "Macro Close-up Hands",
                action: "Chalk dust explosion in slow motion with intense stare",
                textOverlay: "STOP WASTING TIME ❌",
                audioCue: "Heartbeat pulse audio"
            },
            {
                time: "0:03 - 0:08",
                tag: "Heavy Set",
                title: "Heavy Dumbbell Press Lockout",
                camera: "Low Dutch Angle",
                action: "High effort grinding rep with popping vascularity",
                textOverlay: "MAX EFFORT 😤",
                audioCue: "Phonk bass guitar kick"
            },
            {
                time: "0:08 - 0:15",
                tag: "Peak Pump",
                title: "Back Spread & Side Chest Flex",
                camera: "360 Orbit Walkaround",
                action: "Sharp flex under spotlight with sweat drip",
                textOverlay: "DISCIPLINE > MOTIVATION 🔥",
                audioCue: "Climax drop"
            }
        ];
    } else if (cat === 'travel') {
        return [
            {
                time: "0:00 - 0:04",
                tag: "Scenic Opener",
                title: "Scooter Riding Along Palm Tree Tunnel",
                camera: "POV Handlebar Camera",
                action: "Cruising empty coconut tree road with golden sun rays",
                textOverlay: "GOA FEELS 🌴",
                audioCue: "Acoustic guitar intro"
            },
            {
                time: "0:04 - 0:12",
                tag: "Beach Shore",
                title: "Barefoot Sunset Water Reflection",
                camera: "Low Angle Slow Mo 60fps",
                action: "Walking along shoreline with waves hitting ankles",
                textOverlay: "GOLDEN HOUR MAGIC 🌅",
                audioCue: "Warm vocal harmony"
            },
            {
                time: "0:12 - 0:22",
                tag: "Cafe Spot",
                title: "Cliffside Coconut Sip & Ocean View",
                camera: "Over-the-shoulder POV",
                action: "Holding coconut drink watching orange sun sink into ocean",
                textOverlay: "SAVE THIS SPOT 📍",
                audioCue: "Indie chorus drop"
            },
            {
                time: "0:22 - 0:30",
                tag: "Bonfire Outro",
                title: "Night Beach Fire & Friends Laughing",
                camera: "Medium Cinematic Bokeh",
                action: "Aesthetic sparks flying in night breeze",
                textOverlay: "TAG YOUR TRAVEL CREW ✈️",
                audioCue: "Smooth fade out"
            }
        ];
    } else {
        return [
            {
                time: "0:00 - 0:03",
                tag: "Hook Scene",
                title: "Unexpected Punch Opener",
                camera: "Close-up Selfie Angle",
                action: "Direct stare to camera with instant relatable expression",
                textOverlay: "WAIT FOR IT 😂",
                audioCue: "Viral punch intro"
            },
            {
                time: "0:03 - 0:12",
                tag: "Main Action",
                title: "The Core Demonstration / Skit",
                camera: "Wide Medium Angle",
                action: "Fast-paced storytelling with high-energy movement",
                textOverlay: "ME EVERY TIME 💀",
                audioCue: "Upbeat rhythm groove"
            },
            {
                time: "0:12 - 0:20",
                tag: "The Climax",
                title: "Twist Ending & Call-to-Action",
                camera: "Zoom Snap",
                action: "Final reaction with text pointing to comment section",
                textOverlay: "RELATABLE? SHARE WITH FRIENDS 🔥",
                audioCue: "Bass drop outro"
            }
        ];
    }
}

function generateCaptionAndHashtags(cat, music) {
    const data = {
        dance: {
            caption: "Kaisa laga yeh routine? 🔥 Dance on this beat hit different! Save karlo next reel inspiration ke liye aur batao kaunsa step cleanest tha! 👇✨",
            hashtags: ["#DanceReels", "#BollywoodDance", "#TaubaTauba", "#ReelDirector", "#Choreography", "#ExplorePage", "#TrendingAudio", "#idea2reelAI"]
        },
        gym: {
            caption: "No shortcuts. Just pure daily discipline 💪 Save this workout routine for your next heavy push day! Tag your gym partner who needs this motivation 🔥",
            hashtags: ["#GymMotivation", "#FitnessReels", "#PhonkWorkout", "#GymTransformation", "#Bodybuilding", "#FitLife", "#idea2reelAI"]
        },
        travel: {
            caption: "Goa is not just a destination, it is a whole state of mind 🌊✨ Tag your travel besties you need to go on a spontaneous trip with! ✈️📍",
            hashtags: ["#GoaDiaries", "#TravelReels", "#SunsetLovers", "#AestheticVlog", "#IncredibleIndia", "#Wanderlust", "#idea2reelAI"]
        },
        fashion: {
            caption: "Which outfit style wins? 1 or 2? ✨ Saving your budget while keeping the luxury aesthetic on point! Full details in comments 👇👗",
            hashtags: ["#GRWM", "#FashionTransitions", "#OOTD", "#StyleInspo", "#FashionReels", "#AestheticOutfits", "#idea2reelAI"]
        },
        comedy: {
            caption: "Har baar ka yahi scene hai bhai 😂 Tag that one friend who always does this! Drop a ❤️ if relatable!",
            hashtags: ["#DesiComedy", "#RelatableReels", "#FunnyVideos", "#HindiComedy", "#MemePage", "#TrendingReels", "#idea2reelAI"]
        },
        food: {
            caption: "Under 5 minutes me restaurant jaisa taste! 🤤 Save this recipe so you don't lose it for your midnight cravings! 🧀🔥",
            hashtags: ["#FoodReels", "#QuickRecipes", "#ASMRCooking", "#StreetFood", "#FoodieGram", "#YummySnacks", "#idea2reelAI"]
        }
    };

    return data[cat] || data.dance;
}

function renderHooks(hooks) {
    const container = getEl('viralHooksList');
    if (!container || !hooks) return;
    container.innerHTML = '';
    hooks.forEach((hook, idx) => {
        const item = document.createElement('div');
        item.className = 'hook-item';
        item.innerHTML = `
      <div class="hook-top-row">
        <span class="hook-pill">${hook.type}</span>
        <span class="hook-overlay-tag">${hook.titleOverlay}</span>
      </div>
      <p class="hook-script-text">"${hook.text}"</p>
    `;
        container.appendChild(item);
    });
}

function renderStoryboard(shots) {
    const container = getEl('storyboardTimeline');
    if (!container || !shots) return;
    container.innerHTML = '';
    shots.forEach((shot, idx) => {
        const card = document.createElement('div');
        card.className = 'timeline-card';
        card.innerHTML = `
      <div class="timeline-meta-bar">
        <span class="time-badge">${shot.time}</span>
        <span class="tag-badge">${shot.tag}</span>
        <span class="cam-badge">📷 ${shot.camera}</span>
      </div>
      <h4 class="shot-title">${shot.title}</h4>
      <p class="shot-action"><strong>Action:</strong> ${shot.action}</p>
      <div class="shot-cues-row">
        <span class="cue-pill text">📝 Subtitle: "${shot.textOverlay}"</span>
        <span class="cue-pill audio">🎵 Audio: ${shot.audioCue}</span>
      </div>
    `;
        container.appendChild(card);
    });
}

function renderHashtags(tags) {
    const container = getEl('hashtagsList');
    if (!container || !tags) return;
    container.innerHTML = '';
    tags.forEach(tag => {
        const span = document.createElement('span');
        span.className = 'hashtag-pill';
        span.textContent = tag.startsWith('#') ? tag : `#${tag}`;
        container.appendChild(span);
    });
}

function renderKaraokeSubtitles(fullSentence, highlightedIndex = 0) {
    const container = getEl('karaokeSubtitles');
    if (!container || !fullSentence) return;
    const words = fullSentence.split(' ');
    let html = `<div class="subtitle-badge-wrapper">`;
    words.forEach((word, idx) => {
        const isHighlight = idx === highlightedIndex;
        html += `<span class="sub-word ${isHighlight ? 'highlight' : 'active'}">${word}</span> `;
    });
    html += `</div>`;
    container.innerHTML = html;
}

// -------------------------------------------------------------
// 📱 LIVE PHONE SIMULATOR ENGINE (Animation & Subtitle Sync)
// -------------------------------------------------------------
function toggleSimPlayback() {
    if (state.sim.isPlaying) {
        pauseSimPlayback();
    } else {
        startSimPlayback();
    }
}

function startSimPlayback() {
    if (state.sim.isPlaying) return;
    state.sim.isPlaying = true;

    const icon = getEl('simPlayIcon');
    if (icon) icon.textContent = '⏸';

    const disc = getEl('simAudioDisc');
    if (disc) disc.classList.add('spinning');

    const total = state.sim.totalTime || 30;

    clearInterval(state.sim.interval);
    state.sim.interval = setInterval(() => {
        state.sim.currentTime += 0.25;

        if (state.sim.currentTime > total) {
            state.sim.currentTime = 0; // Loop seamlessly!
        }

        updateSimUI();
    }, 250);
}

function pauseSimPlayback() {
    state.sim.isPlaying = false;
    clearInterval(state.sim.interval);

    const icon = getEl('simPlayIcon');
    if (icon) icon.textContent = '▶';

    const disc = getEl('simAudioDisc');
    if (disc) disc.classList.remove('spinning');
}

function handleSimSeek(event) {
    const track = event.currentTarget;
    const rect = track.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));

    state.sim.currentTime = ratio * (state.sim.totalTime || 30);
    updateSimUI();
}

function updateSimUI() {
    const total = state.sim.totalTime || 30;
    const cur = state.sim.currentTime;

    const fill = getEl('simProgressBarFill');
    if (fill) {
        const pct = (cur / total) * 100;
        fill.style.width = `${pct}%`;
    }

    const curText = getEl('simCurrentTime');
    if (curText) {
        const secs = Math.floor(cur);
        curText.textContent = `00:${secs < 10 ? '0' + secs : secs}`;
    }

    // Sync active shot and karaoke word highlight
    const shots = (state.generatedBlueprint && state.generatedBlueprint.storyboardShots) || [];
    if (shots.length > 0) {
        const shotDuration = total / shots.length;
        const currentShotIndex = Math.min(shots.length - 1, Math.floor(cur / shotDuration));
        const shot = shots[currentShotIndex];

        if (shot && shot.textOverlay) {
            const words = shot.textOverlay.split(' ');
            const timeInsideShot = cur % shotDuration;
            const wordIndex = Math.min(words.length - 1, Math.floor((timeInsideShot / shotDuration) * words.length));
            renderKaraokeSubtitles(shot.textOverlay, wordIndex);
        }
    }
}

async function toggleSimLike() {
    state.sim.isLiked = !state.sim.isLiked;
    const countEl = getEl('simLikeCount');
    const heartWrapper = getEl('simHeartWrapper');

    if (state.sim.isLiked) {
        state.sim.likes += 1;
        if (heartWrapper) heartWrapper.classList.add('liked');
        showToast("❤️ Liked reel!", "success");

        // Sync with MongoDB if document is active
        if (state.currentReelDocId) {
            await apiService.likeReel(state.currentReelDocId);
            fetchAndUpdateStats();
        }
    } else {
        state.sim.likes -= 1;
        if (heartWrapper) heartWrapper.classList.remove('liked');
    }

    if (countEl) countEl.textContent = formatNumber(state.sim.likes);
}

// -------------------------------------------------------------
// 📚 SAVED REELS & COMMUNITY FEED GALLERY (MongoDB View)
// -------------------------------------------------------------
async function openGallerySection() {
    showSection('gallerySection');
    await loadGalleryReels();
    await fetchAndUpdateStats();
}

async function loadGalleryReels() {
    const grid = getEl('galleryCardsGrid');
    if (grid) {
        grid.innerHTML = `
      <div class="gallery-loading-state">
        <div class="spinner-dot"></div>
        <span>Fetching reels from MongoDB database...</span>
      </div>
    `;
    }

    const params = {
        category: state.gallery.category,
        sort: state.gallery.sort,
        search: state.gallery.search
    };

    const res = await apiService.getReels(params);
    if (res.success && Array.isArray(res.data)) {
        state.gallery.reels = res.data;
        renderGalleryCards(res.data);
    } else {
        if (grid) grid.innerHTML = `<p class="empty-state">No reels found in database.</p>`;
    }
}

function renderGalleryCards(reels) {
    const grid = getEl('galleryCardsGrid');
    if (!grid) return;

    if (!reels || reels.length === 0) {
        grid.innerHTML = `
      <div class="empty-gallery-state">
        <div class="empty-icon">🎬</div>
        <h3>No Reels Found</h3>
        <p>No saved reels match your search or filter. Generate your first reel or change filters!</p>
        <button class="btn-primary-gradient" onclick="resetApp()">✨ Generate First Reel</button>
      </div>
    `;
        return;
    }

    grid.innerHTML = '';
    reels.forEach(reel => {
        const niche = NICHE_DATA[reel.category] || NICHE_DATA.dance;
        const card = document.createElement('div');
        card.className = 'gallery-feed-card';

        const shotsCount = (reel.storyboardShots && reel.storyboardShots.length) || 0;
        const firstHook = (reel.viralHooks && reel.viralHooks[0] && reel.viralHooks[0].text) || 'High-retention viral hook';
        const formattedLikes = formatNumber(reel.likesCount || 0);

        card.innerHTML = `
      <div class="card-thumb-wrap" style="background-image: url('${niche.livePhoto}')">
        <div class="thumb-top-badges">
          <span class="badge-cat-pill">${niche.icon} ${niche.label}</span>
          <span class="badge-viral-pill">🔥 ${reel.viralScore || 99}% Viral</span>
        </div>
        <div class="thumb-bottom-meta">
          <span class="thumb-dur">${reel.duration || '30s'}</span>
          <span class="thumb-shots">${shotsCount} Beat Cuts</span>
        </div>
      </div>

      <div class="card-body-content">
        <h3 class="card-user-prompt">"${reel.userPrompt}"</h3>
        <p class="card-hook-preview">🎯 Hook: <em>"${firstHook}"</em></p>
        
        <div class="card-meta-chips">
          <span class="chip-sub">🎵 ${reel.music || 'Trending Audio'}</span>
          <span class="chip-sub">🎨 ${reel.theme || 'Cinematic'}</span>
        </div>

        <div class="card-actions-bar">
          <button class="btn-card-like" onclick="handleGalleryLike('${reel._id}', this)">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
            <span class="like-num">${formattedLikes}</span>
          </button>

          <div class="card-right-btns">
            <button class="btn-card-load" onclick="loadReelIntoDirector('${reel._id}')" title="Load into Live Simulator">
              🎬 Simulator
            </button>
            <button class="btn-card-delete" onclick="handleGalleryDelete('${reel._id}')" title="Delete from MongoDB">
              🗑️
            </button>
          </div>
        </div>
      </div>
    `;
        grid.appendChild(card);
    });
}

function filterGalleryCategory(cat) {
    state.gallery.category = cat;
    document.querySelectorAll('.cat-filter-chip').forEach(chip => {
        if (chip.getAttribute('data-cat') === cat) chip.classList.add('active');
        else chip.classList.remove('active');
    });
    loadGalleryReels();
}

function handleGallerySearch(val) {
    const clearBtn = getEl('clearSearchBtn');
    if (clearBtn) {
        if (val && val.trim()) clearBtn.classList.remove('hidden');
        else clearBtn.classList.add('hidden');
    }

    clearTimeout(state.gallery.searchTimeout);
    state.gallery.searchTimeout = setTimeout(() => {
        state.gallery.search = val.trim();
        loadGalleryReels();
    }, 300);
}

function clearGallerySearch() {
    const input = getEl('gallerySearchInput');
    if (input) input.value = '';
    const clearBtn = getEl('clearSearchBtn');
    if (clearBtn) clearBtn.classList.add('hidden');
    state.gallery.search = '';
    loadGalleryReels();
}

function handleGallerySortChange(val) {
    state.gallery.sort = val;
    loadGalleryReels();
}

async function handleGalleryLike(id, btn) {
    const res = await apiService.likeReel(id);
    if (res.success) {
        const numSpan = btn.querySelector('.like-num');
        if (numSpan) numSpan.textContent = formatNumber(res.likesCount);
        btn.classList.add('liked');
        showToast("❤️ Liked reel in database!", "success");
        fetchAndUpdateStats();
    }
}

async function handleGalleryDelete(id) {
    if (!confirm("Are you sure you want to delete this reel blueprint from MongoDB?")) {
        return;
    }

    const res = await apiService.deleteReel(id);
    if (res.success) {
        showToast("🗑️ Reel deleted from database", "info");
        await loadGalleryReels();
        await fetchAndUpdateStats();
    } else {
        showToast("⚠️ Could not delete reel", "warning");
    }
}

async function loadReelIntoDirector(id) {
    const res = await apiService.getReelById(id);
    if (!res.success || !res.data) {
        showToast("⚠️ Could not load reel", "warning");
        return;
    }

    const doc = res.data;
    state.userPrompt = doc.userPrompt;
    state.category = doc.category || 'dance';
    state.userSelections = {
        music: doc.music || '',
        theme: doc.theme || '',
        cover: doc.cover || '',
        duration: doc.duration || '30s'
    };
    state.generatedBlueprint = doc;
    state.currentReelDocId = doc._id;

    // Populate Results Screen
    const niche = NICHE_DATA[doc.category] || NICHE_DATA.dance;
    const durSec = doc.durationSec || 30;
    state.sim.totalTime = durSec;
    state.sim.currentTime = 0;
    state.sim.likes = doc.likesCount || 48200;

    const bpTitle = getEl('blueprintTitle');
    if (bpTitle) bpTitle.textContent = `${niche.label} Master Reel Blueprint`;
    const bpSub = getEl('blueprintSubtitle');
    if (bpSub) bpSub.textContent = `Idea: "${doc.userPrompt}" • Theme: ${doc.theme || 'Cinematic'}`;

    const mAudio = getEl('mAudioName');
    if (mAudio) mAudio.textContent = doc.music || 'Trending Beat';
    const mTheme = getEl('mThemeName');
    if (mTheme) mTheme.textContent = doc.theme || 'Cinematic';
    const mDur = getEl('mDurationName');
    if (mDur) mDur.textContent = `${durSec}s (${durSec <= 15 ? '4 Fast Cuts' : '7 Dynamic Cuts'})`;
    const mPost = getEl('mPostTime');
    if (mPost) mPost.textContent = niche.postTime;

    renderHooks(doc.viralHooks || []);
    renderStoryboard(doc.storyboardShots || []);

    const capContent = getEl('captionContent');
    if (capContent) capContent.textContent = doc.caption || '';
    renderHashtags(doc.hashtags || []);

    const simBg = getEl('simulatedBg');
    if (simBg) simBg.style.backgroundImage = `url('${niche.livePhoto}')`;

    const capPrev = getEl('simCaptionPreview');
    if (capPrev) capPrev.innerHTML = `<strong>@idea2reel_ai</strong> ${(doc.caption || '').substring(0, 75)}... <span style="color:#0284c7;">more</span>`;

    const ticker = getEl('simAudioTicker');
    if (ticker) ticker.textContent = `Original Audio — ${doc.music || 'Trending Beat'} • idea2reel AI`;

    const tag = getEl('blueprintDbTag');
    if (tag) tag.innerHTML = `<span class="pulse-dot-green"></span> Loaded from MongoDB: <code id="currentDocId">${doc._id}</code>`;

    const simLikes = getEl('simLikeCount');
    if (simLikes) simLikes.textContent = formatNumber(doc.likesCount || 48200);

    showSection('resultsSection');
    startSimPlayback();
    showToast("🎬 Reel loaded into Director Simulator!", "success");
}

// -------------------------------------------------------------
// 📋 EXPORT & UTILITY FUNCTIONS
// -------------------------------------------------------------
function copyFullScript() {
    if (!state.generatedBlueprint) return;
    const b = state.generatedBlueprint;

    let txt = `🎬 idea2reel AI — PRODUCTION BLUEPRINT 🎬\n`;
    txt += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
    txt += `📌 Prompt Idea : ${b.userPrompt}\n`;
    txt += `📂 Category    : ${b.category}\n`;
    txt += `🎵 Music Audio : ${b.music}\n`;
    txt += `🎨 Theme       : ${b.theme}\n`;
    txt += `⏱️ Duration    : ${b.duration}\n`;
    txt += `🔥 Viral Score : ${b.viralScore}%\n\n`;

    txt += `🎯 3 HIGH-RETENTION VIRAL HOOKS:\n`;
    b.viralHooks.forEach((h, i) => {
        txt += `  ${i + 1}. [${h.type}] "${h.text}" (Title: ${h.titleOverlay})\n`;
    });

    txt += `\n🎬 SECOND-BY-SECOND SHOT STORYBOARD:\n`;
    b.storyboardShots.forEach((s, i) => {
        txt += `  Shot ${i + 1} (${s.time}) - ${s.title} [${s.camera}]\n`;
        txt += `    Action   : ${s.action}\n`;
        txt += `    Subtitle : "${s.textOverlay}"\n`;
        txt += `    Audio Cue: ${s.audioCue}\n\n`;
    });

    txt += `✍️ CAPTION & HASHTAGS:\n`;
    txt += `${b.caption}\n\n`;
    txt += b.hashtags.join(' ') + `\n`;

    navigator.clipboard.writeText(txt).then(() => {
        showToast("📋 Full Production Script copied to clipboard!", "success");
    }).catch(() => {
        showToast("⚠️ Could not access clipboard", "warning");
    });
}

function downloadScriptFile() {
    if (!state.generatedBlueprint) return;
    const b = state.generatedBlueprint;

    let txt = `====================================================\n`;
    txt += `        idea2reel AI PRODUCTION DIRECTORSHEET       \n`;
    txt += `====================================================\n\n`;
    txt += `Idea: ${b.userPrompt}\n`;
    txt += `Category: ${b.category.toUpperCase()}\n`;
    txt += `Audio: ${b.music}\n`;
    txt += `Theme: ${b.theme}\n`;
    txt += `Duration: ${b.duration}\n`;
    txt += `Viral Index: ${b.viralScore}%\n\n`;
    txt += `--- 3 VIRAL HOOKS ---\n`;
    b.viralHooks.forEach((h, i) => {
        txt += `${i + 1}. [${h.type}] ${h.text}\n   Overlay: ${h.titleOverlay}\n\n`;
    });
    txt += `--- SHOT BY SHOT STORYBOARD ---\n`;
    b.storyboardShots.forEach((s, i) => {
        txt += `SHOT ${i + 1} | ${s.time} | ${s.tag}\n`;
        txt += `Camera: ${s.camera}\n`;
        txt += `Action: ${s.action}\n`;
        txt += `Subtitle: ${s.textOverlay}\n`;
        txt += `Audio Cue: ${s.audioCue}\n\n`;
    });
    txt += `--- CAPTION & HASHTAGS ---\n`;
    txt += `${b.caption}\n\n`;
    txt += b.hashtags.join(' ') + `\n`;

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `idea2reel-${b.category}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("📥 Production Sheet exported (.txt)!", "success");
}

function copyCaption() {
    const text = getEl('captionContent');
    const tags = getEl('hashtagsList');
    if (!text) return;

    let fullCaption = text.textContent;
    if (tags) {
        const tagText = Array.from(tags.querySelectorAll('.hashtag-pill')).map(p => p.textContent).join(' ');
        fullCaption += '\n\n' + tagText;
    }

    navigator.clipboard.writeText(fullCaption).then(() => {
        showToast("✍️ Caption & Hashtags copied to clipboard!", "success");
    });
}

function launchConfettiBurst() {
    if (typeof confetti === 'function') {
        confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#ff3366', '#0284c7', '#7c3aed', '#ff5252', '#059669']
        });
    }
}

function showToast(message, type = 'info') {
    const container = getEl('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast-pill ${type}`;
    toast.textContent = message;

    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('fade-out');
        setTimeout(() => { toast.remove(); }, 300);
    }, 3200);
}

function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return String(num || 0);
}