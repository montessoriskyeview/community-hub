import { useEffect } from 'react';
import { FormActionButton } from './FormActionButton';
import { PhoneContact } from './PhoneContact';

export const MobileHeroCTA = () => {
  useEffect(() => {
    const query = window.matchMedia?.('(max-width: 899px)');
    const apply = () => {
      document.body.style.paddingBottom = !query || query.matches ? '96px' : '';
    };
    apply();
    query?.addEventListener('change', apply);
    return () => {
      query?.removeEventListener('change', apply);
      document.body.style.paddingBottom = '';
    };
  }, []);

  return (
    <>
      <style>
        {`@media (min-width: 900px) { .mobile-hero-cta { display: none !important; } }`}
      </style>
      <div
        className="mobile-hero-cta"
        style={{
          position: 'fixed',
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1500,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 12,
          padding: '12px 16px',
          background: 'var(--white)',
          borderTop: '1px solid #D1D5DB',
        }}
      >
        <FormActionButton to="/tour" sx={{ width: '100%' }}>
          Book a tour
        </FormActionButton>
        <PhoneContact
          variant="button"
          sx={{
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
            padding: '6px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          Call/text
        </PhoneContact>
      </div>
    </>
  );
};
