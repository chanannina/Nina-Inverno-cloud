import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, push, onValue, remove, update } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

// Configuration สำหรับ nina-todo-app
const firebaseConfig = {
  apiKey: "AIzaSyCslvJy4X1RIurIyaDP9fyAbTqAVzv_rjY",
  authDomain: "nina-todo-app.firebaseapp.com",
  databaseURL: "https://nina-todo-app-default-rtdb.firebaseio.com", 
  projectId: "nina-todo-app",
  storageBucket: "nina-todo-app.firebasestorage.app",
  messagingSenderId: "267845888064",
  appId: "1:267845888064:web:e42682c29dabddbed697a5",
  measurementId: "G-CNL7JN3FB7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const tasksRef = ref(db, 'tasks');

const input = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const todoList = document.getElementById('todoList');
const statusBadge = document.getElementById('statusBadge');

// ฟังก์ชันเพิ่มรายการ
function addTask() {
  const text = input.value.trim();

  if (text !== "") {
    push(tasksRef, {
      title: text,
      status: "quotation",
      createdAt: Date.now()
    }).then(() => {
      input.value = "";
    }).catch((err) => {
      alert("ไม่สามารถเพิ่มข้อมูลได้: " + err.message);
    });
  }
}

// Event Listeners
if (addBtn) addBtn.addEventListener('click', addTask);
if (input) {
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
  });
}

// ดึงข้อมูลแบบ Realtime จาก Firebase
onValue(tasksRef, (snapshot) => {
  if (statusBadge) statusBadge.innerHTML = `<i class="fa-solid fa-bolt"></i> Live Sync`;
  if (!todoList) return;
  
  todoList.innerHTML = "";
  const data = snapshot.val();

  if (!data) {
    todoList.innerHTML = `<div class="empty-state">ยังไม่มีรายการงาน ร่วมกันเพิ่มได้เลย!</div>`;
    return;
  }

  Object.keys(data).forEach((key) => {
    const item = data[key];
    const li = document.createElement('li');
    li.className = `todo-item ${item.completed ? 'completed' : ''}`;
    
    li.innerHTML = `
      <div class="todo-content">
        <div class="checkbox">
          ${item.completed ? '<i class="fa-solid fa-check" style="font-size: 12px;"></i>' : ''}
        </div>
        <span class="todo-text">${escapeHtml(item.text)}</span>
      </div>
      <button class="delete-btn" title="ลบรายการ">
        <i class="fa-solid fa-trash"></i>
      </button>
    `;

    // เปลี่ยนสถานะ (เสร็จ/ยังไม่เสร็จ)
    li.querySelector('.todo-content').addEventListener('click', () => {
      update(ref(db, `tasks/${key}`), { completed: !item.completed });
    });

    // ลบรายการ
    li.querySelector('.delete-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      remove(ref(db, `tasks/${key}`));
    });
    
    todoList.appendChild(li);
  });
}, (error) => {
  if (statusBadge) statusBadge.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Error`;
  if (todoList) todoList.innerHTML = `<div class="empty-state" style="color: red;">เกิดข้อผิดพลาด: ${error.message}</div>`;
});

function escapeHtml(text) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}