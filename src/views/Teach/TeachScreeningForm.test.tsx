import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { privacyFormNotice } from '../../config/privacyPolicy';
import { teachAgeOptions, teachPageContent } from '../../i18n/pages/teach';
import { TeachScreeningForm } from './TeachScreeningForm';

describe('teaching interest form', () => {
  beforeEach(() => {
    localStorage.clear();
    class Observer {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    window.ResizeObserver = Observer as unknown as typeof ResizeObserver;
  });

  it('offers every age band and the privacy notice', () => {
    render(
      <MemoryRouter>
        <TeachScreeningForm />
      </MemoryRouter>
    );

    expect(screen.getByText(teachPageContent.agesLegend)).toBeInTheDocument();
    teachAgeOptions.forEach(option => {
      expect(screen.getByLabelText(option.label)).toBeInTheDocument();
    });
    expect(screen.getByText(privacyFormNotice)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });
});
