// modules/eventModule.js - Logic for Event Countdown feature

let eventForm, newEventNameInput, newEventDateInput, eventList;
let events = []; // Array to hold event objects
let countdownInterval; // To store the interval for updating countdowns
let notifiedEvents = new Set(); // To prevent duplicate notifications

// Alarm System Setup
let audioCtx;
let alarmInterval;

function initAudioContext() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function resumeAudioContext() {
    initAudioContext();
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

function playDigitalAlarm() {
    resumeAudioContext();
    if (alarmInterval) stopDigitalAlarm();
    alarmInterval = setInterval(() => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(800, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
    }, 500);
}

function stopDigitalAlarm() {
    if (alarmInterval) {
        clearInterval(alarmInterval);
        alarmInterval = null;
    }
}

function initAlarmListeners() {
    const stopBtn = document.getElementById('stop-alarm-btn');
    if (stopBtn) {
        stopBtn.addEventListener('click', stopAlarm);
    }
    document.addEventListener('click', resumeAudioContext, { once: true });
}

function triggerAlarm(event) {
    const overlay = document.getElementById('alarm-overlay');
    const nameDisplay = document.getElementById('alarm-event-name');
    if (overlay && nameDisplay) {
        nameDisplay.textContent = event.name.toUpperCase();
        overlay.classList.remove('hidden');
        try {
            playDigitalAlarm();
        } catch (e) {
            console.error("Audio failed to trigger:", e);
        }
        sendNotification('EVENT ALARM!', `It's time for: ${event.name}`);
    }
}

function stopAlarm(e) {
    if (e) e.preventDefault();
    const overlay = document.getElementById('alarm-overlay');
    if (overlay) {
        overlay.classList.add('hidden');
        stopDigitalAlarm();
        addHistoryItem('Alarm Stopped', 'User acknowledged the event alarm.');
    }
}

function getTimeRemaining(eventDateString) {
    const eventDate = new Date(eventDateString);
    const now = new Date();
    const total = eventDate.getTime() - now.getTime();
    const seconds = Math.floor((total / 1000) % 60);
    const minutes = Math.floor((total / 1000 / 60) % 60);
    const hours = Math.floor((total / (1000 * 60 * 60)) % 24);
    const days = Math.floor(total / (1000 * 60 * 60 * 24));
    return { total, days, hours, minutes, seconds };
}

function renderEvents() {
    const eventList = document.getElementById('event-list');
    if (!eventList) return;
    eventList.innerHTML = '';
    events.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    events.forEach(event => {
        const li = document.createElement('li');
        li.dataset.id = event.id;
        const displayDate = new Date(event.date).toLocaleString('en-US', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
        li.innerHTML = `
            <div class="event-info">
                <span class="event-name">${event.name}</span>
                <span class="event-date-display">${displayDate}</span>
            </div>
            <span class="event-countdown" data-event-date="${event.date}">Calculating...</span>
            <div class="item-actions">
                <button type="button" class="delete-btn" title="Delete Event"><i class="fas fa-trash-alt"></i></button>
            </div>
        `;
        eventList.appendChild(li);
    });
    startCountdownUpdater();
}

function updateAllCountdowns() {
    document.querySelectorAll('.event-countdown').forEach(countdownSpan => {
        const eventDateString = countdownSpan.dataset.eventDate;
        const listItem = countdownSpan.closest('li');
        if (!listItem) return;
        const eventId = listItem.dataset.id;
        const { total, days, hours, minutes, seconds } = getTimeRemaining(eventDateString);
        if (total > 0) {
            countdownSpan.textContent = `${days}d ${hours}h ${minutes}m ${seconds}s`;
            countdownSpan.style.color = 'inherit';
        } else {
            countdownSpan.textContent = 'Happening Now!';
            countdownSpan.style.color = '#ff4757';
            if (!notifiedEvents.has(eventId)) {
                const event = events.find(e => e.id === eventId);
                if (event) {
                    triggerAlarm(event);
                    notifiedEvents.add(eventId);
                    addHistoryItem('Event Started', `"${event.name}" triggered the alarm.`);
                }
            }
        }
    });
}

function sendNotification(title, message) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body: message, icon: 'assets/logo.png' });
    } else {
        console.log(`Notification: ${title} - ${message}`);
    }
}

function startCountdownUpdater() {
    if (countdownInterval) clearInterval(countdownInterval);
    updateAllCountdowns();
    countdownInterval = setInterval(updateAllCountdowns, 1000);
}

/**
 * Adds a new event.
 */
async function addEvent(name, date) {
    const newEvent = {
        id: Date.now().toString(),
        name: name,
        date: date
    };

    try {
        const savedEvent = await apiRequest('/api/events', 'POST', newEvent);
        events.push(savedEvent);
        renderEvents();
        addHistoryItem('Created Event', `Scheduled "${name}" for ${new Date(date).toLocaleString()}`);
    } catch (error) {
        console.error("Failed to add event:", error);
    }
}

/**
 * Deletes an event.
 */
async function deleteEvent(id) {
    const eventToDelete = events.find(e => e.id === id);
    if (eventToDelete) {
        const name = eventToDelete.name;
        try {
            await apiRequest(`/api/events/${id}`, 'DELETE');
            events = events.filter(event => event.id !== id);
            renderEvents();
            addHistoryItem('Deleted Event', `Removed "${name}"`);
        } catch (error) {
            console.error("Failed to delete event:", error);
        }
    }
}

function setupEventListeners() {
    if (eventForm) {
        eventForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const eventName = newEventNameInput.value.trim();
            const eventDate = newEventDateInput.value;
            if (eventName && eventDate) {
                await addEvent(eventName, eventDate);
                eventForm.reset();
            }
        });
    }

    if (eventList) {
        eventList.addEventListener('click', async (e) => {
            const listItem = e.target.closest('li');
            if (!listItem) return;
            const eventId = listItem.dataset.id;
            if (e.target.closest('.delete-btn')) {
                await deleteEvent(eventId);
            }
        });
    }
}

/**
 * Initializes the Event Module.
 */
function initEvents(loadedEvents) {
    try {
        eventForm = document.getElementById('event-form');
        newEventNameInput = document.getElementById('new-event-name-input');
        newEventDateInput = document.getElementById('new-event-date-input');
        eventList = document.getElementById('event-list');

        initAlarmListeners();
        setupEventListeners();

        if (Array.isArray(loadedEvents)) {
            events = loadedEvents;
        }

        const now = new Date().getTime();
        events.forEach(e => {
            const eventTime = new Date(e.date).getTime();
            if (!isNaN(eventTime) && eventTime < now) {
                notifiedEvents.add(e.id);
            }
        });

        renderEvents();
    } catch (error) {
        console.error("Error initializing Event Module:", error);
    }
    console.log("Event Module initialized.");
}