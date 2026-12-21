import React from 'react';
import type { Todo as TodoType } from '../types/Todo';
import { Todo } from './Todo';

interface TodoListProps {
  todos: TodoType[];
  loading: boolean;
}

export const TodoList: React.FC<TodoListProps> = ({ todos, loading }) => (
  <section className="todoapp__main" data-cy="TodoList">
    {loading && <p>Loading...</p>}
    {!loading &&
      todos.map(todo => <Todo key={todo.id} todo={todo} loading={loading} />)}
  </section>
);
