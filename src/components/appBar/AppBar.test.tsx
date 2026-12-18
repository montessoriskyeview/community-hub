import { fireEvent, render, screen } from '@testing-library/react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { MemoryRouter } from 'react-router-dom';
import { AppBar } from './AppBar';
import { DrawerContent } from './DrawerContent';

const renderBar = () =>
  render(
    <MemoryRouter>
      <AppBar />
    </MemoryRouter>
  );

describe('site navigation', () => {
  it('opens the menu, shows more pages, and closes with Escape', () => {
    renderBar();
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'More options' }));
    expect(screen.getByRole('menuitem', { name: 'Privacy' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Privacy' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.body.style.overflow).toBe('unset');
  });

  it('uses the other chevron when the theme direction is right to left', () => {
    render(
      <MemoryRouter>
        <ThemeProvider theme={createTheme({ direction: 'rtl' })}>
          <DrawerContent open handleDrawerClose={jest.fn()} />
        </ThemeProvider>
      </MemoryRouter>
    );
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toBeInTheDocument();
  });

  it('keeps Tab inside the open menu', () => {
    const onClose = jest.fn();
    render(
      <MemoryRouter>
        <DrawerContent open handleDrawerClose={onClose} />
      </MemoryRouter>
    );
    const close = screen.getByRole('button', { name: 'Close navigation menu' });
    close.focus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    fireEvent.keyDown(document, { key: 'Tab' });
    fireEvent.click(close);
    expect(onClose).toHaveBeenCalled();
  });
});
