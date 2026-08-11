// โหลดบันทึกจาก LocalStorage เมื่อเปิดหน้าเว็บ
document.addEventListener('DOMContentLoaded', loadNotes);

function addNote() {
  const input = document.getElementById('noteInput');
  const noteText = input.value.trim();

  if (noteText === '') {
    alert('กรุณากรอกข้อความก่อนบันทึกครับ');
    return;
  }

  // ดึงบันทึกเดิมออกมา
  const notes = getNotesFromStorage();
  notes.push(noteText);

  // บันทึกกลับลง LocalStorage
  localStorage.setItem('notes', JSON.stringify(notes));

  // แสดงผลบนหน้าเว็บ
  renderNotes();
  input.value = '';
}

function deleteNote(index) {
  const notes = getNotesFromStorage();
  notes.splice(index, 1);
  localStorage.setItem('notes', JSON.stringify(notes));
  renderNotes();
}

function getNotesFromStorage() {
  return JSON.parse(localStorage.getItem('notes')) || [];
}

function loadNotes() {
  renderNotes();
}

function renderNotes() {
  const noteList = document.getElementById('noteList');
  noteList.innerHTML = '';

  const notes = getNotesFromStorage();
  notes.forEach((note, index) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <span>${note}</span>
      <button class="delete-btn" onclick="deleteNote(${index})">ลบ</button>
    `;
    noteList.appendChild(li);
  });
}
