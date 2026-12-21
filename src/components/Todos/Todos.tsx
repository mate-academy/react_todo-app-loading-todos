import React from 'react';
import { Todo } from '../../types/Todo';

type Props = {
  visibleTodos: Todo[];
  onComplete: (id: number) => void;
  isLoading: boolean;
};

export const Todos: React.FC<Props> = ({
  visibleTodos,
  onComplete,
  isLoading,
}) => {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {visibleTodos.map(todo => {
        const { title, completed } = todo;

        return (
          <div
            data-cy="Todo"
            className={`${completed ? 'todo completed' : 'todo'}`}
            key={todo.id}
          >
            <label className="todo__status-label" htmlFor={`todo-${todo.id}`}>
              <input
                id={`todo-${todo.id}`}
                data-cy="TodoStatus"
                type="checkbox"
                checked={todo.completed}
                className="todo__status"
                onChange={() => onComplete(todo.id)}
              />

              <span className="visually-hidden">Mark todo as completed</span>
            </label>

            <span data-cy="TodoTitle" className="todo__title">
              {title}
            </span>

            <button type="button" className="todo__remove" data-cy="TodoDelete">
              ×
            </button>

            <div
              data-cy="TodoLoader"
              className={`${isLoading ? 'modal overlay is-active' : 'modal overlay'}`}
            >
              {/* eslint-disable-next-line max-len */}
              <div className="modal-background has-background-white-ter" />
              <div className="loader" />
            </div>
          </div>
        );
      })}
    </section>
  );
};
