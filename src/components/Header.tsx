import React, { useState } from 'react';
import { updateTodos } from '../api/todos';
import { Todo } from '../types/Todo';
import cn from 'classnames';

type Props = {
  todos: Todo[];
  title: string;
  handleTodos: (todosServer: Todo[]) => void;
  handleCompleteErrors: () => void;
  handleInputNewTodo: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleFormSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  handleCountClear: (num: number) => void;
};

export const Header: React.FC<Props> = ({
  todos,
  title,
  handleTodos,
  handleCompleteErrors,
  handleInputNewTodo,
  handleFormSubmit,
  handleCountClear,
}) => {
  const [isChanged, setIsChanged] = useState(false);

  const handleCompleteAll = () => {
    setIsChanged(prev => !prev);
    let promises;

    if (!isChanged) {
      handleCountClear(0);
      promises = todos.map(todo => {
        if (todo.completed !== true) {
          return updateTodos({ completed: true }, todo.id);
        }

        return todo;
      });
    } else {
      handleCountClear(1);
      promises = todos.map(todo => {
        if (todo.completed !== false) {
          return updateTodos({ completed: false }, todo.id);
        }

        return todo;
      });
    }

    Promise.all(promises)
      .then(todosServer => {
        if (todosServer.length > 0) {
          handleTodos(todosServer);
        }
      })
      .catch(() => {
        handleCompleteErrors();
      });
  };

  return (
    <header className="todoapp__header">
      {/* this button should have `active` class only if all todos are completed */}
      <button
        type="button"
        className={cn('todoapp__toggle-all', {
          active: isChanged,
        })}
        data-cy="ToggleAllButton"
        onClick={handleCompleteAll}
      />

      {/* Add a todo on form submit*/}
      <form onSubmit={handleFormSubmit}>
        <input
          data-cy="NewTodoField"
          type="text"
          className="todoapp__new-todo"
          placeholder="What needs to be done?"
          value={title}
          onChange={handleInputNewTodo}
        />
      </form>
    </header>
  );
};
