import React from 'react';
import type { Todo as TodoType } from '../types/Todo';

interface TodoProps {
  todo: TodoType;
  loading: boolean;
}

export const Todo: React.FC<TodoProps> = ({ todo, loading }) => (
  <div
    key={todo.id}
    data-cy="Todo"
    className={`todo ${todo.completed ? 'completed' : ''}`}
  >
    <label
      className="todo__status-label"
      htmlFor={`todo-${todo.id}`}
      aria-label="Todo status"
    >
      <input
        id={`todo-${todo.id}`}
        data-cy="TodoStatus"
        type="checkbox"
        className="todo__status"
        checked={todo.completed}
        onChange={() => {}}
      />
    </label>

    <span data-cy="TodoTitle" className="todo__title">
      {todo.title}
    </span>

    <button type="button" className="todo__remove" data-cy="TodoDelete">
      ×
    </button>

    <div
      data-cy="TodoLoader"
      className={loading ? 'modal overlay is-active' : 'modal overlay'}
    >
      <div className="modal-background has-background-white" />
      <div className="loader" />
    </div>
  </div>
);
