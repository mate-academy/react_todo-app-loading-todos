import React from 'react';
import { TodoList } from './components/TodoList';

import { Header } from './components/Header';
import { Footer } from './components/Footer';
import type { Todo } from './types/Todo';
import { UserWarning } from './UserWarning';
import { USER_ID } from './api/todos';
import { useApp } from './hooks/useApp';
import type { Filter } from './hooks/useApp';
import { ErrorNotification } from './components/ErrorVNotification';

function filterTodos(todos: Todo[], filter: Filter) {
  switch (filter) {
    case 'active':
      return todos.filter(todo => !todo.completed);
    case 'completed':
      return todos.filter(todo => todo.completed);
    default:
      return todos;
  }
}

export const App: React.FC = () => {
  const {
    todos,
    loading,
    errorMessage,
    showError,
    hasCompletedTodos,
    filter,
    setFilter,
    hideError,
  } = useApp();

  if (!USER_ID) {
    return <UserWarning />;
  }

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>
      <Header todos={todos} />
      <div className="todoapp__content">
        <TodoList todos={filterTodos(todos, filter)} loading={loading} />

        {todos.length > 0 && (
          <Footer
            todos={todos}
            filter={filter}
            setFilter={setFilter}
            hasCompletedTodos={hasCompletedTodos}
          />
        )}
      </div>

      <ErrorNotification
        showError={showError}
        errorMessage={errorMessage}
        hideError={hideError}
      />
    </div>
  );
};
