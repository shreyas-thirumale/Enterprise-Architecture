import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function NotesPage() {
  const [notes, setNotes] = useState([]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Fetch notes from backend on mount
  useEffect(() => {
    const fetchNotes = async () => {
      setError("");
      try {
        const res = await fetch("/notes/");
        if (!res.ok) throw new Error("Failed to fetch notes");
        const data = await res.json();
        setNotes(data);
      } catch (err) {
        setError(err.message || "Error fetching notes");
      }
    };
    fetchNotes();
  }, []);

  // Add a new note
  const addNote = async (e) => {
    e.preventDefault();
    setError("");
    if (!input.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/notes/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: input.trim() }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to add note");
      }
      const newNote = await res.json();
      setNotes([...notes, newNote]);
      setInput("");
    } catch (err) {
      setError(err.message || "Error adding note");
    } finally {
      setLoading(false);
    }
  };

  // Delete a note
  const deleteNote = async (id) => {
    setError("");
    try {
      const res = await fetch(`/notes/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to delete note");
      }
      setNotes(notes.filter((note) => note.id !== id));
    } catch (err) {
      setError(err.message || "Error deleting note");
    }
  };

  const handleGoToHome = () => {
    navigate("/home");
  };

  return (
    <div style={{ maxWidth: 500, margin: "40px auto", padding: 24 }}>
      <h2>Notes</h2>
      <button
        onClick={handleGoToHome}
        style={{ marginBottom: 16, padding: "8px 16px", fontSize: 16 }}
      >
        Go to Home
      </button>
      <form onSubmit={addNote} style={{ display: "flex", marginBottom: 16 }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a note"
          style={{ flex: 1, padding: 8 }}
        />
        <button
          type="submit"
          style={{ marginLeft: 8, padding: "8px 16px" }}
          disabled={loading}
        >
          Add
        </button>
      </form>
      {error && <div style={{ color: "red", marginBottom: 12 }}>{error}</div>}
      <ul style={{ listStyle: "none", padding: 0 }}>
        {notes.map((note) => (
          <li
            key={note.id}
            style={{ display: "flex", alignItems: "center", marginBottom: 8 }}
          >
            <span style={{ flex: 1 }}>{note.text}</span>
            <button
              onClick={() => deleteNote(note.id)}
              style={{ marginLeft: 8 }}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default NotesPage;
