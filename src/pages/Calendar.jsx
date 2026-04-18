import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { DndContext, useSensors, useSensor, PointerSensor, useDraggable } from "@dnd-kit/core";
import { startOfWeek, addDays, subDays, format } from "date-fns";
import { deleteTask, updateTaskStatus, updateActualTime, updateTaskDate } from "../store/tasksSlice";
import DraggableTask from "./DraggableTask";
import TaskBank from "./TaskBank";
import { CalendarDay } from "./CalendarDay";
import TimePickerModal from "./TimePickerModal";
import { startOfDay, parseISO, isBefore } from "date-fns";
import { Box, Heading, Text } from '@chakra-ui/react';

export default function Calendar() {
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 0 }));
  const [pendingDrag, setPendingDrag] = useState(null);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const tasks = useSelector(s => s.tasks);
  const dispatch = useDispatch();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const days = [...Array(7)].map((_, i) => addDays(weekStart, i));
  const activeTasks = tasks.filter(t => t.status !== "Done");
  const unassigned = activeTasks.filter(t => !t.date);
  const assigned = activeTasks.filter(t => t.date);

  const handleStatusChange = (task) => {
    if (task.status === "To Do") {
      const m = window.prompt(`כמה דקות לקחה: ${task.title}?`, task.estimatedTime);
      if (m !== null) dispatch(updateActualTime({ id: task.id, actualTime: Number(m) }));
    }
    dispatch(updateTaskStatus(task.id));
  };

  const handleDragEnd = ({ active, over }) => {
    if (!over) {
      console.warn("⚠️ שחררת את המשימה באוויר - dnd-kit לא זיהה שטח מטרה");
      return;
    }
    if (over.id === "bank") {
      console.log("🏦 מחזיר לבנק...");
      dispatch(updateTaskDate({ id: active.id, date: null, startTime: null }));
      return;
    }
    const targetDate = startOfDay(parseISO(over.id));
    const today = startOfDay(new Date());

    if (isBefore(targetDate, today)) {
      console.warn("🚫 ניסיון שיבוץ לתאריך שעבר נחסם:", over.id);
      return; 
    }
    console.log("📅 ניסיון שיבוץ לתאריך:", over.id);

    setPendingDrag({ taskId: active.id, targetDate: over.id });
    setTimeout(() => {
      setShowTimePicker(true);
    }, 10);
  };

  const handleTimeConfirm = (timeStr) => {
    if (!pendingDrag) return;
    dispatch(updateTaskDate({ id: pendingDrag.taskId, date: pendingDrag.targetDate, startTime: timeStr }));
    setPendingDrag(null);
    setShowTimePicker(false);
  };

  return (
    <div style={{ padding: "28px 24px", direction: "rtl", minHeight: "100vh", background: "var(--c-bg)" }}>

      {showTimePicker && (
        <TimePickerModal
          isOpen={showTimePicker} // חובה להעביר את ה-Boolean הזה!
          onClose={() => { setPendingDrag(null); setShowTimePicker(false); }}
          onSelectTime={handleTimeConfirm}
        />
      )}

      {/* Page header */}
{/* כותרת הדף בסטייל של ה-Dashboard וממורכזת */}
<Box 
  borderBottom="2px solid" 
  borderColor="blue.100" 
  pb="4" 
  width="100%" 
  textAlign="center" 
  mb="6"
>
  <Heading size="2xl" color="blue.800">לוח שבועי</Heading>
  <Text fontSize="lg" color="gray.600" mt="2">
    {format(weekStart, 'dd/MM/yyyy')} – {format(addDays(weekStart, 6), 'dd/MM/yyyy')}
  </Text>
</Box>

      <DndContext onDragEnd={handleDragEnd} sensors={sensors}>
        <div style={{ display: "flex", gap: 18, alignItems: "flex-start" }}>

          {/* Task Bank */}
          <TaskBank>
            {unassigned.map(t => (
              <DraggableTask key={t.id} task={t}
                onDelete={id => dispatch(deleteTask(id))}
                onStatusChange={handleStatusChange}
              />
            ))}
          </TaskBank>

          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Week navigation */}
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <NavBtn onClick={() => setWeekStart(s => addDays(s, 7))}>→</NavBtn>
              <span style={{ fontSize: 14, fontWeight: 700, color: "var(--c-text)" }}>
                {format(weekStart, "dd/MM")} – {format(addDays(weekStart, 6), "dd/MM/yyyy")}
              </span>
              <NavBtn onClick={() => setWeekStart(s => subDays(s, 7))}>←</NavBtn>
              <button
                onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 0 }))}
                style={{
                  marginRight: "auto",
                  background: "var(--c-accent-pale)", color: "var(--c-accent)",
                  border: "none", borderRadius: 8, padding: "5px 14px",
                  fontSize: 12, fontWeight: 700, cursor: "pointer",
                }}
              >
                היום
              </button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 8 }}>
              {days.map(day => {
                const dk = format(day, "yyyy-MM-dd");
                return (
                  <CalendarDay key={dk} day={dk}>
                    {assigned
                      .filter(t => t.date === dk)
                      .sort((a, b) => a.startTime > b.startTime ? 1 : -1)
                      .map(t => (
                        <MiniCalTask key={t.id} task={t}
                          onDelete={id => dispatch(deleteTask(id))}
                          onStatusChange={handleStatusChange}
                        />
                      ))
                    }
                  </CalendarDay>
                );
              })}
            </div>
          </div>
        </div>
      </DndContext>
    </div>
  );
}

