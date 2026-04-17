export async function getTasks() {
    const res = await fetch('/api/tasks');
    return res.json();
}

export async function addTask(task) {
    const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(task)
    });

    return res.json();
}

export async function deleteTask(id) {
    await fetch(`/api/tasks/${id}`, {
        method: 'DELETE'
    });
}