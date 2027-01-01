import React from 'react';
import { cleanup, render, screen, waitFor, fireEvent } from '@testing-library/react';
import App from '../App';
import { instagramUrl } from '../config/publicCopy';
import { ROUTE_SEO_CONFIGS } from '../i18n/seo/routes';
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

function metaContent(attribute: 'name' | 'property', key: string): string | null {
  return document.querySelector(`meta[${attribute}="${key}"]`)?.getAttribute('content') ?? null;
}

function clearHeadMeta(): void {
  // Meta and canonical tags are appended to document.head, which Testing Library does not query.
  // eslint-disable-next-line testing-library/no-node-access
  document.head.querySelectorAll('meta, link[rel="canonical"]').forEach(node => {
    node.remove();
  });
}

const robots = () => metaContent('name', 'robots');

const description = () => metaContent('name', 'description');

function canonicalHref(): string | null {
  // Canonical tags are appended to document.head, which Testing Library does not query.
  return document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? null;
}

function jsonLdDocuments(): Array<Record<string, unknown>> {
  // Script tags are ignored by default text queries.
  return screen
    .getAllByText(
      (_content, element) => element?.getAttribute('type') === 'application/ld+json',
      { ignore: false }
    )
    .map(script => JSON.parse(script.textContent || '{}'));
}

const visit = async (path: string) => {
  window.history.pushState({}, '', path);
  const view = render(<App />);
  await waitFor(() => {
    expect(document.title.length).toBeGreaterThan(0);
  });
  return view;
};

