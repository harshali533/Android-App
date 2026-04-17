let events = [];

exports.getEvents = (req, res) => {
    res.json(events);
};

exports.addEvent = (req, res) => {
    const newEvent = {
        id: req.body.id || Date.now().toString(),
        name: req.body.name || "",
        date: req.body.date || ""
    };
    events.push(newEvent);
    res.status(201).json(newEvent);
};

exports.deleteEvent = (req, res) => {
    const id = req.params.id;
    events = events.filter(event => event.id !== id);
    res.json({ message: "Event deleted" });
};