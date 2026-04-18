"use client";
// components/TodoItem.js  — Renders a single todo row (US-3, US-4)
export default function TodoItem({ todo, onToggle, onDelete }) {
  const { id, title, completed, dueDate } = todo;

  // Determine if the task is overdue (due date in the past, not yet completed)
  const isOverdue =
    !completed && dueDate && new Date(dueDate) < new Date(new Date().toDateString());

  function formatDate(dateStr) {
    if (!dateStr) return null;
    // dateStr is "YYYY-MM-DD" — parse as local date to avoid timezone shift
    const [y, m, d] = dateStr.split("-").map(Number);
    return new Date(y, m - 1, d).toLocaleDateString("en-CA", {
      month: "short",
      day: "numeric",
    });
  }

  return (
    <li
      className={`group flex items-start gap-3 px-4 py-3 rounded-xl border
                  bg-white/70 shadow-card animate-slide-up
                  hover:shadow-card-hover
                  ${completed ? "border-cream-200 opacity-60" : "border-cream-200"}`}
    >
      {/* Completion checkbox (US-3) */}
      <input
        type="checkbox"
        checked={completed}
        onChange={() => onToggle(id, completed)}
        aria-label={`Mark "${title}" as ${completed ? "active" : "complete"}`}
        className="mt-0.5"
      />

      {/* Title + due date */}
      <div className="flex-1 min-w-0">
        <p
          className={`text-sm leading-snug break-words
                      ${completed ? "line-through text-ink-faint" : "text-ink"}`}
        >
          {title}
        </p>
        {dueDate && (
          <p
            className={`mt-0.5 text-xs font-mono
                        ${isOverdue
                          ? "text-rust font-medium"
                          : completed
                            ? "text-ink-faint"
                            : "text-ink-muted"
                        }`}
          >
            {isOverdue ? "⚠ " : ""}Due {formatDate(dueDate)}
          </p>
        )}
      </div>

      {/* Delete button (US-4) */}
      <button
        onClick={() => onDelete(id)}
        aria-label={`Delete task "${title}"`}
        className="opacity-0 group-hover:opacity-100 focus:opacity-100
                   text-ink-faint hover:text-rust p-1 -mr-1 rounded-lg
                   transition-opacity"
      >
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          className="w-4 h-4"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 
               111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 
               11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 
               5.707a1 1 0 010-1.414z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </li>
  );
}
