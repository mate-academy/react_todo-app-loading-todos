import { useEffect, useState } from 'react';
import { getTodos, USER_ID } from '../api/todos';
import { Todo } from '../types/Todo';
import { StatusFilter } from '../types/StatusFilter';

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentFilter, setCurrentFilter] = useState<StatusFilter>('All');

  useEffect(() => {
    if (!USER_ID) {
      return;
    }

    setErrorMessage('');

    getTodos()
      .then(setTodos)
      .catch(() => {
        setErrorMessage('Unable to load todos');
      });
  }, []);

  useEffect(() => {
    if (!errorMessage) {
      return;
    }

    const timerId = setTimeout(() => {
      setErrorMessage('');
    }, 3000);

    return () => clearTimeout(timerId);
  }, [errorMessage]);

  const filteredTodos = todos.filter(todo => {
    switch (currentFilter) {
      case 'Active':
        return !todo.completed;

      case 'Completed':
        return todo.completed;

      default:
        return true;
    }
  });

  const activeTodosCount = todos.filter(todo => !todo.completed).length;

  const completedTodosCount = todos.length - activeTodosCount;

  return {
    todos,
    errorMessage,
    setErrorMessage,
    currentFilter,
    setCurrentFilter,
    filteredTodos,
    activeTodosCount,
    completedTodosCount,
  };
}
