
// ---------- State ----------
let tasks = [];
let filter = "all";
let categoryFilter = "all";
let sortBy = "manual";
let searchText = "";
let draggedId = null;
let editingId = null;
let justAddedId = null;
let lastDeleted = null;
let toastTimer = null;

const $ = (id) => document.getElementById(id);

// ---------- Storage (safe) ----------
function save() {
    try { localStorage.setItem("taskflow_tasks", JSON.stringify(tasks)); } catch (e) { }
}
function load() {
    try { tasks = JSON.parse(localStorage.getItem("taskflow_theme_tasks") || localStorage.getItem("taskflow_tasks")) || []; }
    catch (e) { tasks = []; }
}

// ---------- Theme ----------
function setTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    $("themeToggle").textContent = theme === "dark" ? "☀️" : "🌙";
    try { localStorage.setItem("taskflow_theme", theme); } catch (e) { }
}
function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem("taskflow_theme"); } catch (e) { }
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(saved || (prefersDark ? "dark" : "light"));
}
$("themeToggle").addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    setTheme(isDark ? "light" : "dark");
});

// ---------- Dates ----------
const pad = (n) => String(n).padStart(2, "0");
function toYMD(d) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function formatDue(due) {
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    if (due === toYMD(today)) return { text: "Due today", cls: "today" };
    if (due === toYMD(tomorrow)) return { text: "Due tomorrow", cls: "" };
    const nice = new Date(due + "T00:00:00").toLocaleDateString("en-US", {
        weekday: "short", month: "short", day: "numeric"
    });
    if (due < toYMD(today)) return { text: "Overdue: " + nice, cls: "overdue" };
    return { text: "Due " + nice, cls: "" };
}

// ---------- Task actions ----------
function addTask(text, category, priority, due) {
    const task = { id: Date.now(), text, category, priority, due, completed: false };
    tasks.unshift(task);
    justAddedId = task.id;
    save();
    render();
}

function toggleTask(id, x, y) {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    task.completed = !task.completed;
    if (task.completed) confetti(x, y);
    save();
    render();
}

function updateText(id, newText) {
    const task = tasks.find((t) => t.id === id);
    const clean = newText.trim();
    if (task && clean) task.text = clean;
    editingId = null;
    save();
    render();
}

function deleteTask(id) {
    const index = tasks.findIndex((t) => t.id === id);
    if (index === -1) return;
    lastDeleted = { task: tasks[index], index };
    tasks.splice(index, 1);
    save();
    render();
    showToast("Task deleted", true);
}

function undoDelete() {
    if (!lastDeleted) return;
    tasks.splice(lastDeleted.index, 0, lastDeleted.task);
    lastDeleted = null;
    save();
    render();
    hideToast();
}

function clearCompleted() {
    const count = tasks.filter((t) => t.completed).length;
    if (!count) return;
    tasks = tasks.filter((t) => !t.completed);
    save();
    render();
    showToast(`Cleared ${count} completed task${count > 1 ? "s" : ""}`, false);
}

function reorder(fromId, toId) {
    if (fromId === toId) return;
    const from = tasks.findIndex((t) => t.id === fromId);
    const to = tasks.findIndex((t) => t.id === toId);
    if (from === -1 || to === -1) return;
    const [moved] = tasks.splice(from, 1);
    tasks.splice(to, 0, moved);
    save();
    render();
}

// ---------- Filter + sort ----------
function visibleTasks() {
    let list = tasks.filter((t) => {
        const okStatus =
            filter === "all" ||
            (filter === "active" && !t.completed) ||
            (filter === "completed" && t.completed);
        const okCat = categoryFilter === "all" || t.category === categoryFilter;
        const okSearch = t.text.toLowerCase().includes(searchText.toLowerCase());
        return okStatus && okCat && okSearch;
    });

    if (sortBy === "due") {
        list = [...list].sort((a, b) => {
            if (!a.due) return 1;
            if (!b.due) return -1;
            return a.due.localeCompare(b.due);
        });
    } else if (sortBy === "priority") {
        const order = { high: 0, medium: 1, low: 2 };
        list = [...list].sort((a, b) => order[a.priority] - order[b.priority]);
    }
    return list;
}

