const taskList = document.getElementById("taskList");
const taskFormButton = document.getElementById("showTaskForm");

let tasks = [];

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Request failed.");
  }

  return result;
}

function updateStats() {
  document.getElementById("totalTasks").textContent = tasks.length;
  document.getElementById("completedTasks").textContent =
    tasks.filter(task => task.isCompleted).length;
  document.getElementById("pendingTasks").textContent =
    tasks.filter(task => !task.isCompleted).length;
}

function formatDate(date) {
  return new Date(date).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short"
  });
}

function renderTasks() {
  updateStats();

  if (!tasks.length) {
    taskList.innerHTML = `
      <div class="empty-state">
        <h3>No tasks yet</h3>
        <p>Create your first task to get started.</p>
      </div>`;
    return;
  }

  taskList.innerHTML = tasks.map(task => `
    <article class="task-item ${task.isCompleted ? "completed" : ""}">
      <div class="task-main">
        <h3>${escapeHTML(task.title)}</h3>
        <p>${escapeHTML(task.description || "No description")}</p>
        <small>Deadline: ${formatDate(task.deadline)}</small>
        <small>Reminder: ${formatDate(task.reminderTime)}</small>
      </div>
      <div class="task-actions">
        <button data-action="toggle" data-id="${task._id}">
          ${task.isCompleted ? "Mark Pending" : "Complete"}
        </button>
        <button data-action="edit" data-id="${task._id}">Edit</button>
        <button data-action="delete" data-id="${task._id}">Delete</button>
      </div>
    </article>
  `).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

async function loadTasks() {
  try {
    const result = await apiRequest("/api/tasks");
    tasks = result.tasks;
    renderTasks();
  } catch (error) {
    taskList.innerHTML = `<p class="alert alert-error">${escapeHTML(error.message)}</p>`;
  }
}

function showTaskForm(existingTask = null) {
  const task = existingTask || {};

  taskList.innerHTML = `
    <form id="taskForm" class="task-form">
      <h3>${existingTask ? "Edit Task" : "Create New Task"}</h3>

      <label>Task title</label>
      <input name="title" maxlength="100" required
        value="${escapeHTML(task.title || "")}" placeholder="Enter task title">

      <label>Description</label>
      <textarea name="description"
        placeholder="Describe your task">${escapeHTML(task.description || "")}</textarea>

      <label>Deadline</label>
      <input type="datetime-local" name="deadline" required
        value="${task.deadline ? toLocalInput(task.deadline) : ""}">

      <label>Reminder time</label>
      <input type="datetime-local" name="reminderTime" required
        value="${task.reminderTime ? toLocalInput(task.reminderTime) : ""}">

      <div class="task-form-actions">
        <button class="btn btn-primary" type="submit">
          ${existingTask ? "Save Changes" : "Create Task"}
        </button>
        <button class="btn btn-secondary" type="button" id="cancelTaskForm">
          Cancel
        </button>
      </div>
      <p id="formError" class="form-error"></p>
    </form>
  `;

  document.getElementById("cancelTaskForm").addEventListener("click", renderTasks);

  document.getElementById("taskForm").addEventListener("submit", async event => {
    event.preventDefault();

    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());

    try {
      const url = existingTask
        ? `/api/tasks/${existingTask._id}`
        : "/api/tasks";

      await apiRequest(url, {
        method: existingTask ? "PUT" : "POST",
        body: JSON.stringify(data)
      });

      await loadTasks();
    } catch (error) {
      document.getElementById("formError").textContent = error.message;
    }
  });
}

function toLocalInput(value) {
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

taskFormButton?.addEventListener("click", () => showTaskForm());

taskList?.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;
  const task = tasks.find(item => item._id === id);

  try {
    if (action === "edit") {
      showTaskForm(task);
      return;
    }

    if (action === "delete") {
      if (!confirm("Are you sure you want to delete this task?")) return;
      await apiRequest(`/api/tasks/${id}`, { method: "DELETE" });
    }

    if (action === "toggle") {
      await apiRequest(`/api/tasks/${id}/toggle`, { method: "PATCH" });
    }

    await loadTasks();
  } catch (error) {
    alert(error.message);
  }
});

loadTasks();
