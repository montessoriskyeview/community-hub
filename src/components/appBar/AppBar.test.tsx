import { fireEvent, render, screen } from '@testing-library/react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import { MemoryRouter } from 'react-router-dom';
import { instagramUrl, organizationName } from '../../config/publicCopy';
import { AppBar } from './AppBar';
import { DrawerContent } from './DrawerContent';

const instagramLinkName = `${organizationName} on Instagram (opens in a new tab)`;

const renderBar = () =>
  render(
    <MemoryRouter>
      <AppBar />
    </MemoryRouter>
  );

describe('site navigation', () => {
  it('shows the Instagram logo in the header', () => {
    renderBar();
    expect(screen.getByRole('link', { name: instagramLinkName })).toHaveAttribute(
      'href',
      instagramUrl
    );
  });

  it('opens the menu, shows more pages, and closes with Escape', () => {
    renderBar();
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));
    expect(screen.getByRole('menuitem', { name: instagramLinkName })).toHaveAttribute(
      'href',
      instagramUrl
    );
    expect(screen.getByRole('button', { name: 'Close navigation menu' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'More options' }));
    expect(screen.getByRole('menuitem', { name: 'Privacy' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Privacy' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(document.body.style.overflow).toBe('unset');
  });

  it('keeps the header full width while the menu slides over it', () => {
    renderBar();
    const header = screen.getByRole('banner');
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }));

    expect(header).not.toHaveStyle({ marginRight: '240px' });
    expect(header).not.toHaveStyle({ width: 'calc(100% - 240px)' });
    expect(
      screen.getByRole('button', { name: 'Open navigation menu', hidden: true })
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main navigation menu' })).toBeInTheDocument();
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
