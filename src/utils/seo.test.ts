import { PHONE_INTERNATIONAL } from '../components/shared/contactUtils';
import {
  ageDescription,
  email,
  instagramUrl,
  homeHeroTitle,
  homeSearchParagraph,
  homeSeoDescription,
  homeSeoKeywords,
  homeSeoTitle,
  organizationName,
  organizationSeoDescription,
  searchTargets,
} from '../config/publicCopy';
import { locationContent } from '../i18n/pages/location';
import { philosophyContent } from '../i18n/pages/philosophy';
import { ROUTE_SEO_CONFIGS } from '../i18n/seo/routes';
import {
  addStructuredData,
  defaultSEO,
  generateBlogPostStructuredData,
  generateBreadcrumbStructuredData,
  generateFaqStructuredData,
  generateMetaDescription,
  generateOrganizationStructuredData,
  generateSlug,
  generateWebSiteStructuredData,
  optimizeImageSEO,
  removeStructuredData,
  updateSEO,
} from './seo';

const post = {
  title: 'A day on campus',
  excerpt: 'What a morning looks like.',
  author: { name: 'Hannah Olsen' },
  publishDate: '2026-12-01',
  slug: 'a-day-on-campus',
  featuredImage: '/images/blog/day.jpg',
};

describe('public SEO helpers', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
    document.title = '';
  });

  it('writes meta tags, then updates the same tags and a canonical URL', () => {
    updateSEO({
      title: 'Schedule & Contribution',
      description: 'Suggested donations for the co-op.',
      keywords: 'family contribution',
      canonicalUrl: 'https://montessoriskyeview.com/schedule',
      ogTitle: 'Schedule',
      ogDescription: 'Hours and suggested donations',
      ogImage: 'https://montessoriskyeview.com/custom.png',
      ogImageAlt: 'Campus',
      ogUpdatedTime: '2026-12-01',
      ogLogo: 'https://montessoriskyeview.com/logo.png',
      twitterCard: 'summary',
      twitterTitle: 'Schedule',
      twitterDescription: 'Hours',
    });
    updateSEO({ title: 'Schedule updated', description: defaultSEO.description });

    expect(document.title).toBe('Schedule updated');
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(
      defaultSEO.description
    );
    expect(document.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://montessoriskyeview.com/schedule'
    );
    expect(document.querySelector('meta[property="og:image"]')?.getAttribute('content')).toBe(
      'https://montessoriskyeview.com/og-image.webp'
    );
  });

  it('builds article and organization structured data', () => {
    const article = generateBlogPostStructuredData(post);
    expect(article.headline).toBe(post.title);
    expect(article.image).toMatchObject({ url: post.featuredImage });
    const plain = generateBlogPostStructuredData({ ...post, featuredImage: undefined });
    expect(plain.image).toBeUndefined();

    const organization = generateOrganizationStructuredData();
    expect(organization.name).toBe(organizationName);
    expect(organization.description).toBe(organizationSeoDescription);
    expect(organization.areaServed).toEqual([
      { '@type': 'City', name: 'Las Vegas' },
      { '@type': 'City', name: 'North Las Vegas' },
      { '@type': 'Place', name: 'Northwest Las Vegas' },
      { '@type': 'Place', name: 'Skye Canyon' },
    ]);
    expect(organization.telephone).toBe(PHONE_INTERNATIONAL);
    expect(organization.email).toBe(email);
    expect(organization.sameAs).toEqual([instagramUrl]);
    expect(organization.ageRange).toBe(ageDescription);

    addStructuredData(article);
    addStructuredData(organization);
    expect(document.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(2);
    removeStructuredData();
    expect(document.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(0);
  });

  it('builds website, breadcrumb, and FAQ structured data', () => {
    const site = generateWebSiteStructuredData();
    expect(site['@type']).toBe('WebSite');
    expect(site.publisher['@id']).toBe(generateOrganizationStructuredData()['@id']);

    const trail = generateBreadcrumbStructuredData([
      { name: 'Home', path: '/' },
      { name: 'Schedule', path: '/schedule' },
    ]);
    expect(trail.itemListElement[1]).toEqual({
      '@type': 'ListItem',
      position: 2,
      name: 'Schedule',
      item: 'https://montessoriskyeview.com/schedule',
    });

    const faq = generateFaqStructuredData([{ question: 'Who?', answer: 'Families.' }]);
    expect(faq.mainEntity[0].acceptedAnswer.text).toBe('Families.');
  });

  it('makes a slug, a short description, and image attributes', () => {
    expect(generateSlug('Farm Animal Time!')).toBe('farm-animal-time');
    expect(generateMetaDescription('Short note.')).toBe('Short note.');
    const long = `${'word '.repeat(80)}end`;
    expect(generateMetaDescription(long, 40).endsWith('...')).toBe(true);
    expect(generateMetaDescription('abcdefghij', 5)).toBe('abcde...');
    expect(generateMetaDescription('<p>Hello <strong>there</strong> friend</p>', 80)).toBe(
      'Hello there friend'
    );
    expect(optimizeImageSEO('/logo.webp', 'Montessori Skye View')).toEqual({
      src: '/logo.webp',
      alt: 'Montessori Skye View',
      title: 'Montessori Skye View',
      loading: 'lazy',
    });
    expect(optimizeImageSEO('/logo.webp', 'Logo', 'Campus logo').title).toBe('Campus logo');
  });

  it('names each target search in a title or on the page', () => {
    const corpus = [
      homeSeoTitle,
      homeSeoDescription,
      homeHeroTitle,
      homeSearchParagraph,
      ROUTE_SEO_CONFIGS.home.title,
      ROUTE_SEO_CONFIGS.home.description,
      ROUTE_SEO_CONFIGS.location.title,
      ROUTE_SEO_CONFIGS.location.description,
      locationContent.heroTitle,
      locationContent.heroDescription,
      ROUTE_SEO_CONFIGS.philosophy.title,
      ROUTE_SEO_CONFIGS.philosophy.description,
      philosophyContent.educationTitle,
      philosophyContent.educationLead,
      ROUTE_SEO_CONFIGS.faq.title,
      ROUTE_SEO_CONFIGS.faq.description,
    ]
      .join(' ')
      .toLowerCase();

    expect(homeSeoKeywords.split(', ')).toEqual([...searchTargets]);
    expect(homeHeroTitle).toBe('A Place to Learn, Grow & Belong.');
    expect(corpus).toMatch(/montessori school in skye canyon/);
    expect(corpus).toMatch(/homeschool cooperative in northwest las vegas/);
    expect(corpus).toMatch(/alternative education in las vegas/);
    expect(corpus).toMatch(/montessori education in las vegas/);
    expect(corpus).toMatch(/homeschool group in north las vegas/);
    expect(homeSeoKeywords.toLowerCase()).toMatch(/private schools las vegas/);
    expect(homeSeoKeywords.toLowerCase()).toMatch(/homeschool group las vegas/);
  });
});
