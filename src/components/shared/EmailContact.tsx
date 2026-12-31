import React from 'react';
import { Link, Typography } from '@mui/material';
import { trackEmailConversion } from '../../utils/analytics';
import { createEmailLink } from './contactUtils';

interface IEmailContactProps {
  children?: React.ReactNode;
  variant?: 'button' | 'link' | 'text';
  sx?: any;
  className?: string;
  /** Where the link sits. The address is not sent. */
  ctaLocation?: string;
}

export const EmailContact = ({
  children,
  variant = 'link',
  sx = {},
  className,
  ctaLocation,
}: IEmailContactProps) => {
  const handleClick = () => {
    trackEmailConversion(ctaLocation);
  };

  const baseStyles = {
    cursor: 'pointer',
    textDecoration: 'none',
    fontWeight: 700,
    fontFamily: 'var(--font-primary)',
    transition: 'all 0.3s ease',
    '&:hover, &:focus': {
      textDecoration: 'underline',
      outline: '3px solid var(--color-text)',
      outlineOffset: '2px',
    },
  };

  const variantStyles = {
    button: {
      padding: 'var(--spacing-md) var(--spacing-lg)',
      borderRadius: '4px',
      backgroundColor: 'var(--color-text)',
      color: 'var(--color-background)',
      display: 'inline-block',
      minWidth: '200px',
      textAlign: 'center' as const,
      boxShadow: 'var(--shadow-md)',
      '&:hover, &:focus': {
        backgroundColor: 'var(--color-text)',
        textDecoration: 'underline',
        transform: 'none',
        boxShadow: 'none',
      },
    },
    link: {
      color: 'var(--color-text)',
      textDecoration: 'underline',
      '&:hover, &:focus': {
        color: 'var(--color-text)',
        textDecoration: 'underline',
        textDecorationThickness: '2px',
      },
    },
    text: {
      color: 'inherit',
      textDecoration: 'none',
      lineHeight: 1,
      '&:hover, &:focus': {
        textDecoration: 'underline',
      },
    },
  };

  const content = (
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--spacing-sm)',
      }}
    >
      <Typography
        component="span"
        variant="body1"
        style={{
          color: 'inherit',
          fontWeight: 700,
        }}
      >
        {children || '✉️ Email Us'}
      </Typography>
    </span>
  );

  if (variant === 'button') {
    return (
      <Link
        href={createEmailLink()}
        onClick={handleClick}
        sx={{
          ...baseStyles,
          ...variantStyles[variant],
          ...sx,
        }}
        className={className}
        aria-label="Email Skye View"
      >
        {content}
      </Link>
    );
  }

  return (
    <Link
      href={createEmailLink()}
      onClick={handleClick}
      sx={{
        ...baseStyles,
        ...variantStyles[variant],
        ...sx,
      }}
      className={className}
      aria-label="Email Skye View"
    >
      {content}
    </Link>
  );
};
