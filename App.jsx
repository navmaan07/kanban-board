import { useEffect, useState } from "react";
import { DndContext, useDraggable, useDroppable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

export default function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("tasks");
    return saved ? JSON.parse(saved) : [];
  });

  const [text, setText] = useState("");

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  function addTask() {
    if (!text.trim()) return;
    setTasks([...tasks, { id: crypto.randomUUID(), title: text, status: "todo" }]);
    setText("");
  }

  function onDragEnd(event) {
    const { active, over } = event;
    if (!over) return;

    setTasks(tasks =>
      tasks.map(t =>
        t.id === active.id ? { ...t, status: over.id } : t
      )
    );
  }

  function Column({ id, title }) {
    const { setNodeRef, isOver } = useDroppable({ id });

    return (
      <div ref={setNodeRef} className={`column ${isOver ? "over" : ""}`}>
        <h2>{title}</h2>
        {tasks.filter(t => t.status === id).map(task => (
          <Task key={task.id} task={task} />
        ))}
        {tasks.filter(t => t.status === id).length === 0 && (
          <p className="empty">No tasks</p>
        )}
      </div>
    );
  }

  function Task({ task }) {
    const { attributes, listeners, setNodeRef, transform } =
      useDraggable({ id: task.id });

    const style = { transform: CSS.Translate.toString(transform) };

    return (
      <div
        ref={setNodeRef}
        style={style}
        {...listeners}
        {...attributes}
        className="task"
      >
        {task.title}
      </div>
    );
  }

  return (
    <div className="app">
      <h1>Kanban Board</h1>
      <div className="input">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Add task..."
        />
        <button onClick={addTask}>Add</button>
      </div>
      <DndContext onDragEnd={onDragEnd}>
        <div className="board">
          <Column id="todo" title="Todo" />
          <Column id="doing" title="Doing" />
          <Column id="done" title="Done" />
        </div>
      </DndContext>
    </div>
  );
}
