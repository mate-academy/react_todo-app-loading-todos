import { Todo } from '../types/Todo';
import { client } from '../utils/fetchClient';

export const USER_ID = 3666;

export const getTodos = () => {
  return client.get<Todo[]>(`/todos?userId=${USER_ID}`);
};

// Add more methods here
