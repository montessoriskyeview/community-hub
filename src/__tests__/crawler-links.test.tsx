import React from 'react';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import App from '../App';
import { PUBLIC_ROUTES } from '../config/siteRoutes';
import { blogPosts } from '../data/blogPosts';
import { fetchBoard, fetchLeaderboard, fetchReview, fetchStorage } from '../teach/api';

jest.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

jest.mock('three', () => ({
  ...jest.requireActual('three'),
  WebGLRenderer: jest.fn().mockImplementation(() => ({
    setSize: jest.fn(),
    render: jest.fn(),
    dispose: jest.fn(),
  })),
}));

jest.mock('../views/Chess/ChessPage', () => ({
  ChessPage: () => <div>Openings practice</div>,
}));

jest.mock('../teach/api', () => ({
  fetchBoard: jest.fn(() =>
    Promise.resolve({
      weekStart: '2026-12-14',
      days: [],
      prevWeek: null,
      nextWeek: null,
      coverage: [],
      requests: [],
      leaderboard: [],
      mine: null,
    })
  ),
  fetchLeaderboard: jest.fn(() => Promise.resolve({ leaderboard: [] })),
  submitSignup: jest.fn(),
  submitScreening: jest.fn(),
  cancelSignup: jest.fn(),
  fetchReview: jest.fn(() =>
    Promise.resolve({ weekStart: '2026-12-14', claims: [], earlierPending: [] })
  ),
  submitReview: jest.fn(),
  fetchStorage: jest.fn(() => Promise.resolve({ objects: [], totalBytes: 0 })),
}));

const visit = async (path: string) => {
  window.history.pushState({}, '', path);
  const view = render(<App />);
  await waitFor(
    () => {
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    },
    { timeout: 10000 }
  );
  return view;
};

const pageHrefs = (): string[] =>
  screen
    .queryAllByRole('link', { hidden: true })
    .map(link => link.getAttribute('href') ?? '')
    .filter(href => href.startsWith('/'));

describe('crawler links', () => {
  beforeEach(() => {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
      onchange: null,
    })) as typeof window.matchMedia;
    class Observer {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    window.ResizeObserver = Observer as unknown as typeof ResizeObserver;
    (fetchBoard as jest.Mock).mockImplementation(() =>
      Promise.resolve({
        weekStart: '2026-12-14',
        days: [],
        prevWeek: null,
        nextWeek: null,
        coverage: [],
        requests: [],
        leaderboard: [],
        mine: null,
      })
    );
    (fetchLeaderboard as jest.Mock).mockImplementation(() =>
      Promise.resolve({ leaderboard: [] })
    );
    (fetchReview as jest.Mock).mockImplementation(() =>
      Promise.resolve({ weekStart: '2026-12-14', claims: [], earlierPending: [] })
    );
    (fetchStorage as jest.Mock).mockImplementation(() =>
      Promise.resolve({ objects: [], totalBytes: 0 })
    );
  });

  afterEach(() => {
    cleanup();
  });

  it('gives Schedule and Contribution and the FAQ the related-pages links crawlers follow', async () => {
    const schedule = await visit('/schedule');
    expect(screen.getByRole('heading', { level: 1, name: 'Schedule & Contribution' })).toBeInTheDocument();
    const scheduleRelated = screen.getByRole('navigation', { name: 'Related pages' });
    expect(within(scheduleRelated).getByRole('link', { name: 'Full-time' })).toHaveAttribute(
      'href',
      '/schedule/full-time'
    );
    expect(within(scheduleRelated).getByRole('link', { name: 'Part-time' })).toHaveAttribute(
      'href',
      '/schedule/part-time'
    );
    schedule.unmount();

    const faq = await visit('/faq');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Frequently asked questions' })
    ).toBeInTheDocument();
    const faqRelated = screen.getByRole('navigation', { name: 'Related pages' });
    expect(within(faqRelated).getByRole('link', { name: 'Schedule & Contribution' })).toHaveAttribute(
      'href',
      '/schedule'
    );
    expect(within(faqRelated).getByRole('link', { name: 'Location' })).toHaveAttribute(
      'href',
      '/location'
    );
    faq.unmount();
  }, 30000);

  it('puts related-pages links on every public page so crawlers can follow them', async () => {
    const paths = [
      ...PUBLIC_ROUTES.map(route => route.path),
      `/blog/${blogPosts[0].slug}`,
    ];

    for (const path of paths) {
      const view = await visit(path);
      expect(screen.getByRole('navigation', { name: 'Related pages' })).toBeInTheDocument();
      view.unmount();
    }
  }, 30000);

  it('links every public page from crawlable HTML, not only from the sitemap', async () => {
    const found = new Set<string>();
    const paths = [
      ...PUBLIC_ROUTES.map(route => route.path),
      `/blog/${blogPosts[0].slug}`,
    ];

    for (const path of paths) {
      const view = await visit(path);
      pageHrefs().forEach(href => found.add(href.split('#')[0].split('?')[0]));
      view.unmount();
    }

    PUBLIC_ROUTES.forEach(route => {
      expect({ path: route.path, linked: found.has(route.path) }).toEqual({
        path: route.path,
        linked: true,
      });
    });
    expect(found.has(`/blog/${blogPosts[0].slug}`)).toBe(true);
  }, 30000);
});
