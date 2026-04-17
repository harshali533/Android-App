let habits = [];

exports.getHabits = (req, res) => {
    res.json(habits);
};

exports.addHabit = (req, res) => {
    const newHabit = {
        id: req.body.id || Date.now().toString(),
        name: req.body.name || "",
        completionDates: req.body.completionDates || []
    };
    habits.push(newHabit);
    res.status(201).json(newHabit);
};

exports.updateHabit = (req, res) => {
    const id = req.params.id;
    const habitIndex = habits.findIndex(h => h.id === id);
    if (habitIndex > -1) {
        habits[habitIndex] = { ...habits[habitIndex], ...req.body };
        res.json(habits[habitIndex]);
    } else {
        res.status(404).json({ message: "Habit not found" });
    }
};

exports.deleteHabit = (req, res) => {
    const id = req.params.id;
    habits = habits.filter(habit => habit.id !== id);
    res.json({ message: "Habit deleted" });
};