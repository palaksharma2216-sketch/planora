
const API = "/api/tasks";

const taskForm = document.getElementById("taskForm");
const taskList = document.getElementById("taskList");
const message = document.getElementById("message");

async function loadTasks() {
  try {
    const response = await fetch(API);
    if (!response.ok) throw new Error("Could not load tasks");

    const tasks = await response.json();
    taskList.innerHTML = "";

    if (tasks.length === 0) {
      taskList.textContent = "No tasks yet. Add your first task!";
      return;
    }

    tasks.forEach(task => {
      const card = document.createElement("div");
      card.className = "task-card" +
        (task.completed ? " completed" : "");

      const info = document.createElement("div");
      const heading = document.createElement("h3");
      const description = document.createElement("p");

      heading.textContent = task.title;
      description.textContent = task.description || "No description";

      info.append(heading, description);

      const actions = document.createElement("div");
      actions.className = "actions";

      const updateButton = document.createElement("button");
      updateButton.textContent = task.completed ? "Undo" : "Complete";
      updateButton.addEventListener("click", () =>
        updateTask(task._id, !task.completed)
      );

      const deleteButton = document.createElement("button");
      deleteButton.textContent = "Delete";
      deleteButton.className = "delete";
      deleteButton.addEventListener("click", () =>
        deleteTask(task._id)
      );

      actions.append(updateButton, deleteButton);
      card.append(info, actions);
      taskList.appendChild(card);
    });
  } catch (error) {
    taskList.textContent = error.message +
      ". Check that the server and database are running.";
  }
}

taskForm.addEventListener("submit", async event => {
  event.preventDefault();

  const title = document.getElementById("title").value.trim();
  const description =
    document.getElementById("description").value.trim();

  try {
    const response = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description })
    });

    if (!response.ok) throw new Error("Could not add task");

    taskForm.reset();
    message.textContent = "Task added successfully!";
    loadTasks();
  } catch (error) {
    message.textContent = error.message;
  }
});

async function updateTask(id, completed) {
  try {
    const response = await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed })
    });

    if (!response.ok) throw new Error("Update failed");
    loadTasks();
  } catch (error) {
    message.textContent = error.message;
  }
}

async function deleteTask(id) {
  if (!confirm("Are you sure you want to delete this task?")) return;

  try {
    const response = await fetch(`${API}/${id}`, {
      method: "DELETE"
    });

    if (!response.ok) throw new Error("Delete failed");
    loadTasks();
  } catch (error) {
    message.textContent = error.message;
  }
}

loadTasks();
