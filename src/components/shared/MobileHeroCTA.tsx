import { useEffect } from 'react';
import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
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
          display: 'flex',
          gap: 12,
          padding: '12px 16px',
          background: 'var(--white)',
          borderTop: '1px solid #D1D5DB',
        }}
      >
        <Button
          component={RouterLink}
          to="/tour"
          variant="contained"
          sx={{ flex: 1, minHeight: 44, minWidth: 44 }}
        >
          Book a tour
        </Button>
        <PhoneContact variant="button">Call/text Hannah</PhoneContact>
      </div>
    </>
  );
};
