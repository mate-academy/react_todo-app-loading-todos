import { Todo } from '../types/Todo';
import { TodoComponent } from './TodoComponent';

type Props = {
  visibleTodos: Todo[];
};

export const TodoList: React.FC<Props> = ({ visibleTodos }) => {
  return (
    <section className="todoapp__main" data-cy="TodoList">
      {visibleTodos.map(todo => {
        return <TodoComponent key={todo.id} todo={todo} />;
      })}
    </section>
  );
};
