
// ======================================
// TASKFLOW - PROFESSIONAL TODO APP
// ======================================

// SELECT HTML ELEMENTS

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const modalOverlay = document.getElementById("modalOverlay");
const taskForm = document.getElementById("taskForm");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");

const searchInput = document.getElementById("searchInput");
const modalTitle = document.getElementById("modalTitle");
const submitBtn = document.getElementById("submitBtn");

// APP DATA

let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("taskflow_tasks")) || [];
    if (!Array.isArray(tasks)) tasks = [];
} catch {
    tasks = [];
}

let currentFilter = "all";
let editingId = null;


// ======================================
// DATE
// ======================================

const today = new Date();

document.getElementById("currentDate").textContent =
    today.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });

function getTodayString() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// ======================================
// SAVE DATA
// ======================================

function saveTasks() {
    localStorage.setItem("taskflow_tasks", JSON.stringify(tasks));
}


// ======================================
// OPEN / CLOSE MODAL
// ======================================

function openModal() {
    taskForm.reset();
    editingId = null;

    modalTitle.textContent = "Create New Task";
    submitBtn.innerHTML = 'Create Task <span>→</span>';

    modalOverlay.classList.add("show");
    taskTitle.focus();
}

function closeModal() {
    modalOverlay.classList.remove("show");
    taskForm.reset();
    editingId = null;
}

document.getElementById("openModal").addEventListener("click", openModal);
document.getElementById("emptyAddBtn").addEventListener("click", openModal);
document.getElementById("closeModal").addEventListener("click", closeModal);

modalOverlay.addEventListener("click", function(event) {
    if (event.target === modalOverlay) {
        closeModal();
    }
});


// ======================================
// ADD / UPDATE TASK
// ======================================

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const priority = taskPriority.value;
    const date = taskDate.value;

    if (!title) {
        taskTitle.focus();
        return;
    }

    if (editingId !== null) {

        const task = tasks.find(item => item.id === editingId);

        if (task) {
            task.title = title;
            task.description = description;
            task.priority = priority;
            task.date = date;
        }

    } else {

        const newTask = {
            id: Date.now(),
            title: title,
            description: description,
            priority: priority,
            date: date,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.unshift(newTask);
    }

    saveTasks();
    renderTasks();
    closeModal();
});


// ======================================
// EDIT TASK
// ======================================

function editTask(id) {

    const task = tasks.find(item => item.id === id);

    if (!task) return;

    editingId = id;

    taskTitle.value = task.title;
    taskDescription.value = task.description;
    taskPriority.value = task.priority;
    taskDate.value = task.date || "";

    modalTitle.textContent = "Edit Your Task";
    submitBtn.innerHTML = 'Update Task <span>→</span>';

    modalOverlay.classList.add("show");
    taskTitle.focus();
}


// ======================================
// DELETE TASK
// ======================================

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    tasks = tasks.filter(item => item.id !== id);

    saveTasks();
    renderTasks();
}


// ======================================
// COMPLETE / UNCOMPLETE TASK
// ======================================

function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}


// ======================================
// FILTER TASKS
// ======================================

function getFilteredTasks() {

    const searchValue = searchInput.value.toLowerCase().trim();

    return tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(searchValue) ||
            task.description.toLowerCase().includes(searchValue);

        let matchesFilter = true;

        if (currentFilter === "today") {
            matchesFilter = task.date === getTodayString();
        }

        if (currentFilter === "pending") {
            matchesFilter = !task.completed;
        }

        if (currentFilter === "completed") {
            matchesFilter = task.completed;
        }

        return matchesSearch && matchesFilter;
    });
}


// ======================================
// FILTER BUTTONS
// ======================================

function setFilter(filter) {

    currentFilter = filter;

    const titles = {
        all: "All Tasks",
        today: "Today's Tasks",
        pending: "Pending Tasks",
        completed: "Completed Tasks"
    };

    document.getElementById("pageTitle").textContent =
        titles[filter];

    document.querySelectorAll("[data-filter]").forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.filter === filter
        );

    });

    renderTasks();
}

document.querySelectorAll("[data-filter]").forEach(button => {

    button.addEventListener("click", function() {
        setFilter(this.dataset.filter);
    });

});


// ======================================
// SEARCH
// ======================================

searchInput.addEventListener("input", renderTasks);


// ======================================
// DASHBOARD STATISTICS
// ======================================

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const productivity = total > 0
        ? Math.round((completed / total) * 100)
        : 0;

    const todayTasks = tasks.filter(
        task => task.date === getTodayString()
    ).length;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("productivity").textContent =
        productivity + "%";

    document.getElementById("allCount").textContent = total;
    document.getElementById("todayCount").textContent = todayTasks;

    document.getElementById("progressLabel").textContent =
        productivity + "%";

    document.getElementById("progressFill").style.width =
        productivity + "%";
}


// ======================================
// FORMAT DATE
// ======================================

function formatDate(dateString) {

    if (!dateString) return "No due date";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}


// ======================================
// RENDER TASKS
// ======================================

function renderTasks() {

    const filteredTasks = getFilteredTasks();

    taskList.innerHTML = "";

    if (filteredTasks.length === 0) {

        emptyState.style.display = "block";

    } else {

        emptyState.style.display = "none";
    }

    filteredTasks.forEach(task => {

        const taskElement = document.createElement("div");

        taskElement.className = "task-item";

        if (task.completed) {
            taskElement.classList.add("is-completed");
        }

        // SAFE TEXT INSERTION

        const check = document.createElement("input");
        check.type = "checkbox";
        check.className = "task-check";
        check.checked = task.completed;
        check.setAttribute("aria-label", "Mark task as completed");

        check.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const info = document.createElement("div");
        info.className = "task-info";

        const heading = document.createElement("h3");
        heading.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description || "No description added";

        info.append(heading, description);

        const meta = document.createElement("div");
        meta.className = "task-meta";

        const priority = document.createElement("span");
        priority.className = `priority ${task.priority}`;
        priority.textContent = task.priority;

        const dueDate = document.createElement("span");
        dueDate.className = "task-date";
        dueDate.textContent = "◷ " + formatDate(task.date);

        meta.append(priority, dueDate);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.className = "action-btn";
        editButton.textContent = "✎";
        editButton.title = "Edit task";

        editButton.addEventListener("click", () => {
            editTask(task.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "action-btn delete";
        deleteButton.textContent = "⌫";
        deleteButton.title = "Delete task";

        deleteButton.addEventListener("click", () => {
            deleteTask(task.id);
        });

        actions.append(editButton, deleteButton);

        taskElement.append(check, info, meta, actions);

        taskList.appendChild(taskElement);
    });

    updateDashboard();
}


// ======================================
// INITIAL APP LOAD
// ======================================

renderTasks();


// DARK MODE TOGGLE

const themeToggle = document.getElementById("themeToggle");

// Remember selected theme
if (localStorage.getItem("taskflow_theme") === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️ Light Mode";
}

themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem(
        "taskflow_theme",
        isDark ? "dark" : "light"
    );

    themeToggle.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";

});