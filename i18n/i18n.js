'use strict';

const i18n = (() => {
    const languages = {
        en: { dir: 'ltr', locale: 'en-GB' },
        ar: { dir: 'rtl', locale: 'ar-EG-u-nu-latn' }
    };
    const storageKey = 'adamHassanClinicLanguage';
    const root = document.documentElement;
    let language = 'en';

    function preference() {
        try {
            const saved = localStorage.getItem(storageKey);
            return Object.hasOwn(languages, saved) ? saved : 'en';
        } catch {
            return language;
        }
    }

    function setDirection(code) {
        language = code;
        root.lang = code;
        root.dir = languages[code].dir;
    }

    // Run in the head before first paint. CSS also releases the page if loading fails.
    setDirection(preference());
    if (language !== 'en') root.classList.add('translating');

    function t(key, values = {}) {
        const catalogs = window.clinicLocales;
        const message = catalogs[language]?.[key] ?? catalogs.en[key] ?? key;
        return message.replace(/\{(\w+)\}/g, (token, name) => values[name] ?? token);
    }

    function translate(container = document) {
        for (const element of container.querySelectorAll('[data-i18n]')) {
            const key = element.dataset.i18n;
            const text = t(key);
            if (text !== key && element.textContent.trim() !== text) element.textContent = text;
        }
        for (const attr of ['aria-label', 'alt', 'placeholder', 'title']) {
            const marker = 'data-i18n-' + attr;
            for (const element of container.querySelectorAll('[' + marker + ']')) {
                const key = element.getAttribute(marker);
                const text = t(key);
                if (text !== key && element.getAttribute(attr) !== text) element.setAttribute(attr, text);
            }
        }
    }

    function switchLanguage(code, persist = true) {
        if (!languages[code] || !window.clinicLocales[code] || language === code) return;
        setDirection(code);
        if (persist) {
            try {
                localStorage.setItem(storageKey, code);
            } catch {
                // Private browsing can restrict storage. Keep the in-page selection.
            }
        }
        translate();
        updateButtons();
        document.dispatchEvent(new Event('languagechange'));
    }

    function updateButtons() {
        document.querySelectorAll('[data-language]').forEach((button, index) => {
            const selected = button.dataset.language === language;
            button.setAttribute('aria-pressed', String(selected));
            if (selected) button.parentElement.style.setProperty('--selected', index);
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        if (!window.clinicLocales?.[language]) setDirection('en');
        if (language !== 'en') translate();
        root.classList.remove('translating');
        const group = document.querySelector('.language-switch');
        if (group && window.clinicLocales?.en) {
            group.querySelectorAll('[data-language]').forEach(button => {
                button.disabled = !window.clinicLocales[button.dataset.language];
                button.addEventListener('click', () => switchLanguage(button.dataset.language));
            });
            updateButtons();
            group.hidden = false;
        }
        window.addEventListener('pageshow', event => {
            if (event.persisted) switchLanguage(preference(), false);
        });
    });

    return { t, translate, get locale() { return languages[language].locale; } };
})();
