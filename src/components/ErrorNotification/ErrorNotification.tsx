import classNames from 'classnames';
import { memo } from 'react';

type Props = {
  errorText: string;
  setErrorText: (erorr: string) => void;
};

export const ErrorNotification = memo(function ErrorNotification(props: Props) {
  return (
    <div
      data-cy="ErrorNotification"
      className={classNames(
        'notification is-danger is-light has-text-weight-normal',
        { hidden: props.errorText.length === 0 },
      )}
    >
      <button
        data-cy="HideErrorButton"
        type="button"
        onClick={() => props.setErrorText('')}
        className="delete"
      />
      {/* show only one message at a time */}
      {/* Unable to load todos
      <br />
      Title should not be empty
      <br />
      Unable to add a todo
      <br />
      Unable to delete a todo
      <br />
      Unable to update a todo */}
      {props.errorText}
    </div>
  );
});
