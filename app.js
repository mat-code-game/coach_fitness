document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const setupModal = document.getElementById('setup-modal');
    const settingsModal = document.getElementById('settings-modal');
    const apiKeyInput = document.getElementById('api-key-input');
    const settingsApiKey = document.getElementById('settings-api-key');
    const saveSetupBtn = document.getElementById('save-setup-btn');
    const openSettingsBtn = document.getElementById('open-settings');
    const closeSettingsBtn = document.getElementById('close-settings');
    const resetAppBtn = document.getElementById('reset-app-btn');
    const toastEl = document.getElementById('toast');

    // Privacy
    const setupStep1 = document.getElementById('setup-step-1');
    const setupStep2 = document.getElementById('setup-step-2');
    const acceptPrivacyBtn = document.getElementById('accept-privacy-btn');
    const openPrivacyLink = document.getElementById('open-privacy-link');
    const privacyPolicyModal = document.getElementById('privacy-policy-modal');
    const closePrivacyPolicyBtn = document.getElementById('close-privacy-policy');
    const settingsViewPrivacyBtn = document.getElementById('settings-view-privacy');

    // Navigation
    const views = document.querySelectorAll('.view-container');
    const hubCards = document.querySelectorAll('.hub-card');
    const backBtns = document.querySelectorAll('.back-btn');

    // Gamification
    const levelBadge = document.getElementById('level-badge');
    const xpBarFill = document.getElementById('xp-bar-fill');

    // Hydration
    const waterCurrentEl = document.getElementById('water-current');
    const waterGoalEl = document.getElementById('water-goal');
    const waterFillEl = document.getElementById('water-fill');
    const addWaterBtn = document.getElementById('add-water-btn');

    // Chat
    const programChatArea = document.getElementById('program-chat-area');
    const programInput = document.getElementById('program-input');
    const programSend = document.getElementById('program-send');
    const coachChatArea = document.getElementById('coach-chat-area');
    const coachInput = document.getElementById('coach-input');
    const coachSend = document.getElementById('coach-send');
    const toggleTtsBtns = document.querySelectorAll('.toggle-tts');

    // Nutrition
    const mealUploadZone = document.getElementById('meal-upload-zone');
    const mealImageInput = document.getElementById('meal-image-input');
    const mealPreview = document.getElementById('meal-preview');
    const analyzeMealBtn = document.getElementById('analyze-meal-btn');
    const nutritionResult = document.getElementById('nutrition-result');

    // Frigo
    const fridgeUploadZone = document.getElementById('fridge-upload-zone');
    const fridgeImageInput = document.getElementById('fridge-image-input');
    const fridgePreview = document.getElementById('fridge-preview');
    const analyzeFridgeBtn = document.getElementById('analyze-fridge-btn');
    const fridgeResult = document.getElementById('fridge-result');

    // Tabata
    const tabataCircle = document.getElementById('tabata-circle');
    const tabataTimeEl = document.getElementById('tabata-time');
    const tabataPhaseEl = document.getElementById('tabata-phase');
    const tabataStartBtn = document.getElementById('tabata-start');
    const tabataResetBtn = document.getElementById('tabata-reset');
    const tWorkIn = document.getElementById('tabata-work-input');
    const tRestIn = document.getElementById('tabata-rest-input');
    const tRoundsIn = document.getElementById('tabata-rounds-input');
    const tRoundDisp = document.getElementById('tabata-round-display');
    const tTotalDisp = document.getElementById('tabata-total-rounds-display');

    // TDEE
    const tdeeBtn = document.getElementById('calculate-tdee-btn');

    // --- State ---
    let groqApiKey = localStorage.getItem('coach_fitness_api_key') || '';
    let privacyAccepted = localStorage.getItem('coach_fitness_privacy_accepted') === 'true';
    let currentMealImageBase64 = null;
    let currentFridgeImageBase64 = null;
    
    // XP
    let xp = parseInt(localStorage.getItem('coach_xp')) || 0;
    
    // Water
    let waterLevel = parseFloat(localStorage.getItem('coach_water')) || 0;
    let waterDate = localStorage.getItem('coach_water_date');
    const today = new Date().toLocaleDateString();
    if(waterDate !== today) { waterLevel = 0; localStorage.setItem('coach_water_date', today); }

    // TTS
    let ttsEnabled = false;

    // Chat History
    let programChatHistory = [{ role: "system", content: "Tu es un coach sportif expert. Crée des programmes d'entraînement clairs en Markdown. Sois motivant." }];
    let coachChatHistory = [{ role: "system", content: "Tu es un coach fitness motivant et énergique. Réponds brièvement avec des emojis sportifs." }];

    // --- Initialization ---
    updateGamificationUI();
    updateWaterUI();

    if (!privacyAccepted) {
        setupModal.classList.add('active');
        setupStep1.style.display = 'block';
        setupStep2.style.display = 'none';
    } else if (!groqApiKey) {
        setupModal.classList.add('active');
        setupStep1.style.display = 'none';
        setupStep2.style.display = 'block';
    }

    // --- Privacy & Setup ---
    acceptPrivacyBtn.addEventListener('click', () => {
        privacyAccepted = true;
        localStorage.setItem('coach_fitness_privacy_accepted', 'true');
        setupStep1.style.display = 'none';
        setupStep2.style.display = 'block';
    });
    openPrivacyLink.addEventListener('click', (e) => { e.preventDefault(); privacyPolicyModal.classList.add('active'); });
    closePrivacyPolicyBtn.addEventListener('click', () => { privacyPolicyModal.classList.remove('active'); });
    settingsViewPrivacyBtn.addEventListener('click', () => { settingsModal.classList.remove('active'); privacyPolicyModal.classList.add('active'); });

    saveSetupBtn.addEventListener('click', () => {
        const key = apiKeyInput.value.trim();
        if (key.startsWith('gsk_')) {
            groqApiKey = key;
            localStorage.setItem('coach_fitness_api_key', groqApiKey);
            setupModal.classList.remove('active');
            showToast('Coach activé ! 💪');
        } else {
            showToast('Clé invalide. Elle doit commencer par gsk_');
        }
    });

    openSettingsBtn.addEventListener('click', () => { settingsApiKey.value = groqApiKey; settingsModal.classList.add('active'); });
    closeSettingsBtn.addEventListener('click', () => {
        const newKey = settingsApiKey.value.trim();
        if (newKey && newKey !== groqApiKey) {
            groqApiKey = newKey; localStorage.setItem('coach_fitness_api_key', groqApiKey); showToast('Clé mise à jour.');
        }
        settingsModal.classList.remove('active');
    });
    resetAppBtn.addEventListener('click', () => {
        if(confirm('Es-tu sûr de vouloir tout réinitialiser (y compris l\'XP) ?')) {
            localStorage.clear();
            location.reload();
        }
    });

    // --- Navigation ---
    function navigateTo(viewId) {
        views.forEach(v => v.classList.remove('active'));
        document.getElementById(viewId).classList.add('active');
    }
    hubCards.forEach(card => card.addEventListener('click', () => navigateTo(card.dataset.target)));
    backBtns.forEach(btn => btn.addEventListener('click', () => navigateTo('hub-view')));

    // --- Gamification ---
    function addXP(amount) {
        xp += amount;
        localStorage.setItem('coach_xp', xp);
        updateGamificationUI();
        if(amount > 0) showToast(`+${amount} XP ⚡`);
    }
    function updateGamificationUI() {
        const level = Math.floor(Math.sqrt(xp / 100)) + 1;
        const nextLevelXP = Math.pow(level, 2) * 100;
        const prevLevelXP = Math.pow(level - 1, 2) * 100;
        const progress = ((xp - prevLevelXP) / (nextLevelXP - prevLevelXP)) * 100;
        
        levelBadge.textContent = `Niv ${level}`;
        xpBarFill.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    }

    // --- TTS (Synthèse vocale) ---
    toggleTtsBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            ttsEnabled = !ttsEnabled;
            const icon = btn.querySelector('i');
            if(ttsEnabled) {
                icon.setAttribute('data-lucide', 'volume-2');
                btn.classList.add('active');
                showToast("Voix activée 🗣️");
            } else {
                icon.setAttribute('data-lucide', 'volume-x');
                btn.classList.remove('active');
                window.speechSynthesis.cancel();
            }
            lucide.createIcons();
        });
    });

    function speak(text) {
        if(!ttsEnabled) return;
        window.speechSynthesis.cancel(); // Stop prev
        // Clean markdown for reading
        const plainText = text.replace(/[*_#]/g, '').replace(/\[(.*?)\]\(.*?\)/g, '$1');
        const utterance = new SpeechSynthesisUtterance(plainText);
        utterance.lang = 'fr-FR';
        utterance.rate = 1.1;
        window.speechSynthesis.speak(utterance);
    }

    // --- Hydratation ---
    function updateWaterUI() {
        const goal = 2.5;
        waterCurrentEl.textContent = waterLevel.toFixed(2);
        waterGoalEl.textContent = goal.toFixed(1);
        const percent = (waterLevel / goal) * 100;
        waterFillEl.style.width = `${Math.min(100, percent)}%`;
    }
    addWaterBtn.addEventListener('click', () => {
        waterLevel += 0.25;
        localStorage.setItem('coach_water', waterLevel);
        localStorage.setItem('coach_water_date', new Date().toLocaleDateString());
        updateWaterUI();
        addXP(5); // Gamification
    });

    // --- Chat Logic ---
    function appendMessage(area, text, isUser) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
        if(!isUser) { msgDiv.innerHTML = marked.parse(text); } else { msgDiv.textContent = text; }
        area.appendChild(msgDiv);
        area.scrollTop = area.scrollHeight;
    }

    async function handleChat(inputEl, areaEl, historyArray, model = "llama-3.3-70b-versatile") {
        const text = inputEl.value.trim();
        if (!text || !groqApiKey) return;

        inputEl.value = '';
        appendMessage(areaEl, text, true);
        historyArray.push({ role: "user", content: text });

        const thinkingDiv = document.createElement('div');
        thinkingDiv.className = 'message ai-message';
        thinkingDiv.innerHTML = '<i data-lucide="loader" class="spin"></i> Écriture...';
        areaEl.appendChild(thinkingDiv);
        lucide.createIcons({ root: thinkingDiv });
        areaEl.scrollTop = areaEl.scrollHeight;

        try {
            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${groqApiKey}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({ model: model, messages: historyArray, temperature: 0.7, max_tokens: 1500 })
            });

            if (!response.ok) throw new Error('API Error');

            const data = await response.json();
            const aiText = data.choices[0].message.content;
            
            historyArray.push({ role: "assistant", content: aiText });
            areaEl.removeChild(thinkingDiv);
            appendMessage(areaEl, aiText, false);
            speak(aiText);
            addXP(10); // Reward
        } catch (error) {
            areaEl.removeChild(thinkingDiv);
            showToast("Erreur API ❌");
        }
    }

    programSend.addEventListener('click', () => handleChat(programInput, programChatArea, programChatHistory));
    programInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleChat(programInput, programChatArea, programChatHistory); });
    coachSend.addEventListener('click', () => handleChat(coachInput, coachChatArea, coachChatHistory));
    coachInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleChat(coachInput, coachChatArea, coachChatHistory); });

    // --- Vision Logic (Nutrition & Frigo) ---
    function setupImageUpload(zone, input, preview, btn) {
        zone.addEventListener('click', () => input.click());
        input.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const r = new FileReader();
                r.onload = (event) => {
                    preview.src = event.target.result;
                    preview.style.display = 'block';
                    zone.querySelector('p').style.display = 'none';
                    zone.querySelector('i').style.display = 'none';
                    btn.disabled = false;
                    if(input.id === 'meal-image-input') currentMealImageBase64 = event.target.result;
                    if(input.id === 'fridge-image-input') currentFridgeImageBase64 = event.target.result;
                };
                r.readAsDataURL(file);
            }
        });
    }
    setupImageUpload(mealUploadZone, mealImageInput, mealPreview, analyzeMealBtn);
    setupImageUpload(fridgeUploadZone, fridgeImageInput, fridgePreview, analyzeFridgeBtn);

    async function handleVisionRequest(base64Image, prompt, btn, resultArea) {
        if (!base64Image || !groqApiKey) return;
        btn.disabled = true;
        const origText = btn.innerHTML;
        btn.innerHTML = '<i data-lucide="loader" class="spin"></i> Analyse...';
        lucide.createIcons();
        resultArea.style.display = 'none';

        try {
            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${groqApiKey}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    model: "llama-3.2-11b-vision-preview",
                    messages: [{ role: "user", content: [ { type: "text", text: prompt }, { type: "image_url", image_url: { url: base64Image } } ] }],
                    temperature: 0.5, max_tokens: 800
                })
            });
            if (!response.ok) throw new Error('API Vision Error');
            const data = await response.json();
            resultArea.innerHTML = marked.parse(data.choices[0].message.content);
            resultArea.style.display = 'block';
            speak("Analyse terminée. Voici le résultat.");
            addXP(25); // Vision is cool, reward more!
        } catch (error) {
            showToast("Erreur d'analyse ❌");
        } finally {
            btn.disabled = false;
            btn.innerHTML = origText;
            lucide.createIcons();
        }
    }

    analyzeMealBtn.addEventListener('click', () => {
        handleVisionRequest(currentMealImageBase64, "Agis comme un nutritionniste. Analyse ce repas (calories, protéines, glucides, lipides) et donne ton avis en Markdown.", analyzeMealBtn, nutritionResult);
    });

    analyzeFridgeBtn.addEventListener('click', () => {
        handleVisionRequest(currentFridgeImageBase64, "Agis comme un chef diététique. Liste les ingrédients visibles et propose 3 recettes saines et sportives à faire avec. Formate en Markdown.", analyzeFridgeBtn, fridgeResult);
    });

    // --- Tabata Timer ---
    let tabataInterval;
    let tPhase = 'idle'; // idle, work, rest
    let tTimeLeft = 0;
    let tCurrentRound = 1;
    let tMaxRounds = 8;
    
    // Web Audio API for simple beeps
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    function beep(freq, duration) {
        if(audioCtx.state === 'suspended') audioCtx.resume();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = 'sine';
        oscillator.frequency.value = freq;
        gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
        oscillator.start();
        setTimeout(() => oscillator.stop(), duration);
    }

    function updateTabataUI() {
        tabataTimeEl.textContent = tTimeLeft;
        tRoundDisp.textContent = tCurrentRound;
        tTotalDisp.textContent = tMaxRounds;
        if(tPhase === 'work') {
            tabataCircle.className = 'tabata-circle work';
            tabataPhaseEl.textContent = 'Travail';
        } else if(tPhase === 'rest') {
            tabataCircle.className = 'tabata-circle rest';
            tabataPhaseEl.textContent = 'Repos';
        } else {
            tabataCircle.className = 'tabata-circle';
            tabataPhaseEl.textContent = 'Prêt';
        }
    }

    function tickTabata() {
        if(tTimeLeft > 0) {
            tTimeLeft--;
            if(tTimeLeft <= 3 && tTimeLeft > 0) beep(400, 200); // 3, 2, 1
            if(tTimeLeft === 0) {
                beep(800, 500); // Phase change
                if(navigator.vibrate) navigator.vibrate(500);
            }
            updateTabataUI();
        } else {
            // Switch phase
            if(tPhase === 'work') {
                if(tCurrentRound >= tMaxRounds) {
                    clearInterval(tabataInterval);
                    tPhase = 'idle';
                    updateTabataUI();
                    tabataPhaseEl.textContent = "Terminé !";
                    addXP(50); // Big reward for finishing workout
                    speak("Entraînement terminé, super boulot !");
                    tabataStartBtn.innerHTML = '<i data-lucide="play"></i> Démarrer';
                    lucide.createIcons();
                    return;
                }
                tPhase = 'rest';
                tTimeLeft = parseInt(tRestIn.value);
            } else if(tPhase === 'rest') {
                tCurrentRound++;
                tPhase = 'work';
                tTimeLeft = parseInt(tWorkIn.value);
            }
            updateTabataUI();
        }
    }

    tabataStartBtn.addEventListener('click', () => {
        if(tPhase === 'idle') {
            // Start
            tMaxRounds = parseInt(tRoundsIn.value);
            tCurrentRound = 1;
            tPhase = 'work';
            tTimeLeft = parseInt(tWorkIn.value);
            updateTabataUI();
            beep(800, 500);
            tabataInterval = setInterval(tickTabata, 1000);
            tabataStartBtn.innerHTML = '<i data-lucide="pause"></i> Pause';
        } else {
            // Pause
            clearInterval(tabataInterval);
            tPhase = 'idle';
            tabataStartBtn.innerHTML = '<i data-lucide="play"></i> Reprendre';
        }
        lucide.createIcons();
    });

    tabataResetBtn.addEventListener('click', () => {
        clearInterval(tabataInterval);
        tPhase = 'idle';
        tTimeLeft = parseInt(tWorkIn.value);
        tCurrentRound = 1;
        updateTabataUI();
        tabataStartBtn.innerHTML = '<i data-lucide="play"></i> Démarrer';
        lucide.createIcons();
    });

    // --- Calculateur TDEE ---
    tdeeBtn.addEventListener('click', () => {
        const gender = document.getElementById('tdee-gender').value;
        const age = parseInt(document.getElementById('tdee-age').value);
        const weight = parseFloat(document.getElementById('tdee-weight').value);
        const height = parseFloat(document.getElementById('tdee-height').value);
        const activity = parseFloat(document.getElementById('tdee-activity').value);
        const goal = document.getElementById('tdee-goal').value;

        if(!age || !weight || !height) return showToast("Remplis tous les champs");

        // BMR Mifflin-St Jeor
        let bmr = (10 * weight) + (6.25 * height) - (5 * age);
        bmr += (gender === 'homme') ? 5 : -161;

        let tdee = bmr * activity;

        if(goal === 'lose') tdee -= 500;
        if(goal === 'gain') tdee += 300;

        // Macros approx: Prot 2g/kg, Fat 1g/kg, rest Carbs
        let prot = weight * 2;
        let fat = weight * 1;
        let carbCalories = tdee - (prot * 4) - (fat * 9);
        let carb = Math.max(0, carbCalories / 4);

        document.getElementById('tdee-calories').textContent = `${Math.round(tdee)} kcal`;
        document.getElementById('tdee-prot').textContent = `${Math.round(prot)}g`;
        document.getElementById('tdee-fat').textContent = `${Math.round(fat)}g`;
        document.getElementById('tdee-carb').textContent = `${Math.round(carb)}g`;

        document.getElementById('tdee-result').style.display = 'block';
        addXP(10);
    });

    // --- Utilities ---
    function showToast(message) {
        toastEl.textContent = message;
        toastEl.classList.add('show');
        setTimeout(() => toastEl.classList.remove('show'), 3000);
    }
    const style = document.createElement('style');
    style.innerHTML = `@keyframes spin { 100% { transform: rotate(360deg); } } .spin { animation: spin 1s linear infinite; }`;
    document.head.appendChild(style);
});