/** Compact draggable task inside a calendar day cell */
function MiniCalTask({ task, onDelete, onStatusChange }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id });

  return (
    <div
      ref={setNodeRef}
      {...listeners} {...attributes}
      style={{
        transform: transform ? `translate3d(${transform.x}px,${transform.y}px,0)` : undefined,
        opacity: isDragging ? 0.4 : 1,
        cursor: "grab",
        background: task.status === "Done" ? "var(--c-surface2)" : "var(--c-surface)",
        border: "1px solid var(--c-border)",
        borderRight: `3px solid ${task.status === "Done" ? "#aab" : "var(--c-accent)"}`,
        borderRadius: 8, padding: "5px 7px",
        fontSize: 11, fontWeight: 500,
        color: task.status === "Done" ? "var(--c-text3)" : "var(--c-text)",
        direction: "rtl", marginBottom: 4,
      }}
    >
      <div style={{ fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
        {task.title}
      </div>
      {task.startTime && (
        <div style={{ fontSize: 10, color: "var(--c-text3)" }}>
          {task.startTime}{task.endTime ? ` – ${task.endTime}` : ""}
        </div>
      )}
      <div
        style={{ display: "flex", gap: 4, marginTop: 4 }}
        onPointerDown={e => e.stopPropagation()}
      >
        <button
          onClick={() => onStatusChange(task)}
          style={{
            fontSize: 10, padding: "2px 7px", borderRadius: 5,
            border: "none",
            background: task.status === "Done" ? "var(--c-surface3)" : "var(--c-green)",
            color: task.status === "Done" ? "var(--c-text3)" : "#fff",
            cursor: "pointer", fontWeight: 700,
          }}
        >
          {task.status === "Done" ? "↩" : "✓"}
        </button>
        <button
          onClick={() => onDelete(task.id)}
          style={{
            fontSize: 10, padding: "2px 7px", borderRadius: 5,
            border: "1px solid var(--c-border)", background: "none",
            color: "var(--c-red)", cursor: "pointer",
          }}
        >✕</button>
      </div>
    </div>
  );
}

function NavBtn({ onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "var(--c-surface)", border: "1px solid var(--c-border)",
        borderRadius: 8, padding: "6px 12px",
        fontSize: 14, fontWeight: 700, cursor: "pointer",
        color: "var(--c-text)", transition: "all 0.14s",
      }}
    >
      {children}
    </button>
  );
}