import { useDroppable as useDroppable2 } from "@dnd-kit/core";
import { isToday, parseISO, format as formatDate } from "date-fns";

const DAYS_HE = ["ראשון","שני","שלישי","רביעי","חמישי","שישי","שבת"];

export function CalendarDay({ day, children }) {
  const { setNodeRef, isOver } = useDroppable2({ id: day });

  let date;
  try { date = parseISO(day); } catch { return null; }
  const todayFlag = isToday(date);

  return (
    <div
      ref={setNodeRef}
      style={{
        background: isOver ? "var(--c-accent-pale)" : "var(--c-surface)",
        border: isOver
          ? "2px dashed var(--c-accent)"
          : todayFlag
            ? "2px solid var(--c-accent)"
            : "1px solid var(--c-border)",
        borderRadius: "var(--r-lg)",
        padding: "10px 8px 8px",
        minHeight: 150,
        transition: "all 0.18s",
        display: "flex", flexDirection: "column", gap: 5,
        direction: "rtl", position: "relative",
      }}
    >
      {todayFlag && (
        <div style={{
          position: "absolute", top: 6, left: 6,
          background: "var(--c-accent)", color: "#fff",
          fontSize: 8.5, fontWeight: 800, padding: "2px 5px",
          borderRadius: 4, letterSpacing: "0.05em",
        }}>
          היום
        </div>
      )}

      <div style={{ textAlign: "center", marginBottom: 4 }}>
        <div style={{
          fontSize: 10, fontWeight: 700, letterSpacing: "0.07em",
          color: todayFlag ? "var(--c-accent)" : "var(--c-text3)",
          marginBottom: 4,
        }}>
          {DAYS_HE[date.getDay()]}
        </div>
        <div style={{
          width: 30, height: 30, borderRadius: "50%",
          margin: "0 auto",
          background: todayFlag ? "var(--c-accent)" : "transparent",
          color: todayFlag ? "#fff" : "var(--c-text)",
          fontSize: 14, fontWeight: todayFlag ? 800 : 500,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {formatDate(date, "d")}
        </div>
      </div>

      <div style={{ flex: 1 }}>{children}</div>

      {isOver && (
        <div style={{ textAlign: "center", fontSize: 11, color: "var(--c-accent)", fontWeight: 700, padding: "3px 0" }}>
          + שחרר כאן
        </div>
      )}
    </div>
  );
}