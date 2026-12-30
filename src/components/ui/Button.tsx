import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { FONT_PRIMARY } from './fonts';
import './ui.css';

type ButtonVariant = 'contained' | 'outlined' | 'text';

interface IButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant;
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  contained: '',
  outlined: 'ui-button-outlined',
  text: 'ui-button-text',
};

export const Button = ({
  children,
  variant = 'contained',
  className,
  type = 'button',
  ...props
}: IButtonProps) => {
  const classes = ['ui-button', VARIANT_CLASS[variant], className]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...props}
      type={type}
      className={classes}
      data-font="primary"
      style={{ fontFamily: FONT_PRIMARY, ...props.style }}
    >
      {children}
    </button>
  );
};

export default Button;
