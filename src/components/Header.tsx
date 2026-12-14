import React from 'react';
import classNames from 'classnames';
import { USER_ID } from '../api/todos';
import { Todo } from '../types/Todo';

type Props = {
  todos: Todo[];
  newTodo: string;
  setNewTodo: React.Dispatch<React.SetStateAction<string>>;
  setTodos: React.Dispatch<React.SetStateAction<Todo[]>>;
};

export const Header: React.FC<Props> = ({
  todos,
  newTodo,
  setNewTodo,
  setTodos,
}) => {
  return (
    <header className="todoapp__header">
      {/* this button should have `active` class only if all todos are completed */}
      {todos.length > 0 && (
        <button
          type="button"
          className={classNames('todoapp__toggle-all', {
            active: todos.every(todo => todo.completed),
          })}
          data-cy="ToggleAllButton"
          onClick={() => {
            const allCompleted = todos.every(todo => todo.completed);

            setTodos(
              todos.map(todo => ({
                ...todo,
                completed: !allCompleted,
              })),
            );
          }}
        />
      )}

      <form
        onSubmit={e => {
          e.preventDefault();

          if (!newTodo.trim()) {
            return;
          }

          setNewTodo('');
          setTodos([
            ...todos,
            {
              id: Math.max(...todos.map(todo => todo.id), 0) + 1,
              userId: USER_ID,
              title: newTodo.trim(),
              completed: false,
            },
          ]);
        }}
      >
        <input
          data-cy="NewTodoField"
          type="text"
          className="todoapp__new-todo"
          placeholder="What needs to be done?"
          value={newTodo}
          onChange={e => {
            setNewTodo(e.target.value);
          }}
        />
      </form>
    </header>
  );
};
