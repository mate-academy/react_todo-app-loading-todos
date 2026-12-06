import React, { useEffect, useRef } from 'react';
import classNames from 'classnames';

type Props = {
  hasTodos: boolean;
  areAllCompleted: boolean;
};

export const Header: React.FC<Props> = ({ hasTodos, areAllCompleted }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <header className="todoapp__header">
      {hasTodos && (
        <button
          type="button"
          className={classNames('todoapp__toggle-all', {
            active: areAllCompleted,
          })}
          data-cy="ToggleAllButton"
          aria-label="Toggle all todos"
        />
      )}

      <form onSubmit={event => event.preventDefault()}>
        <input
          ref={inputRef}
          data-cy="NewTodoField"
          type="text"
          className="todoapp__new-todo"
          placeholder="What needs to be done?"
        />
      </form>
    </header>
  );
};
