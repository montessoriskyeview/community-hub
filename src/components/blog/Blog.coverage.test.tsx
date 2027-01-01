import { fireEvent, render, screen } from '@testing-library/react';
import { clearMockAnalytics, getMockAnalytics } from '../../utils/analytics';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom';
import BlogList from './BlogList';
import BlogPage from './BlogPage';
import BlogPost, { IBlogPost } from './BlogPost';
import BlogPostPage from './BlogPostPage';
import {
  blogPosts,
  getBlogPostBySlug,
  getBlogPostsByCategory,
  getRecentBlogPosts,
} from '../../data/blogPosts';

function textByElementId(id: string): string | null {
  return document.getElementById(id)?.textContent ?? null;
}

const sample = (overrides: Partial<IBlogPost> = {}): IBlogPost => ({
  id: overrides.id ?? 'post-1',
  title: overrides.title ?? 'Campus morning',
  excerpt: overrides.excerpt ?? 'A quiet start to the day.',
  content: overrides.content ?? '<p>Children work with their hands.</p>',
  author: overrides.author ?? { name: 'Hannah Olsen', bio: 'Director and mother of four.' },
  publishDate: overrides.publishDate ?? '2026-12-01',
  readTime: overrides.readTime ?? 4,
  tags: overrides.tags ?? ['Co-op', 'Las Vegas', 'Montessori', 'Outdoors'],
  category: overrides.category ?? 'Campus Life',
  slug: overrides.slug ?? 'campus-morning',
  featuredImage: overrides.featuredImage,
});

const posts = [
  sample(),
  ...Array.from({ length: 9 }, (_, index) =>
    sample({
      id: `post-${index + 2}`,
      title: `Guide ${index + 2}`,
      excerpt: `Notes for families ${index + 2}`,
      slug: `guide-${index + 2}`,
      category: index === 0 ? 'Parent Resources' : 'Campus Life',
      tags: ['Co-op'],
      featuredImage: index === 0 ? '/images/blog/guide.jpg' : undefined,
      author: { name: 'A Guide' },
    })
  ),
];

describe('blog list', () => {
  it('filters by search and category, pages the results, and links to each post', () => {
    render(<BlogList posts={posts} />, { wrapper: MemoryRouter });

    expect(screen.getByText('Showing 10 of 10 articles')).toBeInTheDocument();
    expect(screen.getAllByText('No Image').length).toBeGreaterThan(0);
    expect(screen.getByText('+1')).toBeInTheDocument();
    expect(screen.getAllByText('Dec 1, 2026').length).toBeGreaterThan(0);

    fireEvent.change(screen.getByPlaceholderText('Search articles...'), {
      target: { value: 'quiet start' },
    });
    expect(screen.getByText('Showing 1 of 10 articles')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Campus morning' })).toHaveAttribute(
      'href',
      '/blog/campus-morning'
    );

    fireEvent.change(screen.getByPlaceholderText('Search articles...'), {
      target: { value: 'no such article' },
    });
    expect(screen.getByText('No articles found')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Clear Filters' }));
    expect(screen.getByText('Showing 10 of 10 articles')).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: 'Parent Resources' }));
    expect(screen.getByText('Showing 1 of 10 articles')).toBeInTheDocument();
    expect(screen.getByText('Guide 2')).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByRole('combobox'));
    fireEvent.click(screen.getByRole('option', { name: 'All Categories' }));
    fireEvent.click(screen.getByRole('button', { name: 'Go to page 2' }));
    expect(screen.getByText('Guide 10')).toBeInTheDocument();
  });

  it('shows placeholders while articles load', () => {
    render(<BlogList posts={posts} loading />, { wrapper: MemoryRouter });
    expect(screen.queryByText('Campus morning')).not.toBeInTheDocument();
    expect(screen.getByText('Showing 10 of 10 articles')).toBeInTheDocument();
  });
});

