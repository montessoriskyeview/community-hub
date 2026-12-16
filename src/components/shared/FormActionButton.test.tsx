import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { render } from '../../utils/testUtils';
import { FormActionButton } from './FormActionButton';
import { FormActionScroll } from './FormActionScroll';

const BackButton = () => {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(-1)}>
      Back
    </button>
  );
};

const Harness = () => (
  <MemoryRouter initialEntries={['/']}>
    <FormActionScroll />
    <Routes>
      <Route
        path="/"
        element={
          <>
            <FormActionButton to="/tour">Book a tour</FormActionButton>
            <Link to="/faq">FAQ</Link>
            <Link to="/#marker">Programs</Link>
            <div id="marker">Programs section</div>
          </>
        }
      />
      <Route
        path="/tour"
        element={
          <>
            <h1>Tour form</h1>
            <BackButton />
          </>
        }
      />
      <Route path="/faq" element={<h1>Questions</h1>} />
    </Routes>
  </MemoryRouter>
);

describe('Form action buttons', () => {
  const matchMedia = window.matchMedia;

  beforeEach(() => {
    window.matchMedia = jest.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }));
  });

  afterEach(() => {
    window.matchMedia = matchMedia;
    jest.restoreAllMocks();
  });

  test('scrolls to the top when opening a form', async () => {
    const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    render(<Harness />);

    await userEvent.click(screen.getByRole('link', { name: 'Book a tour' }));

    expect(screen.getByRole('heading', { name: 'Tour form' })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'smooth' });
  });

  test('scrolls ordinary links to the top of the next page', async () => {
    const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    render(<Harness />);

    await userEvent.click(screen.getByRole('link', { name: 'FAQ' }));

    expect(await screen.findByRole('heading', { name: 'Questions' })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'smooth' });
  });

  test('scrolls a hash target into view', async () => {
    const scrollIntoView = jest.fn();
    window.HTMLElement.prototype.scrollIntoView = scrollIntoView;
    const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    render(<Harness />);

    await userEvent.click(screen.getByRole('link', { name: 'Programs' }));

    expect(screen.getByText('Programs section')).toBeInTheDocument();
    expect(scrollIntoView).toHaveBeenCalled();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  test('jumps to the top when reduced motion is requested', async () => {
    window.matchMedia = jest.fn().mockImplementation((query: string) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    }));
    const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    render(<Harness />);

    await userEvent.click(screen.getByRole('link', { name: 'Book a tour' }));

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'auto' });
  });

  test('keeps the restored scroll position when going back', async () => {
    const scrollTo = jest.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    render(<Harness />);

    await userEvent.click(screen.getByRole('link', { name: 'Book a tour' }));
    expect(scrollTo).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(await screen.findByRole('link', { name: 'Book a tour' })).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(1);
  });
});
