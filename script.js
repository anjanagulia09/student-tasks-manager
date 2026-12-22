// Student Task Manager
// Tasks are kept in an array and saved in the browser (localStorage),
// so they are still there after the page is refreshed.

const STORAGE_KEY = "student-task-manager";

let tasks = loadTasks();
let currentFilter = "all";

const form = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const dueInput = document.getElementById("due-input");
const errorBox = document.getElementById("error");
const taskList = document.getElementById("task-list");
const counter = document.getElementById("counter");
const emptyMessage = document.getElementById("empty-message");
const filterButtons = document.querySelectorAll(".filter");
const clearButton = document.getElementById("clear-completed");

/* ---------- Saving and loading ---------- */

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (error) {
    // Storage can be blocked by the browser. The app still works for this visit.
  }
}

/* ---------- Dates ---------- */

// Today's date as YYYY-MM-DD, the same format a date input gives us
function todayString() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

// "2027-01-02" becomes "2 Jan 2027"
function formatDate(dateString) {
  const parts = dateString.split("-").map(Number);
  const date = new Date(parts[0], parts[1] - 1, parts[2]);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

/* ---------- Changing the task list ---------- */

function addTask(text, due) {
  tasks.push({ id: Date.now(), text: text, due: due, done: false });
  saveTasks();
  render();
}

function toggleTask(id, isDone) {
  const task = tasks.find(function (item) {
    return item.id === id;
  });
  if (task) {
    task.done = isDone;
    saveTasks();
    render();
  }
}

function deleteTask(id) {
  tasks = tasks.filter(function (item) {
    return item.id !== id;
  });
  saveTasks();
  render();
}

function clearCompleted() {
  tasks = tasks.filter(function (item) {
    return !item.done;
  });
  saveTasks();
  render();
}

/* ---------- Showing the list on the page ---------- */

function showError(message) {
  errorBox.textContent = message;
}

function visibleTasks() {
  if (currentFilter === "pending") {
    return tasks.filter(function (item) {
      return !item.done;
    });
  }
  if (currentFilter === "done") {
    return tasks.filter(function (item) {
      return item.done;
    });
  }
  return tasks;
}

function buildTaskItem(task) {
  const isOverdue = Boolean(task.due) && !task.done && task.due < todayString();

  const item = document.createElement("li");
  item.className = "task" + (task.done ? " done" : "") + (isOverdue ? " overdue" : "");
  item.dataset.id = task.id;

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "toggle";
  checkbox.checked = task.done;
  checkbox.setAttribute("aria-label", "Mark as completed: " + task.text);

  const body = document.createElement("div");
  body.className = "task-body";

  // textContent (not innerHTML) keeps whatever the user typed as plain text
  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;
  body.appendChild(text);

  if (task.due) {
    const due = document.createElement("span");
    due.className = "task-due";
    due.textContent = (isOverdue ? "Overdue: " : "Due: ") + formatDate(task.due);
    body.appendChild(due);
  }

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", "Delete task: " + task.text);

  item.appendChild(checkbox);
  item.appendChild(body);
  item.appendChild(deleteButton);
  return item;
}

function render() {
  const visible = visibleTasks();
  const doneCount = tasks.filter(function (item) {
    return item.done;
  }).length;
  const pendingCount = tasks.length - doneCount;

  taskList.textContent = "";
  visible.forEach(function (task) {
    taskList.appendChild(buildTaskItem(task));
  });

  counter.textContent = pendingCount + " pending, " + doneCount + " completed";
  clearButton.disabled = doneCount === 0;

  if (visible.length > 0) {
    emptyMessage.textContent = "";
  } else if (currentFilter === "pending") {
    emptyMessage.textContent = "No pending tasks.";
  } else if (currentFilter === "done") {
    emptyMessage.textContent = "No completed tasks yet.";
  } else {
    emptyMessage.textContent = "No tasks yet. Add your first task above.";
  }
}

/* ---------- Events ---------- */

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (text === "") {
    showError("Write a task before adding it.");
    taskInput.focus();
    return;
  }

  showError("");
  addTask(text, dueInput.value);
  form.reset();
  taskInput.focus();
});

// One listener on the list handles every checkbox and delete button
taskList.addEventListener("change", function (event) {
  if (!event.target.classList.contains("toggle")) {
    return;
  }
  const id = Number(event.target.closest("li").dataset.id);
  toggleTask(id, event.target.checked);

  // The list is redrawn, so put keyboard focus back on the same checkbox
  const sameCheckbox = taskList.querySelector('li[data-id="' + id + '"] .toggle');
  if (sameCheckbox) {
    sameCheckbox.focus();
  }
});

taskList.addEventListener("click", function (event) {
  const button = event.target.closest(".delete");
  if (!button) {
    return;
  }
  deleteTask(Number(button.closest("li").dataset.id));
});

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(function (other) {
      const isActive = other === button;
      other.classList.toggle("active", isActive);
      other.setAttribute("aria-pressed", String(isActive));
    });
    render();
  });
});

clearButton.addEventListener("click", clearCompleted);

render();