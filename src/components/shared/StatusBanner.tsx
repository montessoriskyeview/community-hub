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
      background: 'var(--cloud-white)',
      color: 'var(--text-dark)',
      borderBottom: '1px solid var(--medium-gray)',
      fontSize: '1rem',
      lineHeight: 1.5,
      textAlign: 'left',
    }}
  >
    {statusBanner}
  </p>
);
