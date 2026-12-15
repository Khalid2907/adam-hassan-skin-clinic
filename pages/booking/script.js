'use strict';

const STORAGE_KEY = 'adamHassanClinicBooking';
const $ = (id) => document.getElementById(id);

const start = new Date(2026, 11, 5, 12);
const times = ['12:00 PM', '1:30 PM', '3:00 PM', '4:30 PM', '5:00 PM', '6:30 PM'];
const panels = ['visit', 'details', 'review', 'done'];

const format = (date, options) => date.toLocaleDateString(i18n.locale, options);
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

// Keep the original option values and time slots stable across saved bookings.
function serviceLabel(value) {
    const key = ['general', 'acne', 'rejuvenation', 'laser', 'hair', 'screening']
        .map(id => 'booking.' + id)
        .find(id => window.clinicLocales.en[id] === value);
    return key ? i18n.t(key) : value;
}

function timeLabel(time) {
    const [hour, minute] = time.split(/[: ]/);
    const date = dateAt(0);
    date.setHours(Number(hour) % 12 + (time.endsWith('PM') ? 12 : 0), Number(minute));
    return date.toLocaleTimeString(i18n.locale, { hour: 'numeric', minute: '2-digit', hour12: true });
}

function when() {

    return selectedDay
        ? longDate(selectedDay) + (selectedTime ? ' · ' + timeLabel(selectedTime) : '')
        : i18n.t('summary.chooseTime');

}

function updateSummary() {

    const serviceEl = $('service');
    const currentService = serviceEl ? serviceEl.value : (loadState().service || '');

    if ($('summary-service')) {
        $('summary-service').textContent = serviceLabel(currentService) || i18n.t('summary.chooseService');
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
        ? i18n.t('calendar.cairo', { date: shortDate(selectedDay) })
        : i18n.t('calendar.hint');

    if (!selectedDay) return;

    const options = selectedDay.getDay() === 6 ? times.slice(0, 4) : times;
    for (const time of options) {
        const label = timeLabel(time);
        const button = choice(slotsEl, label, selectedTime === time, () => {
            selectedTime = time;
            saveState({ time: selectedTime });
            for (const item of slotsEl.children) {
                item.setAttribute('aria-pressed', String(item === button));
            }
            updateSummary();
        });
        button.textContent = label;
    }

}

function renderWeek() {

    const daysEl = $('days');
    const calendarLabelEl = $('calendar-label');
    const previousEl = $('previous');
    const nextEl = $('next');

    if (!daysEl || !calendarLabelEl || !previousEl || !nextEl) return;

    const offset = week * 7;
    calendarLabelEl.textContent = new Intl.DateTimeFormat(i18n.locale, {
        day: 'numeric', month: 'short', year: 'numeric'
    }).formatRange(dateAt(offset), dateAt(offset + 6));
    previousEl.disabled = week === 0;
    nextEl.disabled = week === 3;
    daysEl.replaceChildren();

    for (let i = 0; i < 7; i++) {
        const currentOffset = offset + i;
        const date = dateAt(currentOffset);
        const closed = date.getDay() === 5;
        const button = choice(
            daysEl,
            closed ? i18n.t('calendar.closed', { date: longDate(date) }) : longDate(date),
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
        dayLabel.className = 'full-day';
        const compactDay = document.createElement('small');
        compactDay.className = 'compact-day';
        compactDay.textContent = format(date, { weekday: 'narrow' });
        button.append(dayLabel, compactDay, String(date.getDate()));
    }

}

function populateReviewFields() {

    const state = loadState();
    const serviceVal = serviceLabel($('service')?.value || state.service) || i18n.t('booking.general');
    const whenVal = selectedDay ? when() : longDate(start) + ' · ' + timeLabel(times[0]);
    const nameVal = ($('full-name') && $('full-name').value.trim()) || state.fullName || i18n.t('details.sample');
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
                    time: selectedTime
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
            const normalized = phone.value.replace(/[٠-٩۰-۹]/g, digit => String(digit.charCodeAt(0) & 15));
            const digits = normalized.replace(/\D/g, '');
            const validPhone = /^[+\d\s().-]+$/.test(normalized) && digits.length >= 7 && digits.length <= 15;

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

    function renderBooking() {
        renderWeek();
        renderTimes();
        updateSummary();
        populateReviewFields();
    }
    document.addEventListener('languagechange', renderBooking);
    renderBooking();

}

document.addEventListener('DOMContentLoaded', initBookingFlow);
