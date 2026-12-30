import type { InputHTMLAttributes } from 'react';
import { FONT_PRIMARY } from './fonts';
import './ui.css';

interface ITextFieldProps extends InputHTMLAttributes<HTMLInputElement> {}

export const TextField = ({ className, style, ...props }: ITextFieldProps) => {
  const classes = ['ui-field', className].filter(Boolean).join(' ');

  return (
    <input
      {...props}
      className={classes}
      data-font="primary"
      style={{ fontFamily: FONT_PRIMARY, ...style }}
    />
  );
};

export default TextField;
