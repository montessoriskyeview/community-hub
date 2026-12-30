import type { ReactNode } from 'react';
import { FONT_SECONDARY } from './fonts';
import './ui.css';

interface IDescriptionProps {
  children: ReactNode;
  className?: string;
  as?: 'p' | 'div' | 'span';
}

export const Description = ({
  children,
  className,
  as = 'p',
}: IDescriptionProps) => {
  const Tag = as;
  const classes = ['ui-description', className].filter(Boolean).join(' ');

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

export default Description;
