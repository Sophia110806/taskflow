"use client";
// components/AddTodoForm.js  — (US-2) Create a new todo
import { useState } from "react";

export default function AddTodoForm({ onAdd, disabled }) {
  const [title, setTitle]   = useState("");
  const [dueDate, setDueDate] = useState("");
  const [error, setError]   = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = title.trim();

    // Client-side validation
    if (!trimmed) {
      setError("Task title is required.");
      return;
    }
    if (trimmed.length > 100) {
      setError("Title must be 100 characters or fewer.");
      return;
    }

    onAdd({ title: trimmed, dueDate: dueDate || null });
    setTitle("");
    setDueDate("");
    setError("");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mb-5">
      <div className="flex gap-2">
        <div className="flex-1 min-w-0">
          <input
            type="text"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setError(""); }}
            placeholder="Add a new task…"
            maxLength={101}
            disabled={disabled}
            aria-label="Task title"
            className="w-full px-4 py-2.5 rounded-xl border border-cream-300 bg-white/70
                       text-sm text-ink placeholder:text-ink-faint
                       focus:outline-none focus:border-sage focus:ring-2 focus:ring-sage/20
                       disabled:opacity-50 shadow-inner"
          />
          {error && (
            <p role="alert" className="mt-1 text-xs text-rust">
              {error}
            </p>
          )}
        </div>

        {/* Optional due date */}
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          disabled={disabled}
          aria-label="Due date (optional)"
          title="Optional due date"
          className="px-3 py-2.5 rounded-xl border border-cream-300 bg-white/70
                     text-sm text-ink-muted
                     focus:outline-none focus:border-sage focus:ring-2 focus:ring-sage/20
                     disabled:opacity-50 shadow-inner"
        />

        <button
          type="submit"
          disabled={disabled}
          className="px-5 py-2.5 bg-sage text-white rounded-xl text-sm font-medium
                     hover:bg-sage-dark active:scale-95 disabled:opacity-50
                     shadow-sm whitespace-nowrap"
        >
          Add
        </button>
      </div>
    </form>
  );
}
