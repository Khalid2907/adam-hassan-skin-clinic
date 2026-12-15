'use strict';

function initDetailDialogs() {
    const dialog = document.getElementById('detail-dialog');
    if (!dialog) return;

    const details = {
        'meet-dr-adam': ['dialog.specialist', 'dialog.doctor'],
        acne: ['dialog.services', 'service.acne'],
        rejuvenation: ['dialog.services', 'service.rejuvenation'],
        laser: ['dialog.services', 'service.laser'],
        hair: ['dialog.services', 'service.hair'],
        medical: ['dialog.services', 'service.medical'],
        screening: ['dialog.services', 'service.screening'],
        whatsapp: ['dialog.demo', 'dialog.chat'],
        location: ['dialog.map', 'summary.address'],
        social: ['dialog.demo', 'dialog.socialTitle'],
        privacy: ['dialog.demo', 'footer.privacy'],
        terms: ['dialog.demo', 'footer.terms']
    };

    document.querySelectorAll('[data-detail]').forEach(trigger => {
        trigger.addEventListener('click', event => {
            const key = trigger.dataset.detail;
            if (!details[key]) return;
            event.preventDefault();
            const [eyebrow, title] = details[key];
            dialog.querySelector('#detail-eyebrow').dataset.i18n = eyebrow;
            dialog.querySelector('#detail-title').dataset.i18n = title;
            const body = dialog.querySelector('#detail-body');
            body.replaceChildren();
            for (let i = 0; Object.hasOwn(window.clinicLocales.en, `dialog.${key}.${i}`); i++) {
                const paragraph = document.createElement('p');
                paragraph.dataset.i18n = `dialog.${key}.${i}`;
                body.append(paragraph);
            }
            i18n.translate(dialog);
            if (dialog.showModal) dialog.showModal();
            else dialog.setAttribute('open', '');
        });
    });

    function close() {
        if (dialog.close) dialog.close();
        else dialog.removeAttribute('open');
    }
    dialog.querySelector('#detail-close').addEventListener('click', close);
    dialog.addEventListener('click', event => {
        if (event.target === dialog) close();
    });
}

initDetailDialogs();

function initMobileNavigation() {
    const toggle = document.querySelector('.mobile-menu-toggle');
    const menu = document.querySelector('.nav-links');
    if (!toggle || !menu) return;

    function setOpen(open) {
        menu.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
    }

    toggle.addEventListener('click', () => {
        const open = !menu.classList.contains('is-open');
        setOpen(open);
        // The menu precedes the toggle in the desktop tab order.
        if (open) menu.querySelector('a')?.focus();
    });

    menu.addEventListener('click', event => {
        if (event.target.closest('a')) setOpen(false);
    });

    toggle.closest('nav').addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.classList.contains('is-open')) {
            setOpen(false);
            toggle.focus();
        }
    });

    matchMedia('(max-width: 1024px)').addEventListener('change', () => setOpen(false));
}

initMobileNavigation();
