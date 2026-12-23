/** Shared layout tokens copied from the home page so public pages stay readable. */
export const pageCardStyle = {
  textAlign: 'left' as const,
  background: 'var(--color-background)',
  color: 'var(--color-text)',
  border: '1px solid var(--color-decorative-1)',
  boxShadow: 'none',
};

export const pageButtonSx = {
  minHeight: 44,
  padding: '16px 32px',
};

export const pageH1Sx = {
  fontSize: 'var(--text-4xl)',
  fontWeight: 700,
};

export const pageH2Sx = {
  fontSize: 'var(--text-3xl)',
  fontWeight: 700,
};

export const pageBodySx = {
  marginTop: 'var(--spacing-lg)',
  lineHeight: 1.5,
};
