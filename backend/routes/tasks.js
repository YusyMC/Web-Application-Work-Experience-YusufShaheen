const express = require("express");
const router = express.Router();
const taskData = require("../data/tasks");

//all tasks with filters
router.get("/", (req, res) => {
    try {
        const { completed, priority } = req.query;

        let tasks = taskData.getAllTasks();

        if (completed !== undefined) {
            const isCompleted = completed === "true";
            tasks = tasks.filter(task => task.completed === isCompleted);
        }

        if (priority) {
            tasks = tasks.filter(task => task.priority === priority);
        }

        res.json({
            success: true,
            data: tasks,
            count: tasks.length
        });
    } catch (error) {
        console.error("Error in GET /tasks:", error);
        res.status(500).json({
            success: false,
            error: "Failed to retrieve tasks"
        });
    }
});

// POST new task
router.post("/", (req, res) => {
    try {
        const { title, description, priority = "medium" } = req.body;
        if (!title || !description) {
            return res.status(400).json({ success: false, error: "Title and description required" });
        }

        const newTask = taskData.createTask({ title, description, priority });

        res.status(201).json({ 
            success: true, 
            data: newTask,  // fixed variable name
            message: 'Task created successfully'
        });
    } catch (error) {
        res.status(500).json({ success: false, error: 'Failed to create task' });
    }
});

// PUT update task
router.put("/:id", (req, res) => {
    try {
        const taskId = parseInt(req.params.id);
        if (isNaN(taskId)) {
            return res.status(400).json({ success: false, error: 'Invalid task ID' });
        }

        const { title, description, priority, completed } = req.body;

        const updateTask = taskData.updateTask(taskId, { title, description, priority, completed }); // fixed method name
        if (!updatedTask) {
            return res.status(404).json({ success: false, error: "Task Not Found" });
        }

        res.json({
            success: true,
            data: updatedTask,
            message: "Task updated successfully"
        });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to update task" });
    }
});

// DELETE task
router.delete("/:id", (req, res) => {
    try {
        const taskId = parseInt(req.params.id);
        if (isNaN(taskId)) {
            return res.status(400).json({ success: false, error: "Invalid Task ID" });
        }

        const deleted = taskData.deleteTask(taskId);
        if (!deleted) {
            return res.status(404).json({ success: false, error: "Task Not Found" });
        }

        res.json({ success: true, message: "Task deleted" });
    } catch (error) {
        res.status(500).json({ success: false, error: "Failed to delete task" });
    }
});

module.exports = router;