// ---------- Render ----------
function render() {
    const list = $("taskList");
    list.innerHTML = "";
    const visible = visibleTasks();

    visible.forEach((task) => {
        const li = document.createElement("li");
        li.className = "task";
        if (task.completed) li.classList.add("completed");
        if (task.id === justAddedId) li.classList.add("new");
        if (sortBy === "manual") li.classList.add("manual");
        li.dataset.id = task.id;
        li.dataset.category = task.category;
        li.draggable = sortBy === "manual" && editingId !== task.id;

        const check = document.createElement("input");
        check.type = "checkbox";
        check.className = "check";
        check.checked = task.completed;
        check.dataset.action = "toggle";

        const info = document.createElement("div");
        info.className = "task-info";

        if (editingId === task.id) {
            const input = document.createElement("input");
            input.type = "text";
            input.className = "edit-input";
            input.value = task.text;
            input.dataset.action = "edit-input";
            info.appendChild(input);
            setTimeout(() => input.focus(), 0);
        } else {
            const text = document.createElement("span");
            text.className = "task-text";
            text.textContent = task.text;
            text.dataset.action = "text";
            info.appendChild(text);
        }

        const meta = document.createElement("div");
        meta.className = "meta";

        const cat = document.createElement("span");
        cat.className = "tag";
        cat.textContent = task.category;
        meta.appendChild(cat);

        const prio = document.createElement("span");
        prio.className = "tag prio-" + task.priority;
        prio.textContent = task.priority;
        meta.appendChild(prio);

        if (task.due) {
            const d = formatDue(task.due);
            const due = document.createElement("span");
            due.className = "due " + (task.completed ? "" : d.cls);
            due.textContent = "📅 " + d.text;
            meta.appendChild(due);
        }
        info.appendChild(meta);

        const actions = document.createElement("div");
        actions.className = "actions";
        actions.innerHTML =
            '<button class="icon-btn" data-action="edit" title="Edit">✏️</button>' +
            '<button class="icon-btn" data-action="delete" title="Delete">🗑️</button>';

        li.append(check, info, actions);
        list.appendChild(li);
    });

    justAddedId = null;
    updateStats();
    updateEmpty(visible.length);
}

function updateStats() {
    const total = tasks.length;
    const done = tasks.filter((t) => t.completed).length;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    $("statTotal").textContent = total;
    $("statActive").textContent = total - done;
    $("statDone").textContent = done;
    $("barFill").style.width = percent + "%";
    $("percent").textContent =
        total > 0 && done === total ? "🎉 All done! Great job!" : percent + "% complete";
}

function updateEmpty(count) {
    const empty = $("emptyState");
    if (count > 0) { empty.classList.add("hidden"); return; }
    empty.classList.remove("hidden");
    $("emptyText").textContent =
        tasks.length === 0 ? "No tasks yet. Add your first one above!" : "No tasks match your filters.";
}

// ---------- Confetti ----------
function confetti(x, y) {
    const colors = ["#6366f1", "#ec4899", "#10b981", "#f59e0b", "#3b82f6"];
    for (let i = 0; i < 16; i++) {
        const p = document.createElement("span");
        p.className = "confetti";
        const angle = Math.random() * Math.PI * 2;
        const dist = 40 + Math.random() * 70;
        p.style.left = x + "px";
        p.style.top = y + "px";
        p.style.background = colors[Math.floor(Math.random() * colors.length)];
        p.style.setProperty("--dx", Math.cos(angle) * dist + "px");
        p.style.setProperty("--dy", Math.sin(angle) * dist + "px");
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 800);
    }
}

// ---------- Toast ----------
function showToast(message, withUndo) {
    $("toastMsg").textContent = message;
    $("undoBtn").style.display = withUndo ? "inline" : "none";
    $("toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 4000);
}
function hideToast() {
    $("toast").classList.remove("show");
}

// ---------- Events ----------
$("taskForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = $("taskInput").value.trim();
    if (!text) return;
    addTask(text, $("categorySelect").value, $("prioritySelect").value, $("dueDate").value);
    $("taskForm").reset();
    $("prioritySelect").value = "medium";
    $("taskInput").focus();
});

const list = $("taskList");

list.addEventListener("click", (e) => {
    const li = e.target.closest(".task");
    if (!li) return;
    const id = Number(li.dataset.id);
    const action = e.target.dataset.action;

    if (action === "toggle") {
        const r = e.target.getBoundingClientRect();
        toggleTask(id, r.left + r.width / 2, r.top + r.height / 2);
    } else if (action === "edit") {
        editingId = id;
        render();
    } else if (action === "delete") {
        li.classList.add("removing");
        setTimeout(() => deleteTask(id), 250);
    }
});

list.addEventListener("dblclick", (e) => {
    if (e.target.dataset.action === "text") {
        editingId = Number(e.target.closest(".task").dataset.id);
        render();
    }
});

