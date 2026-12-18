import { fireEvent, render, screen } from '@testing-library/react';
import {
  TOUR_CONFIRM_EDIT,
  TOUR_CONFIRM_SEND,
  TOUR_CONFIRM_SENDING,
  TOUR_CONFIRM_TITLE,
} from '../../tour/copy';
import TourContactConfirm from './TourContactConfirm';

const renderConfirm = (sending = false, onEdit = jest.fn(), onConfirm = jest.fn()) => {
  const view = render(
    <TourContactConfirm
      phone="(760) 534-0671"
      email="nwlvmontessori@gmail.com"
      sending={sending}
      onConfirm={onConfirm}
      onEdit={onEdit}
    />
  );
  return { ...view, onEdit, onConfirm };
};

describe('tour contact confirmation', () => {
  it('keeps focus inside the dialog and edits from Escape or the backdrop', () => {
    const { onEdit, onConfirm } = renderConfirm();
    const dialog = screen.getByRole('dialog', { name: TOUR_CONFIRM_TITLE });
    expect(dialog).toHaveFocus();

    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(onEdit).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('tour-confirm-backdrop'));
    expect(onEdit).toHaveBeenCalledTimes(2);

    const edit = screen.getByRole('button', { name: TOUR_CONFIRM_EDIT });
    const send = screen.getByRole('button', { name: TOUR_CONFIRM_SEND });
    edit.focus();
    fireEvent.keyDown(dialog, { key: 'Tab', shiftKey: true });
    expect(send).toHaveFocus();
    fireEvent.keyDown(dialog, { key: 'Tab' });
    expect(edit).toHaveFocus();
    dialog.focus();
    fireEvent.keyDown(dialog, { key: 'Tab' });
    expect(edit).toHaveFocus();
    fireEvent.keyDown(dialog, { key: 'Enter' });
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('holds the dialog while the request is sending', () => {
    const { onEdit } = renderConfirm(true);
    const dialog = screen.getByRole('dialog', { name: TOUR_CONFIRM_TITLE });
    fireEvent.keyDown(dialog, { key: 'Escape' });
    fireEvent.click(screen.getByTestId('tour-confirm-backdrop'));
    expect(onEdit).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: TOUR_CONFIRM_SENDING })).toBeDisabled();

    fireEvent.keyDown(dialog, { key: 'Tab' });
    expect(dialog).toHaveFocus();
  });
});
