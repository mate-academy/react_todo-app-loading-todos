import React, { useEffect, useRef, useState } from 'react';
import cn from 'classnames';
import { UserWarning } from './UserWarning';
import * as todosService from './api/todos';
import { Todo } from './types/Todo';
import { TodoList } from './components/TodoList/Todolist';

export const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [tempTodo, setTempTodo] = useState<Todo | null>(null);
  const [loadingIds, setLoadingIds] = useState<number[]>([]);
  const [todoField, setTodoField] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [filter, setFilter] = useState('all');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!todosService.USER_ID) {
      return;
    }

    todosService
      .getTodos(todosService.USER_ID)
      .then(setTodos)
      .catch(() => setErrorMessage('Unable to load todos'));
  }, []);

  // ошибка скрывается через 3 секунды
  useEffect(() => {
    if (!errorMessage) {
      return undefined;
    }

    const timerId = setTimeout(() => setErrorMessage(''), 3000);

    return () => clearTimeout(timerId);
  }, [errorMessage]);

  // фокус при старте и после завершения запроса на добавление
  useEffect(() => {
    if (!isSubmitting) {
      inputRef.current?.focus();
    }
  }, [isSubmitting]);

  if (!todosService.USER_ID) {
    return <UserWarning />;
  }

  const activeCount = todos.filter(todo => !todo.completed).length;
  const hasCompleted = todos.length !== activeCount;
  const allCompleted = todos.length > 0 && activeCount === 0;

  const visibleTodos = todos.filter(todo => {
    if (filter === 'active') {
      return !todo.completed;
    }

    if (filter === 'completed') {
      return todo.completed;
    }

    return true;
  });

  const startLoading = (id: number) => {
    setLoadingIds(current => [...current, id]);
  };

  const stopLoading = (id: number) => {
    setLoadingIds(current => current.filter(item => item !== id));
  };

  const handleNewTodoField = (event: React.ChangeEvent<HTMLInputElement>) => {
    setTodoField(event.target.value);
  };

  const handleAddTodo = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');
    const normalizedTitle = todoField.trim();

    if (!normalizedTitle) {
      setErrorMessage('Title should not be empty');

      return;
    }

    const dataForCreate: Omit<Todo, 'id'> = {
      title: normalizedTitle,
      userId: todosService.USER_ID,
      completed: false,
    };

    setIsSubmitting(true);
    setTempTodo({ id: 0, ...dataForCreate });

    try {
      const newTodo = await todosService.addTodo(dataForCreate);

      setTodos(currentTodos => [...currentTodos, newTodo]);
      setTodoField('');
    } catch (error) {
      setErrorMessage('Unable to add a todo');
    } finally {
      setTempTodo(null);
      setIsSubmitting(false);
    }
  };

  const handleChangeTitle = async (
    todo: Todo,
    newTitle: string,
  ): Promise<boolean> => {
    setErrorMessage('');
    startLoading(todo.id);

    try {
      const updatedTitle = await todosService.patchTitle({
        id: todo.id,
        title: newTitle,
      });

      setTodos(currentTodos =>
        currentTodos.map(item =>
          item.id === updatedTitle.id ? { ...item, title: newTitle } : item,
        ),
      );

      return true;
    } catch (error) {
      setErrorMessage('Unable to update a todo');

      return false;
    } finally {
      stopLoading(todo.id);
    }
  };

  // меняет статус одного todo, ошибку не показывает - её покажет вызывающий
  const updateStatus = async (
    todo: Todo,
    completed: boolean,
  ): Promise<boolean> => {
    startLoading(todo.id);

    try {
      const updatedStatus = await todosService.patchStatus({
        id: todo.id,
        completed,
      });

      setTodos(currentTodos =>
        currentTodos.map(item =>
          item.id === updatedStatus.id ? { ...item, completed } : item,
        ),
      );

      return true;
    } catch (error) {
      return false;
    } finally {
      stopLoading(todo.id);
    }
  };

  const handleChangeStatus = async (todo: Todo) => {
    setErrorMessage('');

    const isSuccess = await updateStatus(todo, !todo.completed);

    if (!isSuccess) {
      setErrorMessage('Unable to update a todo');
    }
  };

  const handleToggleAll = async () => {
    setErrorMessage('');

    // если есть невыполненные - завершаем только их,
    // если все выполнены - делаем все невыполненными
    const todosToUpdate = allCompleted
      ? todos
      : todos.filter(todo => !todo.completed);

    const results = await Promise.all(
      todosToUpdate.map(todo => updateStatus(todo, !allCompleted)),
    );

    if (results.includes(false)) {
      setErrorMessage('Unable to update a todo');
    }
  };

  // удаляет один todo, ошибку не показывает - её покажет вызывающий
  const removeTodo = async (todoID: number): Promise<boolean> => {
    startLoading(todoID);

    try {
      await todosService.deleteTodo(todoID);
      setTodos(currentTodo => currentTodo.filter(todo => todo.id !== todoID));

      return true;
    } catch (error) {
      return false;
    } finally {
      stopLoading(todoID);
    }
  };

  const handleDeleteTodo = async (todoID: number): Promise<boolean> => {
    setErrorMessage('');

    const isSuccess = await removeTodo(todoID);

    if (isSuccess) {
      inputRef.current?.focus();
    } else {
      setErrorMessage('Unable to delete a todo');
    }

    return isSuccess;
  };

  const handleClearCompleted = async () => {
    setErrorMessage('');

    const completedTodos = todos.filter(todo => todo.completed);

    const results = await Promise.all(
      completedTodos.map(todo => removeTodo(todo.id)),
    );

    if (results.includes(false)) {
      setErrorMessage('Unable to delete a todo');
    }

    inputRef.current?.focus();
  };

  return (
    <div className="todoapp">
      <h1 className="todoapp__title">todos</h1>

      <div className="todoapp__content">
        <header className="todoapp__header">
          {todos.length > 0 && (
            <button
              type="button"
              className={cn('todoapp__toggle-all', { active: allCompleted })}
              data-cy="ToggleAllButton"
              onClick={handleToggleAll}
            />
          )}

          <form onSubmit={handleAddTodo}>
            <input
              ref={inputRef}
              data-cy="NewTodoField"
              type="text"
              className="todoapp__new-todo"
              placeholder="What needs to be done?"
              value={todoField}
              onChange={handleNewTodoField}
              disabled={isSubmitting}
            />
          </form>
        </header>

        <TodoList
          todos={visibleTodos}
          tempTodo={tempTodo}
          loadingIds={loadingIds}
          onRename={handleChangeTitle}
          onDelete={handleDeleteTodo}
          onChange={handleChangeStatus}
        />

        {todos.length > 0 && (
          <footer className="todoapp__footer" data-cy="Footer">
            <span className="todo-count" data-cy="TodosCounter">
              {activeCount} {activeCount === 1 ? 'item' : 'items'} left
            </span>

            <nav className="filter" data-cy="Filter">
              <a
                href="#/"
                className={cn('filter__link', { selected: filter === 'all' })}
                data-cy="FilterLinkAll"
                onClick={event => {
                  event.preventDefault();
                  setFilter('all');
                }}
              >
                All
              </a>

              <a
                href="#/active"
                className={cn('filter__link', {
                  selected: filter === 'active',
                })}
                data-cy="FilterLinkActive"
                onClick={event => {
                  event.preventDefault();
                  setFilter('active');
                }}
              >
                Active
              </a>

              <a
                href="#/completed"
                className={cn('filter__link', {
                  selected: filter === 'completed',
                })}
                data-cy="FilterLinkCompleted"
                onClick={event => {
                  event.preventDefault();
                  setFilter('completed');
                }}
              >
                Completed
              </a>
            </nav>

            <button
              type="button"
              className="todoapp__clear-completed"
              data-cy="ClearCompletedButton"
              disabled={!hasCompleted}
              onClick={handleClearCompleted}
            >
              Clear completed
            </button>
          </footer>
        )}
      </div>

      <div
        data-cy="ErrorNotification"
        className={cn(
          'notification is-danger is-light has-text-weight-normal',
          {
            hidden: !errorMessage,
          },
        )}
      >
        <button
          data-cy="HideErrorButton"
          type="button"
          className="delete"
          onClick={() => setErrorMessage('')}
        />
        {errorMessage}
      </div>
    </div>
  );
};
