import { useState } from "react";

type Props = {
  onAdd: (title: string) => void;
};

export const Header: React.FC<Props> = ({ onAdd }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAdd(query.trim())
      .then(() => setQuery(''))
      .catch(() => {});
  };

  return (
    <header className="todoapp__header">
      {/* this button should have `active` class only if all todos are completed */}
      <button
        type="button"
        className="todoapp__toggle-all active"
        data-cy="ToggleAllButton"
      />

      {/* Add a todo on form submit */}
      <form onSubmit={handleSubmit}>
        <input
          data-cy="NewTodoField"
          type="text"
          className="todoapp__new-todo"
          placeholder="What needs to be done?"
          value={query}
          onChange={event => {
            setQuery(event.target.value);
          }}
        />
      </form>
    </header>
  );
};
