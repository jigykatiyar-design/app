const fab = document.getElementById("fab");
const sheet = document.getElementById("sheet");
// ---------- 1. Grab elements from the page ----------

const searchInput = document.getElementById("search");
const titleInput = document.getElementById("title");
const contentInput = document.getElementById("content");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");
const notesDiv = document.getElementById("notes");

// ---------- 2. Load saved notes (or start empty) ----------
let notes = JSON.parse(localStorage.getItem("notes")) || [];

// Holds the id of the note being edited (null = adding a new note)
let editingId = null;

// ---------- 3. Save notes to browser storage ----------
function saveNotes() {
  localStorage.setItem("notes", JSON.stringify(notes));
}

// ---------- 4. Show notes on screen ----------
function renderNotes() {
  notesDiv.innerHTML = "";

  // Filter by whatever is typed in the search box
  const query = searchInput.value.toLowerCase();
  const visible = notes.filter(function (note) {
    return (
      note.title.toLowerCase().includes(query) ||
      note.content.toLowerCase().includes(query)
    );
  });

  // Message when there is nothing to show
  if (visible.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = notes.length === 0 ? "No notes yet. Add one above!" : "No matching notes.";
    notesDiv.appendChild(empty);
    return;
  }

  visible.forEach(function (note) {
    const card = document.createElement("div");
    card.className = "note";

    const h3 = document.createElement("h3");
    h3.textContent = note.title || "(Untitled)";

    const p = document.createElement("p");
    p.textContent = note.content;

    const small = document.createElement("small");
    small.textContent = note.date;

    const btns = document.createElement("div");
    btns.className = "buttons";

    const editBtn = document.createElement("button");
    editBtn.textContent = "Edit";
    editBtn.onclick = function () {
      startEdit(note.id);
    };

    const delBtn = document.createElement("button");
    delBtn.textContent = "Delete";
    delBtn.className = "danger";
    delBtn.onclick = function () {
      deleteNote(note.id);
    };

    btns.append(editBtn, delBtn);
    card.append(h3, p, small, btns);
    notesDiv.appendChild(card);
  });
}

// ---------- 5. Add a new note or update an existing one ----------
function saveNote() {
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  // Do nothing if both boxes are empty
  if (title === "" && content === "") return;

  if (editingId === null) {
    // Adding a new note at the top of the list
    notes.unshift({
      id: Date.now(),
      title,
      content,
      date: new Date().toLocaleString()
    });
  } else {
    // Updating an existing note
    const note = notes.find(function (n) {
      return n.id === editingId;
    });
    note.title = title;
    note.content = content;
    note.date = "Edited: " + new Date().toLocaleString();
  }

  saveNotes();
  resetForm();
  renderNotes();
}

// ---------- 6. Start editing a note ----------
function startEdit(id) {
  const note = notes.find(function (n) {
    return n.id === id;
  });

  titleInput.value = note.title;
  contentInput.value = note.content;
  editingId = id;

  saveBtn.textContent = "Update Note";
  openSheet();
}

// ---------- 7. Delete a note ----------
function deleteNote(id) {
  if (!confirm("Delete this note?")) return;

  notes = notes.filter(function (n) {
    return n.id !== id;
  });

  // If the deleted note was being edited, reset the form
  if (editingId === id) resetForm();

  saveNotes();
  renderNotes();
}

// ---------- 8. Clear the form and go back to "add" mode ----------
function resetForm() {
  titleInput.value = "";
  contentInput.value = "";
  editingId = null;
  saveBtn.textContent = "Add Note";
  sheet.classList.add("hidden");
}
function openSheet() {
  sheet.classList.remove("hidden");
  titleInput.focus();
}
// ---------- 9. Connect buttons and events ----------
saveBtn.addEventListener("click", saveNote);
cancelBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderNotes);
fab.addEventListener("click", function () {
  resetForm();
  openSheet();
});

// Tapping the dark area outside the editor closes it
sheet.addEventListener("click", function (e) {
  if (e.target === sheet) resetForm();
});
// Ctrl+Enter inside the note box saves it
contentInput.addEventListener("keydown", function (e) {
  if (e.ctrlKey && e.key === "Enter") saveNote();
});

// ---------- 10. Show saved notes when the page loads ----------
renderNotes();