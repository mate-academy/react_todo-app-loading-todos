import { Todo } from '../types/Todo';
import { FilterValues } from '../types/FilterValues';
import { useMemo } from 'react';

export const useTodoFilter = (todos: Todo[], filterValue: FilterValues) => {
  return useMemo(() => {
    return todos.filter((todo: Todo) => {
      if (filterValue === 'Completed') {
        return todo.completed;
      }

      if (filterValue === 'Active') {
        return !todo.completed;
      }

      return true;
    });
  }, [todos, filterValue]);
};
