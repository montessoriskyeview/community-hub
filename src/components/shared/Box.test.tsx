import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import { Box } from './Box';

describe('box', () => {
  it('renders a div and forwards the ref', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Box ref={ref} data-testid="box">
        Hello
      </Box>
    );

    const box = screen.getByTestId('box');
    expect(box.tagName).toBe('DIV');
    expect(box).toHaveTextContent('Hello');
    expect(ref.current).toBe(box);
  });
});
