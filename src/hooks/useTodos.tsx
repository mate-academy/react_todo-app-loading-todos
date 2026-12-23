import { useEffect } from 'react';
import { getTodos } from '../api/todos';
import { Todo } from '../types/Todo';

type Props = {
  setTodos: (todos: Todo[]) => void;
  setErrorText: (errorText: string) => void;
};

export const useTodos = ({ setTodos, setErrorText }: Props) => {
  useEffect(() => {
    getTodos()
      .then(setTodos)
      .catch(() => {
        setErrorText('Unable to load todos');
      });
  }, []);
};
