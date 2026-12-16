import React from 'react';
import { Link, Typography } from '@mui/material';
import { School as SchoolIcon } from '@mui/icons-material';
import { trackEvent } from '../../utils/performance';
import { DEFAULT_CONVERSION_ID } from '../../i18n/entities/enrollments';

interface IEnrollmentButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'dark';
  sx?: any;
  conversionId?: string;
}

const trackEnrollmentConversion = (
  conversionId: string = DEFAULT_CONVERSION_ID
) => {
  trackEvent('conversion', {
    send_to: conversionId,
  });
};

export const EnrollmentButton = ({
  href,
  children,
  variant = 'primary',
  sx = {},
  conversionId,
}: IEnrollmentButtonProps) => {
  const baseStyles = {
    cursor: 'pointer',
    textDecoration: 'underline',
    fontWeight: 600,
    fontSize: '1rem',
    px: 1,
    py: 0.5,
    borderRadius: 'var(--radius-sm)',
    transition: 'background 0.2s, color 0.2s',
    color: { xs: 'var(--white)', md: 'var(--text-dark)' },
    '&:hover, &:focus': {
      background: 'var(--primary-green)',
      color: 'var(--white)',
      outline: '2px solid var(--primary-green)',
      textDecoration: 'none',
    },
  };

  const variantStyles: Record<
    NonNullable<IEnrollmentButtonProps['variant']>,
    any
  > = {
    primary: {
      color: { xs: 'var(--white)', md: 'var(--text-dark)' },
    },
    secondary: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: '#000000',
      backgroundColor: 'var(--white)',
      fontWeight: 700,
      textDecoration: 'none',
      border: '3px solid var(--primary-green)',
      marginBottom: 'var(--spacing-lg)',
      fontSize: 'var(--text-lg)',
      lineHeight: 1.2,
      textAlign: 'center',
      px: 'var(--spacing-lg)',
      py: 'var(--spacing-sm)',
      minHeight: 48,
      minWidth: 200,
      boxShadow: 'var(--shadow-md)',
      transition:
        'background-color 0.2s, color 0.2s, border-color 0.2s, box-shadow 0.2s, transform 0.2s',
      '&:hover, &:focus': {
        backgroundColor: 'var(--white)',
        color: '#000000',
        borderColor: 'var(--accent-teal)',
        outline: '3px solid var(--primary-green)',
        outlineOffset: '3px',
        textDecoration: 'none',
        boxShadow: '0 8px 24px rgba(5, 150, 105, 0.35)',
        transform: 'translateY(-2px)',
      },
      '@media (prefers-reduced-motion: reduce)': {
        transition: 'none',
        '&:hover, &:focus': {
          transform: 'none',
        },
      },
    },
    dark: {
      color: 'var(--black)',
    },
  };

  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      underline={variant === 'secondary' ? 'none' : 'always'}
      onClick={() => trackEnrollmentConversion(conversionId)}
      sx={{
        ...baseStyles,
        ...variantStyles[variant],
        ...sx,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--spacing-sm)',
        }}
      >
        <SchoolIcon />
        <Typography
          variant="body1"
          sx={{
            color: 'inherit',
            fontWeight: 'inherit',
            fontSize: 'inherit',
            lineHeight: 'inherit',
          }}
        >
          {children}
        </Typography>
      </div>
    </Link>
  );
};