list.addEventListener("keydown", (e) => {
    if (e.target.dataset.action !== "edit-input") return;
    const id = Number(e.target.closest(".task").dataset.id);
    if (e.key === "Enter") updateText(id, e.target.value);
    if (e.key === "Escape") { editingId = null; render(); }
});

list.addEventListener("focusout", (e) => {
    if (e.target.dataset.action === "edit-input" && editingId !== null) {
        updateText(Number(e.target.closest(".task").dataset.id), e.target.value);
    }
});

// Drag and drop
list.addEventListener("dragstart", (e) => {
    const li = e.target.closest(".task");
    if (!li) return;
    draggedId = Number(li.dataset.id);
    li.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
});
list.addEventListener("dragover", (e) => {
    e.preventDefault();
    document.querySelectorAll(".drag-over").forEach((el) => el.classList.remove("drag-over"));
    const li = e.target.closest(".task");
    if (li) li.classList.add("drag-over");
});
list.addEventListener("drop", (e) => {
    e.preventDefault();
    const li = e.target.closest(".task");
    if (li && draggedId !== null) reorder(draggedId, Number(li.dataset.id));
    draggedId = null;
});
list.addEventListener("dragend", () => {
    document.querySelectorAll(".dragging, .drag-over").forEach((el) =>
        el.classList.remove("dragging", "drag-over")
    );
});

// Toolbar
$("searchInput").addEventListener("input", (e) => { searchText = e.target.value; render(); });
$("categoryFilter").addEventListener("change", (e) => { categoryFilter = e.target.value; render(); });
$("sortSelect").addEventListener("change", (e) => {
    sortBy = e.target.value;
    $("hint").textContent =
        sortBy === "manual"
            ? "Tip: double-click a task to edit it. Drag to reorder."
            : "Switch to Manual sort to drag and reorder tasks.";
    render();
});

document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        filter = btn.dataset.filter;
        render();
    });
});

$("clearDone").addEventListener("click", clearCompleted);
$("undoBtn").addEventListener("click", undoDelete);

// ---------- Start ----------
function setGreeting() {
    const h = new Date().getHours();
    const word = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
    const date = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
    $("greeting").textContent = `${word}! Today is ${date}.`;
}

initTheme();
setGreeting();
load();
render();

// Dark and Light Theme Toggle

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        themeToggle.textContent = "☀️";
    } else {
        themeToggle.textContent = "🌙";
    }

});

//background change
const bgSelect = document.querySelector("#bg-select");

bgSelect.value = localStorage.getItem("background") || "";
document.body.dataset.bg = bgSelect.value;

bgSelect.addEventListener("change", () => {
    document.body.dataset.bg = bgSelect.value;
    localStorage.setItem("background", bgSelect.value);
});

//pomodoro timer
(() => {
    const get = id => document.querySelector("#focus-" + id);
    const sessions = JSON.parse(localStorage.getItem("focusSessions") || "{}");
    let task = "General";
    let onBreak = false;
    let left = 25 * 60;
    let end, timer = null;

    function show() {
        const min = String(Math.floor(left / 60)).padStart(2, "0");
        const sec = String(left % 60).padStart(2, "0");
        get("time").textContent = min + ":" + sec;
        get("task").textContent = (onBreak ? "Break after: " : "Focusing on: ") + task;
        get("count").textContent = "Sessions: " + (sessions[task] || 0);
        get("start").textContent = timer ? "Pause" : "Start";
    }

    function stop() {
        clearInterval(timer);
        timer = null;
    }

    function tick() {
        left = Math.max(0, Math.round((end - Date.now()) / 1000));
        if (left === 0) {
            stop();
            if (!onBreak) {
                sessions[task] = (sessions[task] || 0) + 1;
                localStorage.setItem("focusSessions", JSON.stringify(sessions));
            }
            onBreak = !onBreak;
            left = (onBreak ? 5 : 25) * 60;
        }
        show();
    }

    get("start").addEventListener("click", () => {
        if (timer) {
            tick();
            stop();
        } else {
            end = Date.now() + left * 1000;
            timer = setInterval(tick, 500);
        }
        show();
    });

    get("reset").addEventListener("click", () => {
        stop();
        onBreak = false;
        left = 25 * 60;
        show();
    });

    document.addEventListener("click", event => {
        const item = event.target.closest(".task-text");
        if (item && !timer) {
            task = item.textContent;
            onBreak = false;
            left = 25 * 60;
            show();
        }
    });

    show();
})();