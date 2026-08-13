console.log("NEW SCRIPT 123");

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";

import {
  getDatabase,
  ref,
  push,
  onValue,
  remove
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";


// ========================================
// Firebase Configuration
// ========================================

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


// ========================================
// Initialize Firebase
// ========================================

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

const tasksRef = ref(db, "tasks");


// ========================================
// เชื่อมต่อกับ HTML
// ========================================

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

      // ชื่องาน
      title: text,

      // สถานะเริ่มต้น
      // quotation = เสนอราคา
      status: "quotation",

      // เวลาที่สร้างงาน
      createdAt: Date.now()

    })
      .then(() => {

        // ล้างช่องกรอก
        input.value = "";

      })
      .catch((err) => {

        alert("ไม่สามารถเพิ่มข้อมูลได้: " + err.message);

      });

  }

}


// ========================================
// ปุ่มเพิ่มงาน
// ========================================

if (addBtn) {

  addBtn.addEventListener("click", addTask);

}


// ========================================
// กด Enter เพื่อเพิ่มงาน
// ========================================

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

    // แสดงสถานะการเชื่อมต่อ
    if (statusBadge) {

      statusBadge.innerHTML =
        `<i class="fa-solid fa-bolt"></i> Live Sync`;

    }


    if (!todoList) return;


    // ล้างรายการเดิมก่อนแสดงข้อมูลใหม่
    todoList.innerHTML = "";


    const data = snapshot.val();


    // ========================================
    // ยังไม่มีงาน
    // ========================================

    if (!data) {

      todoList.innerHTML =
        `<div class="empty-state">
          ยังไม่มีรายการงาน ร่วมกันเพิ่มได้เลย!
        </div>`;

      return;

    }


    // ========================================
    // แสดงงานทั้งหมด
    // ========================================

    Object.keys(data).forEach((key) => {

      const item = data[key];

      const li = document.createElement("li");

      li.className = "todo-item";


      li.innerHTML = `

        <div class="todo-content">

          <div class="checkbox">

            <i
              class="fa-solid fa-briefcase"
              style="font-size: 12px;"
            ></i>

          </div>

          <span class="todo-text">

            ${escapeHtml(item.title || "ไม่มีชื่องาน")}

          </span>

        </div>


        <button
          class="delete-btn"
          title="ลบรายการ"
        >

          <i class="fa-solid fa-trash"></i>

        </button>

      `;


      // ========================================
      // ปุ่มลบงาน
      // ========================================

      li
        .querySelector(".delete-btn")
        .addEventListener("click", (e) => {

          e.stopPropagation();

          remove(
            ref(db, `tasks/${key}`)
          );

        });


      todoList.appendChild(li);

    });

  },


  // ========================================
  // กรณี Firebase Error
  // ========================================

  (error) => {

    if (statusBadge) {

      statusBadge.innerHTML =
        `<i class="fa-solid fa-triangle-exclamation"></i> Error`;

    }


    if (todoList) {

      todoList.innerHTML = `
        <div
          class="empty-state"
          style="color: red;"
        >
          เกิดข้อผิดพลาด:
          ${escapeHtml(error.message)}
        </div>
      `;

    }

  }

);


// ========================================
// ป้องกัน HTML แปลกปลอม
// ========================================

function escapeHtml(text) {

  return String(text)

    .replace(/&/g, "&amp;")

    .replace(/</g, "&lt;")

    .replace(/>/g, "&gt;")

    .replace(/"/g, "&quot;")

    .replace(/'/g, "&#039;");

}