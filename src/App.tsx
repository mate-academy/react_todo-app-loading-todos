import React, { useEffect, useState } from 'react';

import { UserWarning } from './UserWarning';
import {
  deleteTodos,
  getTodos,
  postTodos,
  updateTodos,
  USER_ID,
} from './api/todos';

import { Header } from './components/Header';
import { TodoList } from './components/TodoList';
import { Footer } from './components/Footer';
import { ErrorNotification } from './components/ErrorNotification';

import { Todo } from './types/Todo';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[] | []>([]);

  const [title, setTitle] = useState('');

  const [todoPostIsLoading, setTodoPostIsLoading] = useState(false);

  const [isErrorHidden, setIsErrorHidden] = useState(true);
  const [typeOfError, setTypeOfError] = useState('');

  const [countOfPosts, setCountOfPosts] = useState(0);

  const [filter, setFilter] = useState('all');

  useEffect(() => {
    getTodos()
      .then(todosApi => {
        let currCount = 0;

        setTodos(todosApi);
        todosApi.forEach(todoApi => {
          if (!todoApi.completed) {
            currCount++;
          }
        });
        setCountOfPosts(currCount);
        setIsErrorHidden(true);
      })
      .catch(() => {
        setIsErrorHidden(false);
        setTypeOfError('Unable to load todos');
      });
  }, []);

  useEffect(() => {
    if (!isErrorHidden) {
      const timer = setTimeout(() => {
        setIsErrorHidden(true);
      }, 3000);

      return () => {
        clearTimeout(timer);
      };
    }
  }, [isErrorHidden]);

  const handleInputNewTodo = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (title.trim() !== '') {
      const todo: Omit<Todo, 'id'> = {
        userId: USER_ID,
        title: title,
        completed: false,
      };

      setTodos(prev => [...prev, { ...todo, id: 0 }]);
      setTodoPostIsLoading(true);

      postTodos(todo)
        .then(todoReceived => {
          setTodos(prev =>
            prev.map(prevTodo => {
              if (prevTodo.id === 0) {
                return todoReceived;
              }

              return prevTodo;
            }),
          );
          setIsErrorHidden(true);
        })
        .catch(() => {
          setIsErrorHidden(false);
          setTypeOfError('Unable to add a todo');
        })
        .finally(() => {
          setTodoPostIsLoading(false);
        });
    } else {
      setIsErrorHidden(false);
      setTypeOfError('Title should not be empty');
    }

    setCountOfPosts(prev => prev + 1);
    setTitle('');
  };

  const onDelete = (clearId: number) => {
    const currCompleted = todos.find(todo => todo.id === clearId);
    const clearTodos = todos.filter(todo => todo.id !== clearId);

    setTodos(clearTodos);
    deleteTodos(clearId)
      .then(() => {
        setTodos(todos.filter(todo => todo.id !== clearId));

        if (!currCompleted?.completed) {
          setCountOfPosts(prev => prev - 1);
        }

        setIsErrorHidden(true);
      })
      .catch(() => {
        setIsErrorHidden(false);
        setTypeOfError('Unable to delete a todo');
      })
      .finally(() => {
        setTodoPostIsLoading(false);
      });
  };

  const handleUpdateTitle = (todoUpdate: Todo, newTitle: string) => {
    setTodoPostIsLoading(true);
    if (newTitle.trim() !== '') {
      updateTodos({ title: newTitle }, todoUpdate.id)
        .then(todoServer => {
          setTodos(
            todos.map(todo => {
              if (todo.id === todoUpdate.id) {
                return todoServer;
              }

              return todo;
            }),
          );

          setIsErrorHidden(true);
        })
        .catch(() => {
          setIsErrorHidden(false);
          setTypeOfError('Unable to update a todo title');
        })
        .finally(() => {
          setTodoPostIsLoading(false);
        });
    }
  };

  const handleUpdateComplete = (todoCompleted: Todo) => {
    setTodos(prev => {
      return prev.map(todo => {
        if (todo.id === todoCompleted.id) {
          return todoCompleted;
        }

        return todo;
      });
    });
  };

  const handleCompleteErrors = () => {
    setIsErrorHidden(false);
    setTypeOfError('Unable to update a todo completed');
  };

  const handleCountActiveTodos = (checked: boolean) => {
    if (checked) {
      setCountOfPosts(prev => prev - 1);
    } else {
      setCountOfPosts(prev => prev + 1);
    }
  };

  const handleErrorHidden = () => {
    setIsErrorHidden(true);
  };

  const filterTodos = () => {
    let todosByFilter: Todo[] = [...todos];

    switch (filter) {
      case 'active':
        return (todosByFilter = todosByFilter.filter(
          todo => todo.completed === false,
        ));
      case 'completed':
        return (todosByFilter = todosByFilter.filter(todo => todo.completed));
      default:
        return todosByFilter;
    }
  };

  const handleTodos = (changedTodos: Todo[]) => {
    setTodos(changedTodos);
  };

  const handleClearCompletedTodo = () => {
    const promises = todos.filter(todo => {
      if (todo.completed) {
        return deleteTodos(todo.id);
      }
    });

    Promise.all(promises)
      .then(() => {
        setTodos(prev => {
          return prev.filter(todo => !todo.completed);
        });
        setIsErrorHidden(true);
      })
      .catch(() => {
        setIsErrorHidden(false);
        setTypeOfError('Unable to delete a todo');
      })
      .finally(() => {
        setTodoPostIsLoading(false);
      });
  };

  const handleLoading = () => {
    setTodoPostIsLoading(true);
  };

  const handleFilter = (nameOfFilter: string) => {
    setFilter(nameOfFilter);
  };

  const handleCountClear = (num: number) => {
    const completedTodos = todos.filter(todo => todo.completed);

    if (num === 0) {
      setCountOfPosts(0);
    } else if (num === 1) {
      setCountOfPosts(completedTodos.length);
    }
  };

  if (!USER_ID) {
    return <UserWarning />;
  }

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <Header
          todos={todos}
          title={title}
          handleTodos={handleTodos}
          handleCompleteErrors={handleCompleteErrors}
          handleInputNewTodo={handleInputNewTodo}
          handleFormSubmit={handleFormSubmit}
          handleCountClear={handleCountClear}
        />

        <TodoList
          todos={filterTodos()}
          handleCountActiveTodos={handleCountActiveTodos}
          todoPostIsLoading={todoPostIsLoading}
          onDelete={onDelete}
          handleUpdateTitle={handleUpdateTitle}
          handleCompleteErrors={handleCompleteErrors}
          handleUpdateComplete={handleUpdateComplete}
        />

        {todos.length >= 1 && (
          <Footer
            todos={todos}
            handleLoading={handleLoading}
            handleFilter={handleFilter}
            countOfPosts={countOfPosts}
            handleClearCompletedTodo={handleClearCompletedTodo}
          />
        )}
      </div>

      <ErrorNotification
        isErrorHidden={isErrorHidden}
        typeOfError={typeOfError}
        handleErrorHidden={handleErrorHidden}
      />
    </div>
  );
};
