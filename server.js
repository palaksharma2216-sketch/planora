
const express = require("express");
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

// Store data outside the public website folder
const DATA_DIR = path.join(__dirname, "..", "planora-storage");
const DATA_FILE = path.join(DATA_DIR, "tasks.json");

fs.mkdirSync(DATA_DIR, { recursive: true });

if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, "[]", "utf8");
}

app.use(express.json());
app.use(express.static(__dirname));

function readTasks() {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveTasks(tasks) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

// READ TASKS
app.get("/api/tasks", (req, res) => {
    try {
        const tasks = readTasks();
        tasks.sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
        );
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// CREATE TASK
app.post("/api/tasks", (req, res) => {
    try {
        const title = String(req.body.title || "").trim();
        const description = String(req.body.description || "").trim();

        if (!title) {
            return res.status(400).json({
                error: "Task title is required"
            });
        }

        const now = new Date().toISOString();

        const task = {
            _id: randomUUID(),
            title,
            description,
            completed: false,
            createdAt: now,
            updatedAt: now
        };

        const tasks = readTasks();
        tasks.unshift(task);
        saveTasks(tasks);

        res.status(201).json(task);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// UPDATE TASK
app.put("/api/tasks/:id", (req, res) => {
    try {
        const tasks = readTasks();
        const index = tasks.findIndex(
            task => task._id === req.params.id
        );

        if (index === -1) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        const updates = req.body;

        if (updates.title !== undefined) {
            const title = String(updates.title).trim();
            if (!title) {
                return res.status(400).json({
                    error: "Task title cannot be empty"
                });
            }
            tasks[index].title = title;
        }

        if (updates.description !== undefined) {
            tasks[index].description = String(updates.description);
        }

        if (updates.completed !== undefined) {
            tasks[index].completed = Boolean(updates.completed);
        }

        tasks[index].updatedAt = new Date().toISOString();

        saveTasks(tasks);
        res.json(tasks[index]);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE TASK
app.delete("/api/tasks/:id", (req, res) => {
    try {
        const tasks = readTasks();
        const updatedTasks = tasks.filter(
            task => task._id !== req.params.id
        );

        if (tasks.length === updatedTasks.length) {
            return res.status(404).json({
                error: "Task not found"
            });
        }

        saveTasks(updatedTasks);

        res.json({ message: "Task deleted successfully" });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`Planora running at http://localhost:${PORT}`);
});
