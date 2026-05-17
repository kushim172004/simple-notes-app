// script.js

// Base URL for our API endpoints
const API_URL = '/api/notes';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('note-form');
  const input = document.getElementById('note-input');
  const notesList = document.getElementById('notes-list');

  // Fetch and display existing notes on page load
  fetchNotes();

  // Handle form submission to add a new note
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    // Send POST request to create note
    try {
      const resp = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });
      if (!resp.ok) throw new Error('Failed to add note');
      input.value = '';
      fetchNotes(); // refresh list
    } catch (err) {
      console.error(err);
    }
  });

  // Fetch notes from backend and display them
  async function fetchNotes() {
    try {
      const resp = await fetch(API_URL);
      const notes = await resp.json();
      renderNotes(notes);
    } catch (err) {
      console.error('Error fetching notes:', err);
    }
  }

  // Render an array of notes into the UL
  function renderNotes(notes) {
    // Clear current list
    notesList.innerHTML = '';
    if (notes.length === 0) {
      notesList.innerHTML = '<li>No notes yet.</li>';
      return;
    }

    notes.forEach((note) => {
      const li = document.createElement('li');
      li.className = 'note-item';

      const span = document.createElement('span');
      span.className = 'note-text';
      span.textContent = note.text;

      const btn = document.createElement('button');
      btn.className = 'delete-btn';
      btn.textContent = 'Delete';
      btn.addEventListener('click', () => deleteNote(note.id));

      li.appendChild(span);
      li.appendChild(btn);
      notesList.appendChild(li);
    });
  }

  // Send DELETE request to remove a note
  async function deleteNote(id) {
    try {
      const resp = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });
      if (!resp.ok) throw new Error('Failed to delete note');
      fetchNotes(); // refresh list
    } catch (err) {
      console.error(err);
    }
  }
});
