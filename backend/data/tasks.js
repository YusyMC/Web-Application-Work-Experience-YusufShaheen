// store task in memory
let tasks = [
    {id: 1, title: "Sample task", description: "Do something", priority: "medium", completed: false}
];


// returns all the tasks
function getAllTasks() {
    return tasks;
}

// return a task by the ID
function getTaskByID(id) {
    return tasks.find(task => task.id === id);
}

// creates a task
function createTask(taskData) {
    const newTask = {
        id: Date.now(),
        title: taskData.title,
        description: taskData.description || "",
        completed: taskData.completed || false
    };
    tasks.push(newTask);
    return newTask; 
}


// updates the task
function updateTask(id, updateData) {
    const task = getTaskByID(id);
    if (!task) return null; // if not found returns null

    // update fields
    if (updateData.title !== undefined) task.title = updateData.title;
    if (updateData.description !== undefined) task.description = updateData.description;
    if (updateData.completed !== undefined) task.completed = updateData.completed;

    return task;
}

// deletes the task
function deleteTask(id) {
    const index = tasks.findIndex(task => task.id === id);
    if (index === -1) return null; // if it is not found
    return tasks.splice(index, 1)[0]; //removes and returns the deleted tasks
}

// filter tasks by completion status
function getTasksByStatus(completed) {
    return tasks.filter(task => task.completed === completed);
}

// filters by priority
function getTasksByPriority(priority) {
    return tasks.filter(task => task.priority === priority)
}


// exports to be used elsewhere
module.exports = {
    getAllTasks,
    getTaskByID,
    createTask,
    updateTask,
    deleteTask,
    getTasksByStatus,
    getTasksByPriority
};