import { statusBanner } from '../../config/publicCopy';

/**
 * The one public status banner. Edit the sentence in publicCopy.ts.
 */
export const StatusBanner = () => (
  <p
    role="status"
    style={{
      margin: 0,
      padding: '24px',
      background: 'var(--color-background)',
      color: 'var(--color-text)',
      borderBottom: '1px solid var(--color-decorative-1)',
      fontFamily: 'var(--font-practical)',
      fontSize: '1rem',
      lineHeight: 1.5,
      textAlign: 'left',
    }}
  >
    {statusBanner}
  </p>
);