describe('route SEO', () => {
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
    window.history.pushState({}, '', '/');
    clearHeadMeta();
  });

  it('uses the local title and description for each public SEO route', async () => {
    const routes: Array<[string, { title?: string; description?: string }]> = [
      ['/', ROUTE_SEO_CONFIGS.home],
      ['/location', ROUTE_SEO_CONFIGS.location],
      ['/donations', ROUTE_SEO_CONFIGS.donations],
      ['/schedule', ROUTE_SEO_CONFIGS.schedule],
      ['/schedule/full-time', ROUTE_SEO_CONFIGS.fullTimeLanding],
      ['/schedule/part-time', ROUTE_SEO_CONFIGS.partTimeLanding],
      ['/registration', ROUTE_SEO_CONFIGS.registration],
      ['/enrollments', ROUTE_SEO_CONFIGS.enrollments],
      ['/philosophy', ROUTE_SEO_CONFIGS.philosophy],
      ['/contact', ROUTE_SEO_CONFIGS.contact],
      ['/faq', ROUTE_SEO_CONFIGS.faq],
      ['/accessibility', ROUTE_SEO_CONFIGS.accessibility],
      ['/non-discrimination-policy', ROUTE_SEO_CONFIGS.nonDiscriminationPolicy],
      ['/privacy', ROUTE_SEO_CONFIGS.privacy],
      ['/review', ROUTE_SEO_CONFIGS.review],
      ['/parents', ROUTE_SEO_CONFIGS.parents],
      ['/staff-resources', ROUTE_SEO_CONFIGS.staffResources],
      ['/farm-animal-time', ROUTE_SEO_CONFIGS.farmAnimalTime],
      ['/giveaway', ROUTE_SEO_CONFIGS.giveaway],
      ['/family-business-partners', ROUTE_SEO_CONFIGS.familyBusinessPartners],
      ['/tour', ROUTE_SEO_CONFIGS.tour],
      ['/teachers', ROUTE_SEO_CONFIGS.teachers],
      ['/parent-involvement', ROUTE_SEO_CONFIGS.parentInvolvement],
    ];

    for (const [path, config] of routes) {
      const view = await visit(path);
      expect(document.title).toBe(config.title);
      expect(description()).toBe(config.description);
      expect(robots()).toBe('noindex, nofollow');
      view.unmount();
    }
  });

  it('sets canonical URLs for the home and tour routes', async () => {
    const home = await visit('/');
    expect(canonicalHref()).toBe('https://montessoriskyeview.com/');
    const organization = jsonLdDocuments().find(
      data => data['@type'] === 'EducationalOrganization'
    );
    expect(organization?.sameAs).toEqual([instagramUrl]);
    home.unmount();

    const tour = await visit('/tour');
    expect(canonicalHref()).toBe('https://montessoriskyeview.com/tour');
    tour.unmount();
  });

  it('keeps schedule SEO on the trailing-slash URL crawlers used to land on', async () => {
    const view = await visit('/schedule/');
    await waitFor(() => {
      expect(document.title).toBe(ROUTE_SEO_CONFIGS.schedule.title);
    });
    expect(description()).toBe(ROUTE_SEO_CONFIGS.schedule.description);
    expect(canonicalHref()).toBe('https://montessoriskyeview.com/schedule');
    view.unmount();
  });

  it('keeps teach, FAQ, registration, and teachers SEO on trailing-slash URLs', async () => {
    const teach = await visit('/teach/');
    await waitFor(() => {
      expect(document.title).toBe('Teach With Us | Montessori Skye View Cooperative');
    });
    expect(canonicalHref()).toBe('https://montessoriskyeview.com/teach');
    teach.unmount();

    const faq = await visit('/faq/');
    await waitFor(() => {
      expect(document.title).toBe(ROUTE_SEO_CONFIGS.faq.title);
    });
    expect(canonicalHref()).toBe('https://montessoriskyeview.com/faq');
    faq.unmount();

    const registration = await visit('/registration/');
    await waitFor(() => {
      expect(document.title).toBe(ROUTE_SEO_CONFIGS.registration.title);
    });
    expect(canonicalHref()).toBe('https://montessoriskyeview.com/registration');
    registration.unmount();

    const teachers = await visit('/teachers/');
    await waitFor(() => {
      expect(document.title).toBe(ROUTE_SEO_CONFIGS.teachers.title);
    });
    expect(canonicalHref()).toBe('https://montessoriskyeview.com/teachers');
    teachers.unmount();
  });

  it('keeps unknown URLs out of the index', async () => {
    const view = await visit('/this-page-does-not-exist-xyz');
    await waitFor(() => {
      expect(document.title).toBe(ROUTE_SEO_CONFIGS.notFound.title);
    });
    expect(robots()).toBe('noindex, nofollow');
    view.unmount();
  });

  it('sets the teach, hours, and blog titles, and keeps private practice out of the index', async () => {
    const teach = await visit('/teach');
    expect(document.title).toBe('Teach With Us | Montessori Skye View Cooperative');
    teach.unmount();

    const record = await visit('/teach/record');
    expect(document.title).toBe('Contribution hours | Montessori Skye View Cooperative');
    record.unmount();

    const blog = await visit('/blog');
    expect(document.title).toBe('Learning Insights & Resources | Montessori Skye View Cooperative');
    expect(description()).toMatch(/homeschool co-op/);
    blog.unmount();

    const review = await visit('/teach/review');
    expect(document.title).toBe('Review teaching requests');
    expect(robots()).toBe('noindex, nofollow');
    review.unmount();

    const storage = await visit('/teach/storage');
    expect(document.title).toBe('Signup storage');
    expect(robots()).toBe('noindex, nofollow');
    storage.unmount();

    const chess = await visit('/chess');
    expect(document.title).toBe('Openings practice');
    expect(robots()).toBe('noindex, nofollow');
    expect(screen.queryByRole('banner')).not.toBeInTheDocument();
    chess.unmount();

    const styleGuide = await visit('/style-guide');
    expect(document.title).toBe('Style guide');
    expect(robots()).toBe('noindex, nofollow');
    styleGuide.unmount();
  });

  it('describes a blog article and hides a missing one', async () => {
    const post = blogPosts[0];
    const article = await visit(`/blog/${post.slug}`);
    await waitFor(() => {
      expect(document.title).toBe(`${post.title} | Montessori Skye View Cooperative`);
    });
    expect(description()).toBe(post.excerpt);
    expect(metaContent('property', 'article:author')).toBe(post.author.name);
    expect(metaContent('property', 'og:type')).toBe('article');
    article.unmount();

    const missing = await visit('/blog/not-a-real-article');
    await waitFor(() => {
      expect(document.title).toBe('Blog Post Not Found | Montessori Skye View Cooperative');
    });
    expect(description()).toBe('That article is not on the Montessori Skye View Cooperative blog.');
    expect(robots()).toBe('noindex, nofollow');
    missing.unmount();
  });

  it('reveals and hides the skip link', async () => {
    const view = await visit('/');
    const skip = screen.getByRole('link', { name: 'Skip to main content' });
    fireEvent.focusIn(skip);
    // jsdom leaves `left` unchanged when the next value is `auto`.
    expect(skip.style.width).toBe('auto');
    expect(skip.style.height).toBe('auto');
    fireEvent.focusOut(skip);
    expect(skip.style.left).toBe('-10000px');
    expect(skip.style.width).toBe('1px');
    view.unmount();
  });
});
