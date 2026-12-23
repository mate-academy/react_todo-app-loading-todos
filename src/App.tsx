/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */
import React, { useState } from 'react';
import { UserWarning } from './UserWarning';
import { USER_ID } from './api/todos';
import { TodoList } from './components/TodoList';
import { Footer } from './components/Footer';
import { ErrorNotification } from './components/ErrorNotification';
import { NewTodoField } from './components/NewTodoField';
import { Todo } from './types/Todo';
import { FilterValues } from './types/FilterValues';
import classNames from 'classnames';
import { useTodoFilter } from './hooks/useTodoFilter';
import { useErrorDismiss } from './hooks/useErrorDismiss';
import { useTodos } from './hooks/useTodos';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [errorText, setErrorText] = useState<string>('');
  const [filterValue, setFilterValue] = useState<FilterValues>('All');
  const todosCounter = todos.filter(todo => !todo.completed).length;
  const filteredTodos = useTodoFilter(todos, filterValue);

  useTodos({ setTodos, setErrorText });
  useErrorDismiss({ errorText, setErrorText });

  if (!USER_ID) {
    return <UserWarning />;
  }

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <header className="todoapp__header">
          <button
            type="button"
            className={classNames('todoapp__toggle-all', {
              active:
                filteredTodos.length ===
                filteredTodos.filter(todo => todo.completed).length,
            })}
            data-cy="ToggleAllButton"
          />

          <NewTodoField />
        </header>

        {filteredTodos.length > 0 && <TodoList todos={filteredTodos} />}

        {todos.length > 0 && (
          <Footer
            setFilterValue={setFilterValue}
            filterValue={filterValue}
            todosCounter={todosCounter}
          />
        )}
      </div>

      <ErrorNotification errorText={errorText} setErrorText={setErrorText} />
    </div>
  );
};
