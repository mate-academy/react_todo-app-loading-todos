import React, { useEffect, useRef, useState } from 'react';
import { Todo } from '../../types/Todo';
import cn from 'classnames';

type Props = {
  todo: Todo;
  isLoading: boolean;
  onDelete: (id: number) => Promise<boolean>;
  onRename: (todo: Todo, newTitle: string) => Promise<boolean>;
  onChange: (todo: Todo) => void;
};

export const TodoItem: React.FC<Props> = ({
  todo,
  isLoading,
  onDelete,
  onRename,
  onChange,
}) => {
  const { id, title, completed } = todo;

  const [isEditing, setIsEditing] = useState(false);
  const [newTitle, setNewTitle] = useState(title);
  const intRef = useRef<HTMLInputElement>(null);
  // чтобы Enter и blur не отправили два запроса подряд
  const isSavingRef = useRef(false);
  // чтобы после Esc (или закрытия формы) blur ничего не сохранял
  const isClosedRef = useRef(false);

  useEffect(() => {
    if (isEditing) {
      intRef.current?.focus();
    }
  }, [isEditing]);

  const handleStartEdit = () => {
    setNewTitle(title);
    isClosedRef.current = false;
    setIsEditing(true);
  };

  const closeForm = () => {
    isClosedRef.current = true;
    setIsEditing(false);
  };

  const handleSave = async () => {
    if (isSavingRef.current || isClosedRef.current) {
      return;
    }

    const trimmedTitle = newTitle.trim();

    if (trimmedTitle === title) {
      closeForm();

      return;
    }

    isSavingRef.current = true;

    // пустой title - удаляем, иначе - переименовываем
    const isSuccess = trimmedTitle
      ? await onRename(todo, trimmedTitle)
      : await onDelete(id);

    isSavingRef.current = false;

    // при ошибке форма остаётся открытой
    if (isSuccess) {
      closeForm();
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handleSave();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      setNewTitle(title);
      closeForm();
    }
  };

  return (
    <div data-cy="Todo" className={cn('todo', { completed })}>
      <label className="todo__status-label" aria-label="Toggle todo status">
        <input
          data-cy="TodoStatus"
          type="checkbox"
          className="todo__status"
          checked={completed}
          onChange={() => onChange(todo)}
        />
      </label>

      {isEditing ? (
        <form onSubmit={handleSubmit}>
          <input
            ref={intRef}
            data-cy="TodoTitleField"
            type="text"
            className="todo__title-field"
            placeholder="Empty todo will be deleted"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
          />
        </form>
      ) : (
        <>
          <span
            data-cy="TodoTitle"
            className="todo__title"
            onDoubleClick={handleStartEdit}
          >
            {title}
          </span>

          <button
            type="button"
            className="todo__remove"
            data-cy="TodoDelete"
            onClick={() => onDelete(id)}
          >
            ×
          </button>
        </>
      )}

      {/* overlay will cover the todo while it is being deleted or updated */}
      <div
        data-cy="TodoLoader"
        className={cn('modal overlay', { 'is-active': isLoading })}
      >
        <div className="modal-background has-background-white-ter" />
        <div className="loader" />
      </div>
    </div>
  );
};
