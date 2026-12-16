import { KeyboardEvent, MutableRefObject, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  TOUR_CONFIRM_EDIT,
  TOUR_CONFIRM_LEAD,
  TOUR_CONFIRM_SEND,
  TOUR_CONFIRM_SENDING,
  TOUR_CONFIRM_TITLE,
} from '../../tour/copy';
import styles from './tour-page.module.css';

interface ITourContactConfirmProps {
  phone: string;
  email: string;
  sending: boolean;
  restoreFocusRef: MutableRefObject<boolean>;
  onConfirm: () => void;
  onEdit: () => void;
}

/**
 * Asks the family to check the phone and email that will be sent with the tour request.
 * Focus stays inside the dialog until they edit those details or the request finishes.
 */
const TourContactConfirm = ({
  phone,
  email,
  sending,
  restoreFocusRef,
  onConfirm,
  onEdit,
}: ITourContactConfirmProps) => {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previous =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = document.getElementById('root');
    const previousOverflow = document.body.style.overflow;
    root?.setAttribute('inert', '');
    root?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    return () => {
      root?.removeAttribute('inert');
      root?.removeAttribute('aria-hidden');
      document.body.style.overflow = previousOverflow;
      if (restoreFocusRef.current && previous?.isConnected) {
        previous.focus();
      }
    };
  }, [restoreFocusRef]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      if (!sending) {
        onEdit();
      }
      return;
    }
    if (event.key !== 'Tab') {
      return;
    }
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }
    const focusable = Array.from(
      dialog.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
    );
    if (focusable.length === 0) {
      event.preventDefault();
      dialog.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || active === dialog || !dialog.contains(active)) {
        event.preventDefault();
        last.focus();
      }
      return;
    }
    if (active === last || active === dialog || !dialog.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <div className={styles['tour-confirm-layer']}>
      <div
        className={styles['tour-confirm-backdrop']}
        data-testid="tour-confirm-backdrop"
        onClick={() => {
          if (!sending) {
            onEdit();
          }
        }}
      />
      <div
        ref={dialogRef}
        className={styles['tour-confirm']}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-confirm-title"
        aria-describedby="tour-confirm-lead"
        aria-busy={sending || undefined}
        tabIndex={-1}
        data-testid="tour-contact-confirm"
        onKeyDown={onKeyDown}
      >
        <h2 id="tour-confirm-title" className={styles['tour-subheading']} tabIndex={-1}>
          {TOUR_CONFIRM_TITLE}
        </h2>
        <p id="tour-confirm-lead" className={styles['tour-copy']}>
          {TOUR_CONFIRM_LEAD}
        </p>
        <dl className={styles['tour-confirm-list']}>
          <div className={styles['tour-confirm-detail']}>
            <dt className={styles['tour-confirm-label']}>Phone</dt>
            <dd className={styles['tour-confirm-value']}>{phone}</dd>
          </div>
          <div className={styles['tour-confirm-detail']}>
            <dt className={styles['tour-confirm-label']}>Email</dt>
            <dd className={styles['tour-confirm-value']}>{email}</dd>
          </div>
        </dl>
        <div className={styles['tour-sr-only']} role="status">
          {sending ? TOUR_CONFIRM_SENDING : ''}
        </div>
        <div className={styles['tour-confirm-actions']}>
          <button
            type="button"
            className={styles['tour-confirm-edit']}
            onClick={onEdit}
            disabled={sending}
          >
            {TOUR_CONFIRM_EDIT}
          </button>
          <button
            type="button"
            className={styles['tour-button']}
            onClick={onConfirm}
            disabled={sending}
          >
            {sending ? TOUR_CONFIRM_SENDING : TOUR_CONFIRM_SEND}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default TourContactConfirm;
