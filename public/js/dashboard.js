const taskList = document.getElementById("taskList");
const taskFormButton = document.getElementById("showTaskForm");
const stats = {
  total: document.getElementById("totalTasks"),
  pending: document.getElementById("pendingTasks"),
  completed: document.getElementById("completedTasks")
};

let tasks = [];

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Accept: "application/json",
      ...options.headers
    }
  });

  const contentType = response.headers.get("content-type") || "";
  const result = contentType.includes("application/json")
    ? await response.json()
    : { message: await response.text() };

  if (!response.ok) {
    const details = Array.isArray(result.errors) ? ` ${result.errors.join(" ")}` : "";
    throw new Error(`${result.message || "Request failed."}${details}`);
  }
  return result;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Invalid date";
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium", timeStyle: "short"
  }).format(date);
}

// datetime-local is a wall-clock value in the user's browser timezone.
// Convert it to an unambiguous UTC ISO timestamp before sending to the server.
function localInputToISO(value) {
  if (!value) throw new Error("Please select both deadline and reminder time.");
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error("Please enter a valid date and time.");
  return date.toISOString();
}

// API dates are UTC instants. datetime-local expects a local wall-clock value.
function toLocalInput(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function updateStats() {
  if (stats.total) stats.total.textContent = tasks.length;
  if (stats.completed) stats.completed.textContent = tasks.filter(task => task.isCompleted).length;
  if (stats.pending) stats.pending.textContent = tasks.filter(task => !task.isCompleted).length;
}

function renderTasks() {
  updateStats();
  if (!tasks.length) {
    taskList.innerHTML = `<div class="empty-state"><div class="empty-icon">✓</div><h3>No tasks yet</h3><p>Create your first task to get started.</p></div>`;
    return;
  }

  taskList.innerHTML = tasks.map(task => `
    <article class="task-item ${task.isCompleted ? "completed" : ""}">
      <div class="task-main">
        <div class="task-title-row"><h3>${escapeHTML(task.title)}</h3><span class="task-status ${task.isCompleted ? "status-done" : "status-pending"}">${task.isCompleted ? "Completed" : "Pending"}</span></div>
        <p>${escapeHTML(task.description || "No description provided.")}</p>
        <div class="task-dates"><small><strong>Deadline</strong> ${formatDate(task.deadline)}</small><small><strong>Reminder</strong> ${formatDate(task.reminderTime)}</small></div>
      </div>
      <div class="task-actions">
        <button class="btn btn-small ${task.isCompleted ? "btn-secondary" : "btn-success"}" data-action="toggle" data-id="${escapeHTML(task._id)}">${task.isCompleted ? "Mark Pending" : "Complete"}</button>
        <button class="btn btn-small btn-secondary" data-action="edit" data-id="${escapeHTML(task._id)}">Edit</button>
        <button class="btn btn-small btn-danger" data-action="delete" data-id="${escapeHTML(task._id)}">Delete</button>
      </div>
    </article>`).join("");
}

async function loadTasks() {
  taskList.innerHTML = `<div class="loading-state">Loading your tasks…</div>`;
  try {
    const result = await apiRequest("/api/tasks");
    tasks = Array.isArray(result.tasks) ? result.tasks : [];
    renderTasks();
  } catch (error) {
    taskList.innerHTML = `<div class="empty-state error-state"><h3>Couldn't load tasks</h3><p>${escapeHTML(error.message)}</p><button class="btn btn-secondary" id="retryTasks">Try again</button></div>`;
    document.getElementById("retryTasks")?.addEventListener("click", loadTasks);
  }
}

function showTaskForm(existingTask = null) {
  const task = existingTask || {};
  taskList.innerHTML = `
    <form id="taskForm" class="task-form" novalidate>
      <div class="form-heading"><div><span class="eyebrow">TASK DETAILS</span><h3>${existingTask ? "Edit task" : "Create a task"}</h3></div></div>
      <label for="taskTitle">Task title</label>
      <input id="taskTitle" name="title" maxlength="100" required value="${escapeHTML(task.title || "")}" placeholder="e.g. Complete project report">
      <label for="taskDescription">Description <span class="optional">(optional)</span></label>
      <textarea id="taskDescription" name="description" maxlength="1000" placeholder="Add a few details…">${escapeHTML(task.description || "")}</textarea>
      <div class="form-date-grid">
        <div><label for="taskDeadline">Deadline</label><input id="taskDeadline" type="datetime-local" name="deadline" required value="${task.deadline ? toLocalInput(task.deadline) : ""}"></div>
        <div><label for="taskReminder">Reminder time</label><input id="taskReminder" type="datetime-local" name="reminderTime" required value="${task.reminderTime ? toLocalInput(task.reminderTime) : ""}"></div>
      </div>
      <p class="timezone-hint">Times are based on your device's local timezone.</p>
      <p id="formError" class="form-error" role="alert" aria-live="polite"></p>
      <div class="task-form-actions"><button class="btn btn-primary" type="submit">${existingTask ? "Save changes" : "Create task"}</button><button class="btn btn-secondary" type="button" id="cancelTaskForm">Cancel</button></div>
    </form>`;

  document.getElementById("cancelTaskForm").addEventListener("click", renderTasks);
  document.getElementById("taskForm").addEventListener("submit", async event => {
    event.preventDefault();
    const form = event.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    const errorElement = document.getElementById("formError");
    errorElement.textContent = "";
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const data = Object.fromEntries(formData.entries());
    try {
      data.deadline = localInputToISO(data.deadline);
      data.reminderTime = localInputToISO(data.reminderTime);
      data.timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      submitButton.disabled = true;
      submitButton.textContent = existingTask ? "Saving…" : "Creating…";
      const url = existingTask ? `/api/tasks/${encodeURIComponent(existingTask._id)}` : "/api/tasks";
      await apiRequest(url, { method: existingTask ? "PUT" : "POST", body: JSON.stringify(data) });
      await loadTasks();
    } catch (error) {
      errorElement.textContent = error.message;
      submitButton.disabled = false;
      submitButton.textContent = existingTask ? "Save changes" : "Create task";
    }
  });
}

taskFormButton?.addEventListener("click", () => showTaskForm());

taskList?.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  const task = tasks.find(item => item._id === id);
  if (action === "edit") return task && showTaskForm(task);
  if (action === "delete" && !window.confirm("Are you sure you want to delete this task?")) return;

  button.disabled = true;
  try {
    if (action === "delete") await apiRequest(`/api/tasks/${encodeURIComponent(id)}`, { method: "DELETE" });
    if (action === "toggle") await apiRequest(`/api/tasks/${encodeURIComponent(id)}/toggle`, { method: "PATCH" });
    await loadTasks();
  } catch (error) {
    button.disabled = false;
    window.alert(error.message);
  }
});

loadTasks();
