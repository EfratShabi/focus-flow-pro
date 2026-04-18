import { useDroppable } from "@dnd-kit/core";

export default function TaskBank({ children }) {
  const { isOver, setNodeRef } = useDroppable({ id: 'bank' });

  return (
    <div
      ref={setNodeRef}
      style={{
        minHeight: 320,
        width: 270,
        padding: 12,
        borderRadius: 'var(--border-radius-lg)',
        border: isOver
          ? '1.5px dashed var(--color-border-info)'
          : '1.5px dashed var(--color-border-secondary)',
        background: isOver
          ? 'var(--color-background-info)'
          : 'var(--color-background-secondary)',
        transition: 'background 0.2s, border-color 0.2s',
      }}
    >
      <div style={{
        fontSize: 12, fontWeight: 500,
        color: 'var(--color-text-secondary)',
        marginBottom: 10,
        display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <span>📥</span> משימות לשיבוץ
        {Array.isArray(children) && (
          <span style={{
            marginRight: 'auto',
            background: 'var(--color-background-primary)',
            border: '0.5px solid var(--color-border-tertiary)',
            borderRadius: 10, padding: '0 6px', fontSize: 11,
          }}>
            {children.filter(Boolean).length}
          </span>
        )}
      </div>
      <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {children}
      </ul>
      {(!children || (Array.isArray(children) && children.filter(Boolean).length === 0)) && (
        <div style={{ textAlign: 'center', color: 'var(--color-text-secondary)', fontSize: 13, marginTop: 40 }}>
          כל המשימות שובצו ✨
        </div>
      )}
    </div>
  );
}