"use client";
// components/TodoList.js  — (US-2 to US-4) Full todo CRUD with Firestore
import { useState, useEffect } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import AddTodoForm from "./AddTodoForm";
import TodoItem from "./TodoItem";

const FILTERS = ["All", "Active", "Completed"];

export default function TodoList({ uid }) {
  const [todos, setTodos]     = useState([]);
  const [filter, setFilter]   = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  // ── Real-time listener via onSnapshot (US-2) ──────────────────────────────
  useEffect(() => {
    const todosRef = collection(db, "users", uid, "todos");
    const q = query(todosRef, orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setTodos(items);
        setLoading(false);
      },
      (err) => {
        console.error("Firestore listener error:", err);
        setError("Failed to load tasks. Please refresh.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [uid]);

  // ── Add (US-2) ─────────────────────────────────────────────────────────────
  async function handleAdd({ title, dueDate }) {
    // Optimistic update: append immediately before Firestore confirms
    const tempId = `temp_${Date.now()}`;
    const optimistic = {
      id: tempId,
      title,
      completed: false,
      createdAt: null,
      dueDate: dueDate ?? null,
    };
    setTodos((prev) => [optimistic, ...prev]);

    try {
      const todosRef = collection(db, "users", uid, "todos");
      await addDoc(todosRef, {
        title,
        completed: false,
        createdAt: serverTimestamp(),
        dueDate: dueDate ?? null,
      });
      // onSnapshot will replace the optimistic item with the real one
    } catch (err) {
      console.error("Add todo failed:", err);
      setTodos((prev) => prev.filter((t) => t.id !== tempId));
      setError("Failed to add task. Please try again.");
    }
  }

  // ── Toggle complete (US-3) ─────────────────────────────────────────────────
  async function handleToggle(id, currentCompleted) {
    // Optimistic update
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !currentCompleted } : t))
    );
    try {
      const ref = doc(db, "users", uid, "todos", id);
      await updateDoc(ref, { completed: !currentCompleted });
    } catch (err) {
      console.error("Toggle failed:", err);
      // Revert
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: currentCompleted } : t))
      );
      setError("Failed to update task.");
    }
  }

  // ── Delete (US-4) ─────────────────────────────────────────────────────────
  async function handleDelete(id) {
    const removed = todos.find((t) => t.id === id);
    setTodos((prev) => prev.filter((t) => t.id !== id));
    try {
      await deleteDoc(doc(db, "users", uid, "todos", id));
    } catch (err) {
      console.error("Delete failed:", err);
      setTodos((prev) => [removed, ...prev]);
      setError("Failed to delete task.");
    }
  }

  // ── Client-side filter (US-3) ──────────────────────────────────────────────
  const filtered = todos.filter((t) => {
    if (filter === "Active")    return !t.completed;
    if (filter === "Completed") return  t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <section
      className="bg-white/60 backdrop-blur-sm rounded-2xl border border-cream-200
                 shadow-card p-6"
      aria-label="Task management"
    >
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-display text-lg font-semibold text-ink">My Tasks</h3>
        {activeCount > 0 && (
          <span className="text-xs font-mono text-ink-muted bg-cream-100 px-2 py-0.5 rounded-full">
            {activeCount} remaining
          </span>
        )}
      </div>

      {/* Error banner */}
      {error && (
        <div
          role="alert"
          className="mb-4 px-4 py-2 rounded-lg bg-rust-bg border border-rust/20 text-rust text-sm
                     flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            onClick={() => setError(null)}
            aria-label="Dismiss error"
            className="text-rust/70 hover:text-rust"
          >
            ✕
          </button>
        </div>
      )}

      {/* Add form */}
      <AddTodoForm onAdd={handleAdd} disabled={loading} />

      {/* Filter tabs (US-3) */}
      <div
        role="tablist"
        aria-label="Filter tasks"
        className="flex gap-1 mb-4 bg-cream-100 p-1 rounded-xl"
      >
        {FILTERS.map((f) => (
          <button
            key={f}
            role="tab"
            aria-selected={filter === f}
            onClick={() => setFilter(f)}
            className={`flex-1 py-1.5 text-xs font-medium rounded-lg transition-all
                        ${filter === f
                          ? "bg-white text-ink shadow-sm"
                          : "text-ink-muted hover:text-ink"}`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Task list */}
      {loading ? (
        <div className="py-12 flex justify-center" aria-label="Loading tasks">
          <div className="w-5 h-5 border-2 border-sage border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-ink-faint italic">
          {filter === "All"
            ? "No tasks yet. Add one above!"
            : filter === "Active"
              ? "Nothing active — great work!"
              : "No completed tasks yet."}
        </p>
      ) : (
        <ul className="flex flex-col gap-2" aria-label="Task list">
          {filtered.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
