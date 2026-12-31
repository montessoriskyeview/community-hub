import React from 'react';
import { Link, Typography } from '@mui/material';
import { trackPhoneConversion } from '../../utils/analytics';
import { PHONE_LINK } from './contactUtils';

interface IPhoneContactProps {
  children?: React.ReactNode;
  variant?: 'button' | 'link' | 'text';
  sx?: any;
  className?: string;
  /** Where the link sits. The phone number is not sent. */
  ctaLocation?: string;
}

export const PhoneContact = ({
  children,
  variant = 'link',
  sx = {},
  className,
  ctaLocation,
}: IPhoneContactProps) => {
  const handleClick = () => {
    trackPhoneConversion(ctaLocation);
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
      outlineOffset: '2px'
    }
  };

  const variantStyles = {
    button: {
      padding: 'var(--spacing-md) var(--spacing-lg)',
      borderRadius: '4px',
      backgroundColor: 'var(--color-text)',
      color: 'var(--color-background)',
      display: 'inline-block',
      minHeight: '44px',
      minWidth: '200px',
      textAlign: 'center' as const,
      boxShadow: 'var(--shadow-md)',
      '&:hover, &:focus': {
        backgroundColor: 'var(--color-text)',
        textDecoration: 'underline',
        transform: 'none',
        boxShadow: 'none'
      }
    },
    link: {
      color: 'var(--color-text)',
      textDecoration: 'underline',
      '&:hover, &:focus': {
        color: 'var(--color-text)',
        textDecoration: 'underline',
        textDecorationThickness: '2px'
      }
    },
    text: {
      color: 'inherit',
      textDecoration: 'none',
      '&:hover, &:focus': {
        textDecoration: 'underline'
      }
    }
  };

  const content = (
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        textAlign: 'center'
      }}
    >
      <Typography
        component="span"
        variant='body1'
        style={{
          color: 'inherit',
          fontWeight: 700,
          margin: 0,
          textAlign: 'center',
          width: '100%',
          fontFamily: 'var(--font-primary)',
          fontSize: '1rem'
        }}
      >
        {children || '📞 Call Us'}
      </Typography>
    </span>
  );

  if (variant === 'button') {
    return (
      <Link
        href={PHONE_LINK}
        onClick={handleClick}
        sx={{
          ...baseStyles,
          ...variantStyles[variant],
          ...sx,
        }}
        className={className}
        aria-label="Call Skye View"
      >
        {content}
      </Link>
    );
  }

  return (
    <Link
      href={PHONE_LINK}
      onClick={handleClick}
      sx={{
        ...baseStyles,
        ...variantStyles[variant],
        ...sx,
      }}
      className={className}
      aria-label="Call Skye View"
    >
      {content}
    </Link>
  );
};
