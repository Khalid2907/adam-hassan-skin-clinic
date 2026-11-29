'use strict';

const STORAGE_KEY = 'adamHassanClinicBooking';
const $ = (id) => document.getElementById(id);

const start = new Date(2026, 11, 5, 12);
const times = ['12:00 PM', '1:30 PM', '3:00 PM', '4:30 PM', '5:00 PM', '6:30 PM'];
const panels = ['visit', 'details', 'review', 'done'];

const format = (date, options) => date.toLocaleDateString('en-GB', options);
const longDate = (date) => format(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortDate = (date) => format(date, { day: 'numeric', month: 'short' });

function dateAt(offset) {

    return new Date(start.getFullYear(), start.getMonth(), start.getDate() + offset, 12);

}

function loadState() {

    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return {};
        return JSON.parse(raw) || {};
    } catch {
        return {};
    }

}

function saveState(partial) {

    try {
        const current = loadState();
        const next = { ...current, ...partial };
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
    } catch {
        return partial;
    }

}

function clearState() {

    try {
        sessionStorage.removeItem(STORAGE_KEY);
    } catch {
        return;
    }

}

const saved = loadState();
let week = typeof saved.week === 'number' ? saved.week : 0;
let selectedDay = typeof saved.dayOffset === 'number' ? dateAt(saved.dayOffset) : null;
let selectedDayOffset = typeof saved.dayOffset === 'number' ? saved.dayOffset : null;
let selectedTime = saved.time || '';

function when() {

    return selectedDay
        ? longDate(selectedDay) + (selectedTime ? ' · ' + selectedTime : '')
        : 'Choose a date and time';

}

function updateSummary() {

    const serviceEl = $('service');
    const currentService = serviceEl ? serviceEl.value : (loadState().service || '');

    if ($('summary-service')) {
        $('summary-service').textContent = currentService || 'Choose a service';
    }
    if ($('summary-when')) {
        $('summary-when').textContent = when();
    }
    if ($('visit-error') && currentService && selectedDay && selectedTime) {
        $('visit-error').hidden = true;
    }

}

function choice(parent, label, pressed, action, disabled = false) {

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-pressed', String(pressed));
    button.disabled = disabled;
    button.addEventListener('click', action);
    parent.append(button);
    return button;

}

function renderTimes() {

    const slotsEl = $('slots');
    const timeHelpEl = $('time-help');
    if (!slotsEl || !timeHelpEl) return;

    slotsEl.replaceChildren();
    timeHelpEl.textContent = selectedDay
        ? shortDate(selectedDay) + ' · Cairo local time'
        : 'Choose a date to see sample times in Cairo local time.';

    if (!selectedDay) return;

    const options = selectedDay.getDay() === 6 ? times.slice(0, 4) : times;
    for (const time of options) {
        const button = choice(slotsEl, time, selectedTime === time, () => {
            selectedTime = time;
            saveState({ time: selectedTime });
            for (const item of slotsEl.children) {
                item.setAttribute('aria-pressed', String(item === button));
            }
            updateSummary();
        });
        button.textContent = time;
    }

}

function renderWeek() {

    const daysEl = $('days');
    const calendarLabelEl = $('calendar-label');
    const previousEl = $('previous');
    const nextEl = $('next');

    if (!daysEl || !calendarLabelEl || !previousEl || !nextEl) return;

    const offset = week * 7;
    calendarLabelEl.textContent = shortDate(dateAt(offset)) + ' – ' + shortDate(dateAt(offset + 6)) + ' 2026';
    previousEl.disabled = week === 0;
    nextEl.disabled = week === 3;
    daysEl.replaceChildren();

    for (let i = 0; i < 7; i++) {
        const currentOffset = offset + i;
        const date = dateAt(currentOffset);
        const closed = date.getDay() === 5;
        const button = choice(
            daysEl,
            longDate(date) + (closed ? ', clinic closed' : ''),
            selectedDay !== null && +date === +selectedDay,
            () => {
                if (!selectedDay || +selectedDay !== +date) {
                    selectedTime = '';
                }
                selectedDay = date;
                selectedDayOffset = currentOffset;
                saveState({ week, dayOffset: selectedDayOffset, time: selectedTime });
                for (const item of daysEl.children) {
                    item.setAttribute('aria-pressed', String(item === button));
                }
                renderTimes();
                updateSummary();
            },
            closed
        );
        const dayLabel = document.createElement('small');
        dayLabel.textContent = format(date, { weekday: 'short' });
        button.append(dayLabel, String(date.getDate()));
    }

}

