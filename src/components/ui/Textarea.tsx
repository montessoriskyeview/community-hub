import type { TextareaHTMLAttributes } from 'react';
import { FONT_PRIMARY } from './fonts';
import './ui.css';

interface ITextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {}

export const Textarea = ({ className, style, ...props }: ITextareaProps) => {
  const classes = ['ui-textarea', className].filter(Boolean).join(' ');

  return (
    <textarea
      {...props}
      className={classes}
      data-font="primary"
      style={{ fontFamily: FONT_PRIMARY, ...style }}
    />
  );
};

export default Textarea;
