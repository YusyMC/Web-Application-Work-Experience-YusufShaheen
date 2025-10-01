const API_BASE_URL = "http://localhost:3000/api";

let taskForm;
let taskList;
let loadingElement;
let errorElement;
let successElement;
let emptyState;
let currentTasks

document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    taskForm = document.getElementById("task-form");
    taskList = document.getElementById("task-list");
    loadingElement = document.getElementById("loading");
    errorElement = document.getElementById("error-message");
    successElement = document.getElementById("success-message");
    emptyState = document.getElementById("empty-state");

    setupEventListener();
    loadTasks();
}

function setupEventListener() {
    if (taskForm) {
        taskForm.addEventListener("submit", handleTaskSubmit);
    }

    // filter buttons
    document.querySelectorAll("filter-status")?.addEventListener("change", (e) => {
        filterTasks(e.target.value);
    })

    // Sort controls - assuming a select with id 'sort-tasks'
    document.getElementById('sort-tasks')?.addEventListener('change', (e) => {
        sortTasks(e.target.value);
    });

    // Search input - assuming input with id 'search-tasks'
    document.getElementById('search-tasks')?.addEventListener('input', (e) => {
        searchTasks(e.target.value);
    });
}

// Form submission handler
async function handleTaskSubmit(event) {
    event.preventDefault();

    const formData = new FormData(taskForm);
    const taskData = {
        title: formData.get('title').trim(),
        description: formData.get('description').trim(),
        priority: formData.get('priority') || 'medium'
    };

    if (!taskData.title || !taskData.description) {
        showError('Please fill in all required fields');
        return;
    }

    try {
        await createTask(taskData);
        taskForm.reset();
        showSuccess('Task created successfully!');
        await loadTasks();
    } catch (error) {
        showError('Failed to create task: ' + error.message);
    }
}

// load tasks from backend
async function loadTasks(filters = {}) {
    try {
        showLoading(true);
        hideMessages();

        // fetching from API
        let url = new URL(`${API_BASE_URL}/tasks`);
        Object.keys(filters).forEach(key => {
            if (filters[key] !== "" && filters[key] !== undefined) {
                url.searchParams.append(key, filters[key]);
            }
        });

        const response = await fetch(url.toString());

        if (!response.ok) {
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const result = await response.json();

        currentTasks = result.data || [];
        displayTasks(currentTasks);
    } catch (error) {
        console.error("Error loading tasks:", error);
        showError("Failed to load tasks: " + error.message);
    } finally {
        showLoading(false);
    }
}

async function createTask(taskData) {
    const response = await fetch (`${API_BASE_URL}/tasks`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(taskData)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create Task")
    }

    return response.json();
}

async function updateTask(taskId, updateData) {
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update task');
    }

    return response.json();
}

async function deleteTask(taskId) {
    const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: 'DELETE'
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete task');
    }

    return response.json();
}



