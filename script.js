import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {
  getDatabase,
  ref,
  push,
  onValue,
  remove
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

// Configuration สำหรับ nina-todo-app
const firebaseConfig = {
  apiKey: "AIzaSyCslvJy4X1RIurIyaDP9fyAbTqAVzv_rjY",
  authDomain: "nina-todo-app.firebaseapp.com",
  databaseURL: "https://nina-todo-app-default-rtdb.firebaseio.com",
  projectId: "nina-todo-app",
  storageBucket: "nina-todo-app.firebasestorage.app",
  messagingSenderId: "267845888064",
  appId: "1:267845888064:web:e42682c29dabbed697a5",
  measurementId: "G-CNL7JN3FB7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const tasksRef = ref(db, "tasks");

// เชื่อมต่อกับ HTML
const input = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const todoList = document.getElementById("todoList");
const statusBadge = document.getElementById("statusBadge");

// ========================================
// เพิ่ม Task
// ========================================
function addTask() {
  const text = input.value.trim();

  if (text !== "") {
    push(tasksRef, {
      title: text,
      status: "quotation",
      createdAt: Date.now()
    })
      .then(() => {
        input.value = "";
      })
      .catch((err) => {
        alert("ไม่สามารถเพิ่มข้อมูลได้: " + err.message);
      });
  }
}

// ปุ่มเพิ่ม
if (addBtn) {
  addBtn.addEventListener("click", addTask);
}

// กด Enter เพื่อเพิ่มงาน
if (input) {
  input.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      addTask();
    }
  });
}

// ========================================
// ดึงข้อมูลจาก Firebase แบบ Realtime
// ========================================
onValue(
  tasksRef,
  (snapshot) => {
    if (statusBadge) {
      statusBadge.innerHTML =
        `<i class="fa-solid fa-bolt"></i> Live Sync`;
    }

    if (!todoList) return;

    todoList.innerHTML = "";

    const data = snapshot.val();

    // ถ้ายังไม่มีงาน
    if (!data) {
      todoList.innerHTML =
        `<div class="empty-state">ยังไม่มีรายการงาน ร่วมกันเพิ่มได้เลย!</div>`;
      return;
    }

    // แสดงงานทั้งหมด
    Object.keys(data).forEach((key) => {
      const item = data[key];

      const li = document.createElement("li");
      li.className = "todo-item";

      li.innerHTML = `
        <div class="todo-content">
          <div class="checkbox">
            <i class="fa-solid fa-briefcase" style="font-size: 12px;"></i>
          </div>

          <span class="todo-text">
            ${escapeHtml(item.title || "ไม่มีชื่องาน")}
          </span>
        </div>

        <button class="delete-btn" title="ลบรายการ">
          <i class="fa-solid fa-trash"></i>
        </button>
      `;

      // ลบงาน
      li.querySelector(".delete-btn").addEventListener("click", (e) => {
        e.stopPropagation();

        remove(ref(db, `tasks/${key}`));
      });

      todoList.appendChild(li);
    });
  },
  (error) => {
    if (statusBadge) {
      statusBadge.innerHTML =
        `<i class="fa-solid fa-triangle-exclamation"></i> Error`;
    }

    if (todoList) {
      todoList.innerHTML =
        `<div class="empty-state" style="color: red;">
          เกิดข้อผิดพลาด: ${escapeHtml(error.message)}
        </div>`;
    }
  }
);

// ========================================
// ป้องกัน HTML แปลกปลอมจากข้อความของผู้ใช้
// ========================================
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}