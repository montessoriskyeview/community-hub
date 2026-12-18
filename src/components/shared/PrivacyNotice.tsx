import { Link as RouterLink } from 'react-router-dom';
import { PRIVACY_ROUTE, privacyFormNotice } from '../../config/privacyPolicy';
import styles from './privacy-notice.module.css';

interface IPrivacyNoticeProps {
  /** Light text for the dark contact panel. */
  onDark?: boolean;
}

/** Short promise plus a link, placed on every form that asks for contact details. */
export const PrivacyNotice = ({ onDark = false }: IPrivacyNoticeProps) => (
  <div
    role="note"
    className={[
      styles['privacy-notice'],
      onDark ? styles['privacy-notice-on-dark'] : '',
    ]
      .filter(Boolean)
      .join(' ')}
  >
    <p className={styles['privacy-notice-copy']}>{privacyFormNotice}</p>
    <RouterLink className={styles['privacy-notice-link']} to={PRIVACY_ROUTE}>
      Privacy
    </RouterLink>
  </div>
);
