import { useDraggable } from "@dnd-kit/core";
import { useState } from "react";

const PRIO = {
  High:   { dot: "#E84040", bg: "rgba(232,64,64,0.09)",   text: "#C0392B", label: "דחוף"   },
  Medium: { dot: "#F5922B", bg: "rgba(245,146,43,0.10)",  text: "#A0601A", label: "בינוני" },
  Low:    { dot: "#22C17A", bg: "rgba(34,193,122,0.10)",  text: "#1A8050", label: "בשגרה"  },
};

export default function DraggableTask({ task, onEdit, onStatusChange, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id });
  const p    = PRIO[task.priority] || PRIO.Medium;
  const done = task.status === "Done";

  const cardStyle = {
    listStyle:      "none",
    transform:      transform ? `translate3d(${transform.x}px,${transform.y}px,0)` : undefined,
    opacity:        isDragging ? 0.45 : 1,
    zIndex:         isDragging ? 999 : "auto",
    position:       "relative",
    cursor:         isDragging ? "grabbing" : "grab",
    background:     done ? "var(--c-surface2)" : "var(--c-surface)",
    border:         `1px solid ${done ? "var(--c-border)" : "var(--c-border)"}`,
    borderRadius:   "var(--r-lg)",
    padding:        "12px 14px",
    display:        "flex",
    alignItems:     "center",
    gap:            11,
    direction:      "rtl",
    transition:     "box-shadow 0.18s, opacity 0.18s",
    boxShadow:      isDragging ? "var(--shadow-lg)" : "var(--shadow-sm)",
    animation:      "fadeSlide 0.2s ease both",
  };

  return (
    <li ref={setNodeRef} style={cardStyle} {...listeners} {...attributes}>
      {/* Priority dot */}
      <div style={{
        width: 9, height: 9, borderRadius: "50%", flexShrink: 0,
        background: done ? "#aab0bb" : p.dot,
        boxShadow:  done ? "none" : `0 0 0 3px ${p.bg}`,
      }} />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 14, fontWeight: 600,
          color: done ? "var(--c-text3)" : "var(--c-text)",
          textDecoration: done ? "line-through" : "none",
          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}>
          {task.title}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 3, flexWrap: "wrap" }}>
          {task.startTime && (
            <span style={{ fontSize: 12, color: "var(--c-text3)" }}>
              ⏱ {task.startTime}{task.endTime ? ` – ${task.endTime}` : ""}
            </span>
          )}
          {task.estimatedTime && (
            <span style={{ fontSize: 12, color: "var(--c-text3)" }}>{task.estimatedTime} דק׳</span>
          )}
          {done && task.actualTime ? (
            <span style={{ fontSize: 11.5, color: "var(--c-green)", fontWeight: 600 }}>✓ {task.actualTime} דק׳</span>
          ) : null}
          {!done && task.priority && (
            <span style={{
              fontSize: 10.5, fontWeight: 700, padding: "2px 8px",
              borderRadius: 6, background: p.bg, color: p.text,
            }}>{p.label}</span>
          )}
          {done && (
            <span style={{ fontSize: 10.5, fontWeight: 700, padding: "2px 8px", borderRadius: 6, background: "rgba(34,193,122,0.10)", color: "#1A8050" }}>
              הושלם
            </span>
          )}
        </div>
      </div>

      <div
        style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}
        onPointerDown={e => e.stopPropagation()}
      >
        {onEdit && !done && (
          <IconBtn onClick={() => onEdit(task)} title="עריכה">✏️</IconBtn>
        )}
        <IconBtn onClick={() => onDelete(task.id)} title="מחיקה" danger>🗑️</IconBtn>
        <button
          onClick={() => onStatusChange(task)}
          style={{
            padding: "5px 13px", borderRadius: 8, border: "none",
            fontSize: 12, fontWeight: 700, cursor: "pointer",
            background: done ? "var(--c-surface3)" : "var(--c-green)",
            color: done ? "var(--c-text2)" : "#fff",
            transition: "all 0.15s",
          }}
        >
          {done ? "↩ בטל" : "✓ סיים"}
        </button>
      </div>
    </li>
  );
}

function IconBtn({ onClick, title, danger, children }) {
  const [hov, setHov] = useState(false);
  return (
    <button
      onClick={onClick}
      title={title}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: hov && danger ? "var(--c-red-pale)" : hov ? "var(--c-surface2)" : "none",
        border: `1px solid ${hov && danger ? "var(--c-red)" : "var(--c-border)"}`,
        borderRadius: 7, padding: "5px 8px",
        color: hov && danger ? "var(--c-red)" : "var(--c-text2)",
        cursor: "pointer",
        display: "flex", alignItems: "center",
        fontSize: 12, transition: "all 0.14s",
      }}
    >
      {children}
    </button>
  );
}