describe('blog post', () => {
  it('renders the article, the author, and a post without breadcrumbs or a photo', () => {
    const { rerender } = render(
      <BlogPost post={sample({ featuredImage: '/images/blog/day.jpg' })} />,
      { wrapper: MemoryRouter }
    );
    expect(screen.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog');
    expect(screen.getByRole('img', { name: 'Campus morning' })).toHaveAttribute(
      'src',
      '/images/blog/day.jpg'
    );
    expect(screen.getByText('Director and mother of four.')).toBeInTheDocument();

    rerender(
      <BlogPost
        post={sample({
          featuredImage: undefined,
          author: { name: 'Hannah Olsen' },
          content: '<p>Plain note.</p>',
        })}
        showBreadcrumbs={false}
      />
    );
    expect(screen.queryByRole('link', { name: 'Blog' })).not.toBeInTheDocument();
    expect(screen.getByText('Plain note.')).toBeInTheDocument();
  });

  it('tracks a Book a tour link in the article body', () => {
    clearMockAnalytics();
    render(
      <BlogPost
        post={sample({
          content: '<p>Come see a morning. <a href="/tour">Book a tour</a>.</p>',
        })}
      />,
      { wrapper: MemoryRouter }
    );

    fireEvent.click(screen.getByRole('link', { name: 'Book a tour' }));
    expect(getMockAnalytics()?.getEvents()).toEqual([
      {
        event: 'select_content',
        content_type: 'cta',
        cta_name: 'book_tour',
        cta_location: 'blog',
        destination: '/tour',
      },
    ]);
  });
});

const ArticleProbe = () => {
  const { slug } = useParams();
  return <div>Opened {slug}</div>;
};

describe('blog pages', () => {
  it('opens a post from the list', () => {
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/blog']}>
          <Routes>
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/blog/:slug" element={<ArticleProbe />} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    fireEvent.click(screen.getAllByRole('link', { name: blogPosts[0].title })[0]);
    expect(screen.getByText(`Opened ${blogPosts[0].slug}`)).toBeInTheDocument();
  });

  it('writes structured data for a known article and a way back when the slug is missing', () => {
    const slug = blogPosts[0].slug;
    const view = render(
      <HelmetProvider>
        <MemoryRouter initialEntries={[`/blog/${slug}`]}>
          <Routes>
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/blog" element={<div>Blog index</div>} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );

    expect(screen.getByRole('heading', { name: blogPosts[0].title })).toBeInTheDocument();
    expect(textByElementId('blog-post-structured-data')).toContain(blogPosts[0].title);
    fireEvent.click(screen.getByRole('link', { name: /Back to Blog/ }));
    expect(screen.getByText('Blog index')).toBeInTheDocument();
    expect(textByElementId('blog-post-structured-data')).toBeNull();

    view.unmount();
    render(
      <HelmetProvider>
        <MemoryRouter initialEntries={['/blog/missing-article']}>
          <Routes>
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/blog" element={<div>Blog index</div>} />
          </Routes>
        </MemoryRouter>
      </HelmetProvider>
    );
    expect(screen.getByRole('heading', { name: 'Blog Post Not Found' })).toBeInTheDocument();
    expect(textByElementId('blog-post-structured-data')).toBeNull();
  });
});

describe('blog index links', () => {
  it('links every article from the first page of the index', () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <BlogPage />
        </MemoryRouter>
      </HelmetProvider>
    );
    const hrefs = screen.getAllByRole('link').map(link => link.getAttribute('href'));
    blogPosts.forEach(post => expect(hrefs).toContain(`/blog/${post.slug}`));
  });
});

describe('blog catalog', () => {
  it('finds a post by slug and category and keeps a title and excerpt on every article', () => {
    const first = blogPosts[0];
    expect(getBlogPostBySlug(first.slug)?.title).toBe(first.title);
    expect(getBlogPostBySlug('missing')).toBeUndefined();
    expect(getBlogPostsByCategory(first.category).every(post => post.category === first.category)).toBe(
      true
    );
    expect(getRecentBlogPosts(2)).toHaveLength(2);
    expect(getRecentBlogPosts()).toHaveLength(3);
    blogPosts.forEach(post => {
      expect(post.slug.length).toBeGreaterThan(0);
      expect(post.title.length).toBeGreaterThan(0);
      expect(post.excerpt.length).toBeGreaterThan(0);
    });
  });

  it('keeps a 2026 article for each priority search', () => {
    const corpus = blogPosts
      .filter(post => post.publishDate.startsWith('2026'))
      .map(post => `${post.title} ${post.excerpt} ${post.content}`)
      .join(' ')
      .toLowerCase();
    const dates = blogPosts.map(post => post.publishDate);

    expect(dates[0]).toBe('2026-12-18');
    [
      '2026-01-20',
      '2026-02-17',
      '2026-03-17',
      '2026-04-21',
      '2026-05-19',
      '2026-06-16',
      '2026-08-18',
      '2026-12-09',
    ].forEach(date => expect(dates).toContain(date));
    expect(corpus).toMatch(/montessori homeschool cooperative in las vegas/);
    expect(corpus).toMatch(/montessori school in skye canyon/);
    expect(corpus).toMatch(/homeschool cooperative in northwest las vegas/);
    expect(corpus).toMatch(/alternative education in las vegas/);
    expect(corpus).toMatch(/montessori education in las vegas/);
    expect(corpus).toMatch(/private schools in las vegas/);
    expect(corpus).toMatch(/homeschool group in las vegas/);
    expect(corpus).toMatch(/homeschool group in north las vegas/);
    expect(corpus).not.toMatch(/\b(tuition|fee|billing|pricing|refund)\b/);
  });

  it('keeps a 2024 and a 2025 article for each priority search, in every month', () => {
    const phrases = [
      /montessori homeschool cooperative in las vegas/,
      /montessori school in skye canyon/,
      /homeschool cooperative in northwest las vegas/,
      /alternative education in las vegas/,
      /montessori education in las vegas/,
      /private schools in las vegas/,
      /homeschool group in las vegas/,
      /homeschool group in north las vegas/,
    ];

    ['2024', '2025'].forEach(year => {
      const corpus = blogPosts
        .filter(post => post.publishDate.startsWith(year))
        .map(post => `${post.title} ${post.excerpt} ${post.content}`)
        .join(' ')
        .toLowerCase();
      phrases.forEach(phrase => expect(corpus).toMatch(phrase));
      expect(corpus).not.toMatch(/\b(tuition|fee|billing|pricing|refund)\b/);
      for (let month = 1; month <= 12; month += 1) {
        const prefix = `${year}-${String(month).padStart(2, '0')}`;
        expect(blogPosts.some(post => post.publishDate.startsWith(prefix))).toBe(true);
      }
    });
  });
});
