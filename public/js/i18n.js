// =====================================================
// i18n.js - Full Website Translation via Google Translate
// =====================================================

const SUPPORTED_LANGS = {
    en: 'English', hi: 'हिंदी', mr: 'मराठी', ta: 'தமிழ்',
    te: 'తెలుగు', kn: 'ಕನ್ನಡ', bn: 'বাংলা',
    gu: 'ગુજરાતી', pa: 'ਪੰਜਾਬੀ', ml: 'മലയാളം'
};

function initI18n() {
    injectLangPicker();
    
    // Inject Google Translate Script
    const script = document.createElement('script');
    script.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    document.head.appendChild(script);

    // Hide Google Translate default UI via CSS
    const style = document.createElement('style');
    style.textContent = `
        .goog-te-banner-frame.skiptranslate { display: none !important; }
        body { top: 0px !important; }
        .goog-text-highlight { background-color: transparent !important; box-shadow: none !important; }
        #google_translate_element { display: none !important; }
    `;
    document.head.appendChild(style);
}

window.googleTranslateElementInit = function() {
    new google.translate.TranslateElement({
        pageLanguage: 'en',
        includedLanguages: Object.keys(SUPPORTED_LANGS).join(','),
        autoDisplay: false
    }, 'google_translate_element');
};

function injectLangPicker() {
    const authLinks = document.getElementById('authLinks');
    if (!authLinks) return;

    let curr = 'en';
    const match = document.cookie.match(/googtrans=\/[a-z]{2}\/([a-z]{2})/);
    if (match) curr = match[1];

    const options = Object.entries(SUPPORTED_LANGS)
        .map(([code, name]) => `<option value="${code}" ${code === curr ? 'selected' : ''}>${name}</option>`)
        .join('');

    const picker = document.createElement('li');
    picker.className = 'nav-item d-flex align-items-center ms-2';
    // Style with white background and dark text for better readability
    picker.innerHTML = `
        <div id="google_translate_element"></div>
        <select id="langPicker" onchange="switchLang(this.value)"
            style="background:white;color:#1b4332;border:1px solid #40916c;
                   border-radius:6px;padding:0.3rem 0.5rem;font-size:0.85rem;font-weight:600;cursor:pointer;outline:none;">
            ${options}
        </select>`;
    authLinks.parentNode.insertBefore(picker, authLinks);
}

function switchLang(lang) {
    // 1. Update cookie for persistence
    if (lang === 'en') {
        document.cookie = `googtrans=/en/en; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
        document.cookie = `googtrans=/en/en; expires=Thu, 01 Jan 1970 00:00:00 UTC; domain=.${location.hostname}; path=/;`;
    } else {
        document.cookie = `googtrans=/en/${lang}; path=/`;
        document.cookie = `googtrans=/en/${lang}; domain=.${location.hostname}; path=/`;
    }

    // 2. Trigger Google Translate instantly without reload
    const googleSelect = document.querySelector('select.goog-te-combo');
    if (googleSelect) {
        googleSelect.value = lang;
        googleSelect.dispatchEvent(new Event('change'));
    } else {
        // Fallback to reload if widget is not fully initialized
        location.reload();
    }
}

document.addEventListener('DOMContentLoaded', initI18n);
