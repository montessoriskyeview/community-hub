import type { ReactNode, SelectHTMLAttributes } from 'react';
import { FONT_PRIMARY } from './fonts';
import './ui.css';

interface ISelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  children: ReactNode;
}

export const Select = ({
  children,
  className,
  style,
  ...props
}: ISelectProps) => {
  const classes = ['ui-select', className].filter(Boolean).join(' ');

  return (
    <select
      {...props}
      className={classes}
      data-font="primary"
      style={{ fontFamily: FONT_PRIMARY, ...style }}
    >
      {children}
    </select>
  );
};

export default Select;