// Displaying UI tasks
function displayTasks(tasks) {
    if (!taskList) return;

    taskList.innerHTML = '';

    if (tasks.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    tasks.forEach(task => {
        const taskElement = createTaskElement(task);
        taskList.appendChild(taskElement);
    });
}

//  task card element
function createTaskElement(task) {
    const taskDiv = document.createElement('div');
    taskDiv.className = `task-item ${task.completed ? 'task-completed' : ''} priority-${task.priority}`;
    taskDiv.dataset.taskId = task.id;

    taskDiv.innerHTML = `
        <div class="task-content">
            <h3 class="task-title">${escapeHtml(task.title)}</h3>
            <p class="task-description">${escapeHtml(task.description)}</p>
            <div class="task-meta">
                <span class="task-priority priority-${task.priority}">${task.priority}</span>
                <span class="task-status">${task.completed ? 'Completed' : 'Pending'}</span>
            </div>
        </div>
        <div class="task-actions">
            <button class="btn btn-sm btn-success" onclick="toggleTaskComplete(${task.id}, ${!task.completed})">
                ${task.completed ? 'Mark Pending' : 'Mark Complete'}
            </button>
            <button class="btn btn-sm btn-secondary" onclick="openEditModal(${task.id})">Edit</button>
            <button class="btn btn-sm btn-danger" onclick="confirmDeleteTask(${task.id})">Delete</button>
        </div>
    `;

    return taskDiv;
}


// Toggle task completion
async function toggleTaskComplete(taskId, completed) {
    try {
        await updateTask(taskId, { completed });
        showSuccess(`Task marked as ${completed ? 'completed' : 'pending'}`);
        await loadTasks();
    } catch (error) {
        showError('Failed to update task: ' + error.message);
    }
}

// Open edit modal and populate form (implement modal in HTML)
function openEditModal(taskId) {
    const task = currentTasks.find(t => t.id === taskId);
    if (!task) {
        showError('Task not found for editing');
        return;
    }

    // Assuming you have a modal with inputs for editing:
    const modal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-task-form');

    if (!modal || !editForm) {
        showError('Edit modal or form not found');
        return;
    }

    // Populate form fields
    editForm.elements['edit-task-id'].value = task.id;
    editForm.elements['edit-task-title'].value = task.title;
    editForm.elements['edit-task-description'].value = task.description;
    editForm.elements['edit-task-priority'].value = task.priority;
    editForm.elements['edit-task-completed'].checked = task.completed;

    modal.classList.remove('hidden');

    // Setup form submit
    editForm.onsubmit = async function(e) {
        e.preventDefault();

        const updatedData = {
            title: editForm.elements['edit-title'].value.trim(),
            description: editForm.elements['edit-description'].value.trim(),
            priority: editForm.elements['edit-priority'].value,
            completed: editForm.elements['edit-completed'].checked
        };

        if (!updatedData.title || !updatedData.description) {
            showError('Please fill in all required fields');
            return;
        }

        try {
            await updateTask(taskId, updatedData);
            showSuccess('Task updated successfully');
            modal.classList.add('hidden');
            await loadTasks();
        } catch (error) {
            showError('Failed to update task: ' + error.message);
        }
    };

    // Close modal on cancel button
    document.getElementById('edit-cancel-btn')?.addEventListener('click', () => {
        modal.classList.add('hidden');
    });
}

// Confirm delete dialog
function confirmDeleteTask(taskId) {
    if (confirm('Are you sure you want to delete this task?')) {
        handleDeleteTask(taskId);
    }
}

async function handleDeleteTask(taskId) {
    try {
        await deleteTask(taskId);
        showSuccess('Task deleted successfully');
        await loadTasks();
    } catch (error) {
        showError('Failed to delete task: ' + error.message);
    }
}

// Show/hide loading indicator
function showLoading(show) {
    if (loadingElement) {
        loadingElement.classList.toggle('hidden', !show);
    }
}

function showError(message) {
    if (errorElement) {
        errorElement.querySelector('p').textContent = message;
        errorElement.classList.remove('hidden');
        setTimeout(() => errorElement.classList.add('hidden'), 5000);
    }
}

function showSuccess(message) {
    if (successElement) {
        successElement.querySelector('p').textContent = message;
        successElement.classList.remove('hidden');
        setTimeout(() => successElement.classList.add('hidden'), 3000);
    }
}

function hideMessages() {
    if (errorElement) errorElement.classList.add('hidden');
    if (successElement) successElement.classList.add('hidden');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Filtering by status
function filterTasks(status) {
    let filterValue = status;

    if (filterValue === 'all') {
        // Clear filters
        loadTasks(currentFilterParams());
    } else if (filterValue === 'completed') {
        loadTasks({ completed: true, ...currentFilterParams() });
    } else if (filterValue === 'pending') {
        loadTasks({ completed: false, ...currentFilterParams() });
    } else {
        loadTasks(currentFilterParams());
    }
}

// Filtering by priority
function filterByPriority(priority) {
    if (priority === 'all') {
        loadTasks(currentFilterParams());
    } else {
        loadTasks({ priority, ...currentFilterParams() });
    }
}

// Sorting tasks - frontend only because backend doesn't support sorting
function sortTasks(criteria) {
    let sortedTasks = [...currentTasks];

    switch (criteria) {
        case 'title-asc':
            sortedTasks.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case 'title-desc':
            sortedTasks.sort((a, b) => b.title.localeCompare(a.title));
            break;
        case 'priority-asc':
            sortedTasks.sort((a, b) => priorityValue(a.priority) - priorityValue(b.priority));
            break;
        case 'priority-desc':
            sortedTasks.sort((a, b) => priorityValue(b.priority) - priorityValue(a.priority));
            break;
        case 'completed-first':
            sortedTasks.sort((a, b) => b.completed - a.completed);
            break;
        case 'pending-first':
            sortedTasks.sort((a, b) => a.completed - b.completed);
            break;
    }

    displayTasks(sortedTasks);
}

// Convert priority string to a number for sorting
function priorityValue(priority) {
    switch (priority) {
        case 'high': return 3;
        case 'medium': return 2;
        case 'low': return 1;
        default: return 0;
    }
}

// Search tasks by title or description (frontend)
function searchTasks(query) {
    query = query.toLowerCase();
    const filtered = currentTasks.filter(task =>
        task.title.toLowerCase().includes(query) || task.description.toLowerCase().includes(query)
    );

    displayTasks(filtered);
}

// Helper to get current filter values from the UI
function currentFilterParams() {
    const statusElem = document.getElementById('filter-status');
    const priorityElem = document.getElementById('filter-priority');
    return {
        completed: statusElem?.value === 'all' ? undefined : (statusElem?.value === 'completed' ? true : statusElem?.value === 'pending' ? false : undefined),
        priority: priorityElem?.value === 'all' ? undefined : priorityElem?.value
    };
}