function populateReviewFields() {

    const state = loadState();
    const serviceVal = ($('service') && $('service').value) || state.service || 'General dermatology consultation';
    const whenVal = when() !== 'Choose a date and time' ? when() : (state.when || 'Saturday, 5 December 2026 · 12:00 PM');
    const nameVal = ($('full-name') && $('full-name').value.trim()) || state.fullName || 'Nour Adel';
    const phoneVal = ($('phone') && $('phone').value.trim()) || state.phone || '+20 10 0000 0000';

    if ($('review-service')) $('review-service').textContent = serviceVal;
    if ($('review-when')) $('review-when').textContent = whenVal;
    if ($('review-name')) $('review-name').textContent = nameVal;
    if ($('review-phone')) $('review-phone').textContent = phoneVal;

    if ($('done-service')) $('done-service').textContent = serviceVal;
    if ($('done-when')) $('done-when').textContent = whenVal;

}

function show(id) {

    const isMultiStepSinglePage = panels.every((panelId) => Boolean($(panelId)));

    if (!isMultiStepSinglePage) {
        const pageMap = {
            visit: 'booking.html',
            details: 'details.html',
            review: 'review.html',
            done: 'done.html'
        };
        if (pageMap[id]) {
            window.location.href = pageMap[id];
        }
        return;
    }

    const index = panels.indexOf(id);
    for (const panel of panels) {
        $(panel).hidden = panel !== id;
    }

    const steps = document.querySelector('.steps');
    if (steps) {
        steps.hidden = id === 'done';
        [...steps.children].forEach((step, i) => {
            if (i === index) step.setAttribute('aria-current', 'step');
            else step.removeAttribute('aria-current');
        });
    }

    const heading = $(id).querySelector('h2');
    if (heading) heading.focus({ preventScroll: true });
    $(id).scrollIntoView({ block: 'nearest' });

}

function check(input, valid, errorId) {

    if (!input) return;
    input.setAttribute('aria-invalid', String(!valid));
    const errorEl = $(errorId);
    if (errorEl) errorEl.hidden = valid;

}

function initMobileNavigation() {

    const menuButton = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    const links = document.querySelectorAll('.nav-link');

    if (!menuButton || !navLinks) return;

    menuButton.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('is-open');
        menuButton.setAttribute('aria-expanded', String(isOpen));
    });

    links.forEach((link) => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('is-open');
            menuButton.setAttribute('aria-expanded', 'false');
        });
    });

}

function initDetailDialogs() {

    const dialog = $('detail-dialog');
    if (!dialog) return;

    const eyebrowEl = $('detail-eyebrow');
    const titleEl = $('detail-title');
    const bodyEl = $('detail-body');
    const closeBtn = $('detail-close');

    const DETAILS = {
        acne: {
            eyebrow: 'DERMATOLOGY SERVICES',
            title: 'Acne & Acne Scar Treatment',
            paragraphs: [
                'A consultation can look at active breakouts, lingering discoloration and changes in texture. Dr. Adam will review what you’ve already tried and help you plan what to address first.'
            ]
        },
        rejuvenation: {
            eyebrow: 'DERMATOLOGY SERVICES',
            title: 'Skin Rejuvenation',
            paragraphs: [
                'Discuss changes in tone, texture or signs of ageing. Your consultation covers the options that may suit your skin, expected downtime and what a realistic result looks like.'
            ]
        },
        laser: {
            eyebrow: 'DERMATOLOGY SERVICES',
            title: 'Laser Treatments',
            paragraphs: [
                'Your first visit includes a discussion of your skin type, treatment goals and any factors that may affect whether a laser procedure is suitable for you.'
            ]
        },
        medical: {
            eyebrow: 'DERMATOLOGY SERVICES',
            title: 'Medical Dermatology',
            paragraphs: [
                'Dr. Adam will examine the affected area and review your symptoms and history. The visit may cover ongoing concerns such as eczema, rosacea or psoriasis, as well as changes you’ve recently noticed.'
            ]
        },
        social: {
            eyebrow: 'PORTFOLIO DEMONSTRATION',
            title: 'Clinic social channels',
            paragraphs: [
                'Instagram and Facebook links are placeholders for this fictional clinic.'
            ]
        },
        privacy: {
            eyebrow: 'PORTFOLIO DEMONSTRATION',
            title: 'Privacy Policy',
            paragraphs: [
                'This Figma prototype simulates an appointment request. The form does not collect or transmit information.'
            ]
        },
        terms: {
            eyebrow: 'PORTFOLIO DEMONSTRATION',
            title: 'Terms',
            paragraphs: [
                'This project depicts a fictional clinic. Content is provided as a demonstration of the website design.'
            ]
        }
    };

    document.querySelectorAll('[data-detail]').forEach((trigger) => {
        trigger.addEventListener('click', (event) => {
            const key = trigger.getAttribute('data-detail');
            const data = DETAILS[key];
            if (!data) return;

            event.preventDefault();
            eyebrowEl.textContent = data.eyebrow;
            titleEl.textContent = data.title;
            bodyEl.replaceChildren();
            data.paragraphs.forEach((text) => {
                const p = document.createElement('p');
                p.textContent = text;
                bodyEl.appendChild(p);
            });

            if (typeof dialog.showModal === 'function') {
                dialog.showModal();
            } else {
                dialog.setAttribute('open', '');
            }
        });
    });

    if (closeBtn) {
        closeBtn.addEventListener('click', () => dialog.close());
    }

    dialog.addEventListener('click', (event) => {
        if (event.target === dialog) dialog.close();
    });

}

