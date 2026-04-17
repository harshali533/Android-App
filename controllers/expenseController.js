let expenses = [];

exports.getExpenses = (req, res) => {
    res.json(expenses);
};

exports.addExpense = (req, res) => {
    const newExpense = {
        id: req.body.id || Date.now().toString(),
        description: req.body.description || "",
        amount: req.body.amount || 0,
        type: req.body.type || "expense",
        date: req.body.date || new Date().toISOString().split('T')[0]
    };
    expenses.push(newExpense);
    res.status(201).json(newExpense);
};

exports.deleteExpense = (req, res) => {
    const id = req.params.id;
    expenses = expenses.filter(e => e.id !== id);
    res.json({ message: "Expense deleted" });
};