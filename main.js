const fromLang = document.getElementById('fromLang');
const toLang = document.getElementById('toLang');
const inputText = document.getElementById('inputText');
const translateBtn = document.getElementById('translateBtn');
const resultBox = document.getElementById('resultBox');
const micBtn = document.getElementById('micBtn');
const micStatus = document.getElementById('micStatus');
const copyBtn = document.getElementById('copyBtn');

// ─── Speech Recognition ───────────────────────────────────────────────────────
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognition = null;
let isListening = false;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
        isListening = true;
        micBtn.classList.add('listening');
        micBtn.textContent = '🔴';
        micStatus.textContent = 'Listening...';
        micStatus.classList.add('active');
    };

    recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
                finalTranscript += transcript;
            } else {
                interimTranscript += transcript;
            }
        }

        if (finalTranscript) {
            inputText.value = finalTranscript;
        } else {
            inputText.value = interimTranscript;
        }
    };

    recognition.onend = () => {
        isListening = false;
        micBtn.classList.remove('listening');
        micBtn.textContent = '🎙';
        micStatus.textContent = 'tap to speak';
        micStatus.classList.remove('active');

        if (inputText.value.trim()) {
            translateText();
        }
    };

    recognition.onerror = (event) => {
        isListening = false;
        micBtn.classList.remove('listening');
        micBtn.textContent = '🎙';
        micStatus.textContent = 'Error: ' + event.error;
        micStatus.classList.remove('active');
    };

    micBtn.addEventListener('click', () => {
        if (isListening) {
            recognition.stop();
        } else {
            const lang = fromLang.value === 'auto' ? 'en' : fromLang.value;
            recognition.lang = lang;
            recognition.start();
        }
    });
} else {
    micBtn.disabled = true;
    micBtn.style.opacity = '0.4';
    micBtn.title = 'Speech recognition not supported in this browser';
    micStatus.textContent = 'Not supported';
}

// ─── Translation ──────────────────────────────────────────────────────────────
async function translateText() {
    const text = inputText.value.trim();
    if (!text) return;

    translateBtn.textContent = '...';
    translateBtn.classList.add('loading');
    translateBtn.disabled = true;
    resultBox.innerHTML = '<span class="placeholder-text">Translating...</span>';

    const url = 'https://google-translate113.p.rapidapi.com/api/v1/translator/text';
    const options = {
        method: 'POST',
        headers: {
            'x-rapidapi-key': 'c5cd1458aamsha3a620961cea5d4p102da6jsnd1c76aa1483f',
            'x-rapidapi-host': 'google-translate113.p.rapidapi.com',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            from: fromLang.value === 'auto' ? 'auto' : fromLang.value,
            to: toLang.value,
            text: text
        })
    };

    try {
        const res = await fetch(url, options);
        const data = await res.json();

        resultBox.textContent = data.trans || 'No translation returned.';

        // QO'SHILDI → natijani ovoz chiqarib o'qish
        speakResult(data.trans, toLang.value);

    } catch (err) {
        resultBox.innerHTML = '<span class="placeholder-text">Error: Could not translate. Check your connection.</span>';
    } finally {
        translateBtn.textContent = 'Translate';
        translateBtn.classList.remove('loading');
        translateBtn.disabled = false;
    }
}

// ─── TEXT TO SPEECH (RESULT OVOZ O'QISH) ─────────────────────────
function speakResult(text, lang) {

    if (!text) return;

    const speech = new SpeechSynthesisUtterance();

    speech.text = text;
    speech.lang = lang;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);

}

// ─── COPY BUTTON ISHLASHI ─────────────────────────
copyBtn.addEventListener("click", () => {

    const text = resultBox.textContent.trim();

    if (!text) return;

    navigator.clipboard.writeText(text);

    copyBtn.textContent = "Copied!";
    copyBtn.classList.add("copied");

    setTimeout(() => {

        copyBtn.textContent = "Copy result";
        copyBtn.classList.remove("copied");

    }, 2000);

});

// ─── TILLARNI ALMASHTIRISH FUNKSIYASI ─────────────────────────
function swapLanguages() {

    const from = fromLang.value;
    const to = toLang.value;

    fromLang.value = to;
    toLang.value = from;

    const input = inputText.value;
    const result = resultBox.textContent;

    inputText.value = result;
    resultBox.textContent = input;

}

// ─── ENTER BOSIB TARJIMA QILISH ─────────────────────────
inputText.addEventListener("keydown", (e) => {

    if (e.key === "Enter" && !e.shiftKey) {

        e.preventDefault();
        translateText();

    }

});