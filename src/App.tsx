/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */
import React, { useEffect, useState } from 'react';
import { UserWarning } from './UserWarning';
import { getTodos, USER_ID } from './api/todos';
import { Todo } from './types/Todo';
import { FilterType } from './types/FilterType';
import { ErrorMessageType } from './types/ErrorMessageType';
import { Footer } from './components/Footer';
import { TodoList } from './components/TodoList';
import { Header } from './components/Header';
import { ErrorNotification } from './components/ErrorNotification';

export const App: React.FC = () => {
  const [visibleTodos, setVisibleTodos] = useState<Todo[]>([]);
  const [allTodos, setAllTodos] = useState<Todo[]>([]);
  const [errorMessage, setErrorMessage] = useState(ErrorMessageType.Reset);

  const [selectedFilterType, setSelectedFilterType] = useState(FilterType.All);

  useEffect(() => {
    setErrorMessage(ErrorMessageType.Reset);

    getTodos()
      .then(todos => {
        setAllTodos(todos);
        setVisibleTodos(todos);
      })
      .catch(() => setErrorMessage(ErrorMessageType.UnableToLoad));
  }, []);

  useEffect(() => {
    if (!errorMessage) {
      return;
    }

    const timerId = setTimeout(
      () => setErrorMessage(ErrorMessageType.Reset),
      3000,
    );

    return () => clearTimeout(timerId);
  }, [errorMessage]);

  if (!USER_ID) {
    return <UserWarning />;
  }

  const onFilterButton = (query: FilterType) => {
    setSelectedFilterType(query);

    if (query === FilterType.All) {
      setVisibleTodos(allTodos);
    } else if (query === FilterType.Active) {
      setVisibleTodos(allTodos.filter(t => !t.completed));
    } else {
      setVisibleTodos(allTodos.filter(t => t.completed));
    }
  };

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <Header allTodos={allTodos} />
        <TodoList visibleTodos={visibleTodos} />
        {allTodos.length > 0 && (
          <Footer
            allTodos={allTodos}
            selectedFilterType={selectedFilterType}
            onFilterButton={onFilterButton}
          />
        )}
      </div>

      <ErrorNotification
        errorMessage={errorMessage}
        setErrorMessage={setErrorMessage}
      />
    </div>
  );
};
