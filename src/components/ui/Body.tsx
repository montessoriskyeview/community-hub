import type { ReactNode } from 'react';
import { FONT_SECONDARY } from './fonts';
import './ui.css';

interface IBodyProps {
  children: ReactNode;
  className?: string;
  as?: 'p' | 'div' | 'span';
}

export const Body = ({ children, className, as = 'p' }: IBodyProps) => {
  const Tag = as;
  const classes = ['ui-body', className].filter(Boolean).join(' ');

  return (
    <Tag
      className={classes}
      data-font="secondary"
      style={{ fontFamily: FONT_SECONDARY }}
    >
      {children}
    </Tag>
  );
};

export default Body;
