// modules/habitModule.js - Logic for Habit Tracker feature

let habitForm, newHabitInput, habitList;
let habits = []; // Array to hold habit objects

/**
 * Renders all habits to the UI.
 */
function renderHabits() {
    if (!habitList) return;
    habitList.innerHTML = '';
    habits.forEach(habit => {
        const li = document.createElement('li');
        li.dataset.id = habit.id;

        const today = new Date().toDateString();
        const isCompletedToday = habit.completionDates.includes(today);
        const completedClass = isCompletedToday ? 'completed' : '';

        li.innerHTML = `
            <span>${habit.name}</span>
            <div class="item-actions">
                <button type="button" class="complete-btn ${completedClass}" title="${isCompletedToday ? 'Completed Today!' : 'Mark Complete'}">
                    <i class="fas ${isCompletedToday ? 'fa-check-square' : 'fa-square'}"></i>
                </button>
                <button type="button" class="delete-btn" title="Delete Habit"><i class="fas fa-trash-alt"></i></button>
            </div>
        `;
        habitList.appendChild(li);
    });
}

/**
 * Adds a new habit.
 */
async function addHabit(name) {
    const newHabit = {
        id: Date.now().toString(),
        name: name,
        completionDates: []
    };

    try {
        const savedHabit = await apiRequest('/api/habits', 'POST', newHabit);
        habits.push(savedHabit);
        renderHabits();
        addHistoryItem('Created Habit', `Started tracking "${name}"`);
    } catch (error) {
        console.error("Failed to add habit:", error);
    }
}

/**
 * Toggles a habit's completion status for the current day.
 */
async function toggleHabitComplete(id) {
    const habit = habits.find(h => h.id === id);
    if (habit) {
        const today = new Date().toDateString();
        const dates = [...habit.completionDates];
        const index = dates.indexOf(today);

        if (index > -1) {
            dates.splice(index, 1);
        } else {
            dates.push(today);
        }

        try {
            const updatedHabit = await apiRequest(`/api/habits/${id}`, 'PUT', { completionDates: dates });
            const habitIndex = habits.findIndex(h => h.id === id);
            if (habitIndex > -1) {
                habits[habitIndex] = updatedHabit;
                const action = index > -1 ? 'Habit Update' : 'Habit Completed';
                const detail = index > -1 ? `Unmarked "${habit.name}" for today.` : `Marked "${habit.name}" as done for today!`;
                addHistoryItem(action, detail);
                renderHabits();
            }
        } catch (error) {
            console.error("Failed to toggle habit:", error);
        }
    }
}

/**
 * Deletes a habit.
 */
async function deleteHabit(id) {
    const habitToDelete = habits.find(h => h.id === id);
    if (habitToDelete) {
        const name = habitToDelete.name;
        try {
            await apiRequest(`/api/habits/${id}`, 'DELETE');
            habits = habits.filter(habit => habit.id !== id);
            renderHabits();
            addHistoryItem('Deleted Habit', `Removed "${name}"`);
        } catch (error) {
            console.error("Failed to delete habit:", error);
        }
    }
}

/**
 * Initializes the Habit Module.
 */
function initHabits(loadedHabits) {
    try {
        habitForm = document.getElementById('habit-form');
        newHabitInput = document.getElementById('new-habit-input');
        habitList = document.getElementById('habit-list');

        if (habitForm) {
            habitForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const habitName = newHabitInput.value.trim();
                if (habitName) {
                    await addHabit(habitName);
                    newHabitInput.value = '';
                }
            });
        }

        if (habitList) {
            habitList.addEventListener('click', async (e) => {
                const listItem = e.target.closest('li');
                if (!listItem) return;

                const habitId = listItem.dataset.id;
                if (e.target.closest('.complete-btn')) {
                    await toggleHabitComplete(habitId);
                } else if (e.target.closest('.delete-btn')) {
                    await deleteHabit(habitId);
                }
            });
        }

        if (Array.isArray(loadedHabits)) {
            habits = loadedHabits;
        }
        renderHabits();
    } catch (error) {
        console.error("Habit fail:", error);
    }
    console.log("Habit Module initialized.");
}