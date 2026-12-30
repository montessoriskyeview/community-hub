import type { LabelHTMLAttributes, ReactNode } from 'react';
import { FONT_PRIMARY } from './fonts';
import './ui.css';

interface ILabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  children: ReactNode;
}

export const Label = ({ children, className, ...props }: ILabelProps) => {
  const classes = ['ui-label', className].filter(Boolean).join(' ');

  return (
    <label
      {...props}
      className={classes}
      data-font="primary"
      style={{ fontFamily: FONT_PRIMARY, ...props.style }}
    >
      {children}
    </label>
  );
};

export default Label;
