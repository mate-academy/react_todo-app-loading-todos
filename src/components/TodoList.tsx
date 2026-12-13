/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable jsx-a11y/control-has-associated-label */

import React, { useState } from 'react';
import { Todo } from '../types/Todo';

import cn from 'classnames';
import { updateTodos } from '../api/todos';

type Props = {
  todos: Todo[];
  todoPostIsLoading: true | false;
  handleCountActiveTodos: (checked: boolean) => void;
  onDelete: (id: number) => void;
  handleUpdateTitle: (todo: Todo, newTitle: string) => void;
  handleCompleteErrors: () => void;
  handleUpdateComplete: (todosCompleted: Todo) => void;
};

export const TodoList: React.FC<Props> = ({
  todos,
  todoPostIsLoading,
  onDelete,
  handleUpdateTitle: handleUpdateTitle,
  handleCompleteErrors,
  handleUpdateComplete,
  handleCountActiveTodos,
}) => {
  const [edit, setEdit] = useState<true | false>(false);
  const [editId, setEditId] = useState(-1);

  const [currentTitle, setCurrentTitle] = useState('');

  const onDoubleClickTitle = (todo: Todo) => {
    setEdit(true);
    setCurrentTitle(todo.title);
    setEditId(todo.id);
  };

  const handleUpdatePost = (todo: Todo) => {
    if (currentTitle === '') {
      handleUpdateTitle(todo, '');
      onDelete(todo.id);
    } else {
      handleUpdateTitle(todo, currentTitle);
    }

    setEdit(false);
  };

  const handleChangeTitle = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentTitle(e.target.value);
  };

  return (
    <section className="todoapp__main" data-cy="TodoList">
      {todos?.map(todo => (
        <div
          key={todo.id}
          data-cy="Todo"
          className={cn('todo', {
            'todo completed': todo.completed,
          })}
        >
          <label className="todo__status-label">
            <input
              data-cy="TodoStatus"
              type="checkbox"
              className="todo__status"
              checked={todo.completed}
              onChange={e => {
                handleCountActiveTodos(e.target.checked);
                updateTodos({ completed: e.target.checked }, todo.id)
                  .then(todoServer => {
                    handleUpdateComplete(todoServer);
                  })
                  .catch(() => {
                    handleCompleteErrors();
                  });
              }}
            />
          </label>

          {edit && editId === todo.id ? (
            <form>
              <input
                data-cy="TodoTitleField"
                type="text"
                className="todo__title-field"
                placeholder="Empty todo will be deleted"
                value={currentTitle}
                onChange={handleChangeTitle}
                onBlur={() => handleUpdatePost(todo)}
                onKeyUp={e => {
                  if (e.key === 'Enter') {
                    handleUpdatePost(todo);
                  }
                }}
              />
            </form>
          ) : (
            <>
              <span
                data-cy="TodoTitle"
                className="todo__title"
                onDoubleClick={() => {
                  onDoubleClickTitle(todo);
                }}
              >
                {todo.title}
              </span>

              <button //delete by button
                type="button"
                className="todo__remove"
                data-cy="TodoDelete"
                onClick={() => onDelete(todo.id)}
              >
                ×
              </button>
            </>
          )}

          <div
            data-cy="TodoLoader"
            className={cn('modal overlay', {
              'is-active':
                (todoPostIsLoading && todo.id === 0) ||
                (todoPostIsLoading && todo.id === editId),
            })}
          >
            <div className="modal-background has-background-white-ter" />
            <div className="loader" />
          </div>
        </div>
      ))}
    </section>
  );
};
