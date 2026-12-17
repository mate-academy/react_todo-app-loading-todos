/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */
import React, { useEffect, useState, useRef } from 'react';
import { UserWarning } from './UserWarning';
import { getTodos, updateTodo, USER_ID } from './api/todos';
import { Todo } from './types/Todo';
import { Header } from './components/Header';
import { Error } from './components/Error';
import { Todos } from './components/Todos';
import { Footer } from './components/Footer';

type Filter = 'all' | 'active' | 'completed';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const timerId = useRef<ReturnType<typeof setTimeout> | null>(null);

  const notComletedTodo = todos.filter(todo => todo.completed === false);

  const handleErrorClose = () => {
    setErrorMessage('');
  };

  const handleComplete = (id: number) => {
    const todo = todos.find(t => t.id === id);

    if (todo) {
      const completed = !todo.completed;

      updateTodo(id, completed).then(newTodo => {
        setTodos(currentTodos => {
          const newTodos = currentTodos.map(t => {
            if (t.id === id) {
              return newTodo;
            } else {
              return t;
            }
          });

          return newTodos;
        });
      });
    }
  };

  const handleFilter = (query: Filter) => {
    if (query) {
      setFilter(query);
    }
  };

  useEffect(() => {
    setIsLoading(true);
    getTodos()
      .then(setTodos)
      .catch(err => {
        setErrorMessage('Unable to load todos');

        if (timerId.current) {
          clearTimeout(timerId.current);
        }

        timerId.current = setTimeout(() => {
          setErrorMessage('');
        }, 3000);
        throw err;
      })
      .finally(() => {
        setIsLoading(false);
      });

    return () => {
      if (timerId.current) {
        clearTimeout(timerId.current);
      }
    };
  }, []);

  const visibleTodos = todos.filter(todo => {
    switch (filter) {
      case 'active':
        return !todo.completed;

      case 'completed':
        return todo.completed;

      default:
        return todo;
    }
  });

  if (!USER_ID) {
    return <UserWarning />;
  }

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <Header visibleTodos={visibleTodos} />

        {todos.length > 0 && (
          <>
            <Todos
              visibleTodos={visibleTodos}
              onComplete={handleComplete}
              onLoading={isLoading}
            />

            <Footer
              notComletedTodo={notComletedTodo}
              onFilter={handleFilter}
              filter={filter}
            />
          </>
        )}
      </div>

      <Error message={errorMessage} onClose={handleErrorClose} />
    </div>
  );
};
