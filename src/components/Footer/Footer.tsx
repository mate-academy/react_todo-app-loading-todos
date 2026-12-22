import { memo } from 'react';
import { Filter } from '../Filter';
import { FilterValues } from '../../types/FilterValues';

type Props = {
  setFilterValue: (filterValue: FilterValues) => void;
  filterValue: FilterValues;
  todosCounter: number;
};

export const Footer = memo(function Footer({
  setFilterValue,
  filterValue,
  todosCounter,
}: Props) {
  return (
    <footer className="todoapp__footer" data-cy="Footer">
      <span className="todo-count" data-cy="TodosCounter">
        {todosCounter} items left
      </span>

      {/* Active link should have the 'selected' class */}
      <Filter setFilterValue={setFilterValue} filterValue={filterValue} />

      {/* this button should be disabled if there are no completed todos */}
      <button
        type="button"
        className="todoapp__clear-completed"
        data-cy="ClearCompletedButton"
      >
        Clear completed
      </button>
    </footer>
  );
});
