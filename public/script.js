// =======================
// FIREBASE CONFIG
// =======================
const firebaseConfig = {
    apiKey: "AIzaSyB07ZffDySSZGoGyLcAdTKzEfcgVhutpnE",
    authDomain: "to-d-appiee.firebaseapp.com",
    databaseURL: "https://to-d-appiee-default-rtdb.firebaseio.com",
    projectId: "to-d-appiee",
    storageBucket: "to-d-appiee.firebasestorage.app",
    messagingSenderId: "98367916120",
    appId: "1:98367916120:web:a6380e50ac26931e71622d",
    measurementId: "G-5DMGHNMZES"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

let tasks = [];
let goal = 0;

// =======================
// ADD TASK
// =======================
document.getElementById("addBtn").addEventListener("click", addTask);

function addTask() {
    const text = document.getElementById("taskInput").value.trim();
    const date = document.getElementById("dueDate").value;
    const priority = document.getElementById("priority").value;

    if (!text) return;

    db.ref("tasks").push({
        text: text,
        date: date,
        priority: priority,
        completed: false
    });

    document.getElementById("taskInput").value = "";
}

// =======================
// SYNC TASKS FROM FIREBASE
// =======================
db.ref("tasks").on("value", (snapshot) => {
    tasks = [];
    snapshot.forEach((child) => {
        tasks.push({
            id: child.key,
            ...child.val()
        });
    });
    renderTasks();
});

// =======================
// RENDER TASKS
// =======================
function renderTasks() {
    const list = document.getElementById("taskList");
    list.innerHTML = "";

    const filter = document.getElementById("filter").value;
    const search = document.getElementById("search").value.toLowerCase();

    tasks.forEach((task) => {
        if (filter === "completed" && !task.completed) return;
        if (filter === "pending" && task.completed) return;
        if (!task.text.toLowerCase().includes(search)) return;

        const li = document.createElement("li");
        if (task.completed) li.classList.add("completed");
        li.classList.add(task.priority);

        li.innerHTML = `
      <div>
        <strong>${task.text}</strong><br>
        <small>${task.date || ""}</small>
      </div>
      <div>
        <button onclick="toggleTask('${task.id}', ${task.completed})">✔</button>
        <button onclick="deleteTask('${task.id}')">🗑</button>
      </div>
    `;

        list.appendChild(li);
    });

    updateProgress();
}

// =======================
// TOGGLE TASK
// =======================
function toggleTask(id, status) {
    db.ref("tasks/" + id).update({
        completed: !status
    });
}

// =======================
// DELETE TASK
// =======================
function deleteTask(id) {
    db.ref("tasks/" + id).remove();
}

// =======================
// GOAL SYSTEM
// =======================
document.getElementById("setGoalBtn").addEventListener("click", () => {
    const value = document.getElementById("goalInput").value;
    if (!value) return;
    db.ref("goal").set(value);
});

db.ref("goal").on("value", (snapshot) => {
    goal = snapshot.val() || 0;
    updateProgress();
});

function updateProgress() {
    const completed = tasks.filter(t => t.completed).length;
    const percent = goal > 0 ? Math.min((completed / goal) * 100, 100) : 0;

    document.getElementById("progressFill").style.width = percent + "%";
    document.getElementById("progressText").innerText =
        completed + " / " + goal + " completed";
}

// =======================
// SEARCH & FILTER
// =======================
document.getElementById("filter").addEventListener("change", renderTasks);
document.getElementById("search").addEventListener("input", renderTasks);

// =======================
// THEME TOGGLE
// =======================
const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("light-mode");
});

// =======================
// LOAD NEWS (Proxy used)
// =======================
async function loadNews() {
    const NEWS_KEY = "c32aeb824a0d4167b2dd78cfb379e8a8";

    try {
        const res = await fetch(
            `https://corsproxy.io/?https://newsapi.org/v2/top-headlines?country=us&apiKey=c32aeb824a0d4167b2dd78cfb379e8a8`
        );
        const data = await res.json();

        const newsList = document.getElementById("newsList");
        newsList.innerHTML = "";

        if (!data.articles) {
            newsList.innerHTML = "<li>News not available</li>";
            return;
        }

        data.articles.slice(0, 5).forEach(article => {
            const li = document.createElement("li");
            li.innerHTML = `<a href="${article.url}" target="_blank">${article.title}</a>`;
            newsList.appendChild(li);
        });

    } catch (error) {
        document.getElementById("newsList").innerHTML =
            "<li>Error loading news</li>";
    }
}
loadNews();

// =======================
// WEATHER
// =======================
async function loadWeather() {
    const WEATHER_KEY = "e37d4d1fbb054ecfb5903435261302";

    try {
        const res = await fetch(
            `https://api.weatherapi.com/v1/current.json?key=e37d4d1fbb054ecfb5903435261302&q=Karachi`
        );
        const data = await res.json();

        document.getElementById("weather").innerText =
            `${data.current.temp_c}°C - ${data.current.condition.text}`;

    } catch {
        document.getElementById("weather").innerText = "Weather error";
    }
}
loadWeather();

// =======================
// STOCK
// =======================
async function loadStock() {
    const STOCK_KEY = "d6774f9r01qmckkccg7gd6774f9r01qmckkccg80";

    try {
        const res = await fetch(
            `https://finnhub.io/api/v1/quote?symbol=AAPL&token=d6774f9r01qmckkccg7gd6774f9r01qmckkccg80`
        );
        const data = await res.json();

        document.getElementById("stock").innerText =
            `AAPL: $${data.c}`;

    } catch {
        document.getElementById("stock").innerText = "Stock error";
    }
}
loadStock();
