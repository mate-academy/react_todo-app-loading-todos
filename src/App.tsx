/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */
import React, { useEffect, useMemo, useState } from 'react';
import { UserWarning } from './UserWarning';
import { getTodos, USER_ID } from './api/todos';
import { TodoList } from './components/TodoList';
import { Footer } from './components/Footer';
import { ErrorNotification } from './components/ErrorNotification';
import { NewTodoField } from './components/NewTodoField';
import { Todo } from './types/Todo';
import { FilterValues } from './types/FilterValues';
import classNames from 'classnames';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [errorText, setErrorText] = useState<string>('');
  const [filterValue, setFilterValue] = useState<FilterValues>('All');
  const todosCounter = todos.filter(todo => !todo.completed).length;

  useEffect(() => {
    getTodos()
      .then(setTodos)
      .catch(() => {
        setErrorText('Unable to load todos');
      });
  }, []);

  useEffect(() => {
    if (!errorText) {
      return;
    }

    const errorClear = setTimeout(() => {
      setErrorText('');
    }, 3000);

    return () => clearTimeout(errorClear);
  }, [errorText]);

  const filteredTodos = useMemo(() => {
    return todos.filter(todo => {
      if (filterValue === 'All') {
        return true;
      }

      if (filterValue === 'Completed') {
        return todo.completed;
      }

      if (filterValue === 'Active') {
        return !todo.completed;
      }

      return true;
    });
  }, [todos, filterValue]);

  if (!USER_ID) {
    return <UserWarning />;
  }

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <header className="todoapp__header">
          {/* this button should have `active` class only if all todos are completed */}
          <button
            type="button"
            className={classNames('todoapp__toggle-all', {
              active:
                filteredTodos.length ===
                filteredTodos.filter(todo => todo.completed).length,
            })}
            data-cy="ToggleAllButton"
          />

          {/* Add a todo on form submit */}
          <NewTodoField />
        </header>

        {filteredTodos.length > 0 && <TodoList todos={filteredTodos} />}

        {/* Hide the footer if there are no todos */}
        {todos.length > 0 && (
          <Footer
            setFilterValue={setFilterValue}
            filterValue={filterValue}
            todosCounter={todosCounter}
          />
        )}
      </div>

      {/* DON'T use conditional rendering to hide the notification */}
      {/* Add the 'hidden' class to hide the message smoothly */}
      <ErrorNotification errorText={errorText} setErrorText={setErrorText} />
    </div>
  );
};