function initBookingFlow() {

    const serviceEl = $('service');
    if (serviceEl) {
        if (saved.service) {
            serviceEl.value = saved.service;
        }
        serviceEl.addEventListener('change', () => {
            saveState({ service: serviceEl.value });
            updateSummary();
        });
    }

    if ($('full-name') && saved.fullName) {
        $('full-name').value = saved.fullName;
    }
    if ($('phone') && saved.phone) {
        $('phone').value = saved.phone;
    }

    if ($('previous')) {
        $('previous').addEventListener('click', () => {
            week--;
            saveState({ week });
            renderWeek();
        });
    }

    if ($('next')) {
        $('next').addEventListener('click', () => {
            week++;
            saveState({ week });
            renderWeek();
        });
    }

    if ($('details-button')) {
        $('details-button').addEventListener('click', () => {
            const currentService = serviceEl ? serviceEl.value : saved.service;
            if (currentService && selectedDay && selectedTime) {
                saveState({
                    service: currentService,
                    week,
                    dayOffset: selectedDayOffset,
                    time: selectedTime,
                    when: when()
                });
                show('details');
                return;
            }
            if ($('visit-error')) $('visit-error').hidden = false;
            if (serviceEl && !serviceEl.value) serviceEl.focus();
            else if (!selectedDay) $('days')?.querySelector('button:enabled')?.focus();
            else $('slots')?.querySelector('button:enabled')?.focus();
        });
    }

    document.querySelectorAll('[data-go]').forEach((button) => {
        button.addEventListener('click', () => show(button.dataset.go));
    });

    if ($('details-form')) {
        $('details-form').addEventListener('submit', (event) => {
            event.preventDefault();
            const name = $('full-name');
            const phone = $('phone');
            const validName = name.value.trim().length >= 2;
            const digits = phone.value.replace(/\D/g, '');
            const validPhone = /^[+\d\s().-]+$/.test(phone.value) && digits.length >= 7 && digits.length <= 15;

            check(name, validName, 'name-error');
            check(phone, validPhone, 'phone-error');

            if (!validName || !validPhone) {
                (validName ? phone : name).focus();
                return;
            }

            saveState({
                fullName: name.value.trim(),
                phone: phone.value.trim()
            });

            populateReviewFields();
            show('review');
        });
    }

    if ($('send')) {
        $('send').addEventListener('click', () => {
            populateReviewFields();
            show('done');
        });
    }

    if ($('restart')) {
        $('restart').addEventListener('click', () => {
            clearState();
            if (serviceEl) serviceEl.value = '';
            if ($('details-form')) $('details-form').reset();
            check($('full-name'), true, 'name-error');
            check($('phone'), true, 'phone-error');
            week = 0;
            selectedDay = null;
            selectedDayOffset = null;
            selectedTime = '';
            renderWeek();
            renderTimes();
            updateSummary();
            show('visit');
        });
    }

    renderWeek();
    renderTimes();
    updateSummary();
    populateReviewFields();

}

initMobileNavigation();
initDetailDialogs();
initBookingFlow();
