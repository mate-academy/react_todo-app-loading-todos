import React from 'react';
import type { Todo } from '../types/Todo';

interface HeaderProps {
  todos: Todo[];
}

export const Header: React.FC<HeaderProps> = ({ todos }) => (
  <header className="todoapp__header">
    <button
      type="button"
      className={`todoapp__toggle-all ${todos.every(todo => todo.completed) ? 'active' : ''}`}
      data-cy="ToggleAllButton"
    />
    <form>
      <input
        data-cy="NewTodoField"
        type="text"
        className="todoapp__new-todo"
        placeholder="What needs to be done?"
      />
    </form>
  </header>
);
