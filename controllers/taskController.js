let tasks = [];

exports.getTasks = (req, res) => {
    res.json(tasks);
};

exports.addTask = (req, res) => {
    // Handle full task objects sent from frontend
    const newTask = {
        id: req.body.id || Date.now().toString(),
        text: req.body.text || "",
        description: req.body.description || "",
        dueDate: req.body.dueDate || "",
        completed: req.body.completed || false,
        createdAt: req.body.createdAt || Date.now()
    };
    tasks.push(newTask);
    res.status(201).json(newTask);
};

exports.updateTask = (req, res) => {
    const id = req.params.id;
    const taskIndex = tasks.findIndex(t => t.id === id);
    if (taskIndex > -1) {
        tasks[taskIndex] = { ...tasks[taskIndex], ...req.body };
        res.json(tasks[taskIndex]);
    } else {
        res.status(404).json({ message: "Task not found" });
    }
};

exports.deleteTask = (req, res) => {
    const id = req.params.id;
    tasks = tasks.filter(task => task.id !== id);
    res.json({ message: "Task deleted" });
};