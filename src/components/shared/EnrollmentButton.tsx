import React from 'react';
import { Link, Typography } from '@mui/material';
import { School as SchoolIcon } from '@mui/icons-material';
import { trackEnrollmentSelect } from '../../utils/analytics';

interface IEnrollmentButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'dark';
  sx?: any;
  conversionId?: string;
  /** Period id, such as fall-2026. */
  itemId?: string;
  ctaLocation?: string;
}

export const EnrollmentButton = ({
  href,
  children,
  variant = 'primary',
  sx = {},
  conversionId,
  itemId = 'enrollment',
  ctaLocation = 'enrollment',
}: IEnrollmentButtonProps) => {
  const baseStyles = {
    cursor: 'pointer',
    textDecoration: 'underline',
    fontWeight: 700,
    fontFamily: 'var(--font-practical)',
    fontSize: '1rem',
    px: 1,
    py: 0.5,
    borderRadius: '4px',
    transition: 'background 0.2s, color 0.2s',
    color: 'var(--color-text)',
    '&:hover, &:focus': {
      background: 'transparent',
      color: 'var(--color-text)',
      outline: '3px solid var(--color-text)',
      textDecoration: 'underline',
    },
  };

  const variantStyles: Record<
    NonNullable<IEnrollmentButtonProps['variant']>,
    any
  > = {
    primary: {
      color: 'var(--color-text)',
    },
    secondary: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--color-text)',
      backgroundColor: 'var(--color-background)',
      fontWeight: 700,
      textDecoration: 'underline',
      border: '2px solid var(--color-text)',
      marginBottom: 'var(--spacing-lg)',
      fontSize: '1rem',
      lineHeight: 1.5,
      textAlign: 'center',
      px: 'var(--spacing-lg)',
      py: 'var(--spacing-sm)',
      minHeight: 48,
      minWidth: 200,
      boxShadow: 'none',
      transition:
        'background-color 0.2s, color 0.2s, border-color 0.2s, box-shadow 0.2s, transform 0.2s',
      '&:hover, &:focus': {
        backgroundColor: 'var(--color-background)',
        color: 'var(--color-text)',
        borderColor: 'var(--color-text)',
        outline: '3px solid var(--color-text)',
        outlineOffset: '3px',
        textDecoration: 'underline',
        boxShadow: 'none',
        transform: 'none',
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
      onClick={() =>
        trackEnrollmentSelect(itemId, ctaLocation, { conversionId })
      }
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
