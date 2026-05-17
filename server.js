// server.js
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
// Serve static files from /public
app.use(express.static(path.join(__dirname, 'public')));

// Path to JSON file that will store notes
const DATA_FILE = path.join(__dirname, 'notes.json');

// Utility: read current notes from JSON file
function readNotes() {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    // If file doesn’t exist or is invalid, return empty array
    return [];
  }
}

// Utility: write notes array back to JSON file
function writeNotes(notes) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(notes, null, 2));
}

// ----- Routes -----

// GET /api/notes → return all notes
app.get('/api/notes', (req, res) => {
  const notes = readNotes();
  res.json(notes);
});

// POST /api/notes → create a new note
// body: { text: "Note content" }
app.post('/api/notes', (req, res) => {
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ error: 'Text is required.' });
  }
  const notes = readNotes();
  // Create a new note object with a simple incremental id
  const newNote = {
    id: Date.now(), // using timestamp as an id
    text: text.trim(),
  };
  notes.push(newNote);
  writeNotes(notes);
  res.status(201).json(newNote);
});

// DELETE /api/notes/:id → delete a note by id
app.delete('/api/notes/:id', (req, res) => {
  const idToDelete = parseInt(req.params.id, 10);
  let notes = readNotes();
  const initialLength = notes.length;
  notes = notes.filter((note) => note.id !== idToDelete);
  if (notes.length === initialLength) {
    return res.status(404).json({ error: 'Note not found.' });
  }
  writeNotes(notes);
  res.json({ success: true });
});

// Fallback: any other route → serve index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
