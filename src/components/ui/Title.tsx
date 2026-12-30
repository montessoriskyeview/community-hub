import type { ReactNode } from 'react';
import { FONT_SECONDARY } from './fonts';
import './ui.css';

type TitleLevel = 1 | 2 | 3 | 4 | 5 | 6;

interface ITitleProps {
  children: ReactNode;
  level?: TitleLevel;
  id?: string;
  className?: string;
}

const TITLE_TAGS = {
  1: 'h1',
  2: 'h2',
  3: 'h3',
  4: 'h4',
  5: 'h5',
  6: 'h6',
} as const;

export const Title = ({
  children,
  level = 2,
  id,
  className,
}: ITitleProps) => {
  const Tag = TITLE_TAGS[level];
  const classes = ['ui-title', `ui-title-${level}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <Tag
      id={id}
      className={classes}
      data-font="secondary"
      style={{ fontFamily: FONT_SECONDARY }}
    >
      {children}
    </Tag>
  );
};

export default Title;
