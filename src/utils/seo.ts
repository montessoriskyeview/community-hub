// SEO helpers. Public strings match src/config/publicCopy.ts.
import { PHONE_INTERNATIONAL } from '../components/shared/contactUtils';
import {
  ageDescription,
  email,
  instagramUrl,
  homeSeoDescription,
  homeSeoImageAlt,
  homeSeoKeywords,
  homeSeoTitle,
  organizationName,
  organizationSeoDescription,
} from '../config/publicCopy';

export interface ISEOMetadata {
  title: string;
  description: string;
  keywords: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  canonicalUrl?: string;
  ogImageAlt?: string;
  ogUpdatedTime?: string;
  ogLogo?: string;
}

export interface IStructuredData {
  '@context': string;
  '@type': string;
  [key: string]: any;
}

const SITE_URL = 'https://montessoriskyeview.com';

/** Shared id, so the site and its articles point at one organization. */
const ORGANIZATION_ID = `${SITE_URL}/#organization`;

// Default SEO metadata for the site
export const defaultSEO: ISEOMetadata = {
  title: homeSeoTitle,
  description: homeSeoDescription,
  keywords: homeSeoKeywords,
  ogType: 'website',
  twitterCard: 'summary_large_image',
};

// Update page title and meta tags
export const updateSEO = (metadata: Partial<ISEOMetadata>) => {
  const fullMetadata = { ...defaultSEO, ...metadata };

  // Update document title
  document.title = fullMetadata.title;

  // Update meta description
  let metaDescription = document.querySelector('meta[name="description"]');
  if (!metaDescription) {
    metaDescription = document.createElement('meta');
    metaDescription.setAttribute('name', 'description');
    document.head.appendChild(metaDescription);
  }
  metaDescription.setAttribute('content', fullMetadata.description);

  // Update meta keywords
  let metaKeywords = document.querySelector('meta[name="keywords"]');
  if (!metaKeywords) {
    metaKeywords = document.createElement('meta');
    metaKeywords.setAttribute('name', 'keywords');
    document.head.appendChild(metaKeywords);
  }
  metaKeywords.setAttribute('content', fullMetadata.keywords);

  // Update Open Graph tags
  updateOpenGraph(fullMetadata);

  // Update Twitter Card tags
  updateTwitterCard(fullMetadata);

  // Update canonical URL
  if (fullMetadata.canonicalUrl) {
    updateCanonicalUrl(fullMetadata.canonicalUrl);
  }
};

// Update Open Graph meta tags
const updateOpenGraph = (metadata: ISEOMetadata) => {
  const ogTags = [
    { property: 'og:title', content: metadata.ogTitle || metadata.title },
    {
      property: 'og:description',
      content: metadata.ogDescription || metadata.description,
    },
    { property: 'og:type', content: metadata.ogType || 'website' },
    {
      property: 'og:url',
      content: metadata.canonicalUrl || window.location.href,
    },
    { property: 'og:image:width', content: '1260' },
    { property: 'og:image:height', content: '628' },
    {
      property: 'og:image:alt',
      content:
        metadata.ogImageAlt || homeSeoImageAlt,
    },
    { property: 'og:image:type', content: 'image/png' },
    {
      property: 'og:updated_time',
      content: metadata.ogUpdatedTime || new Date().toISOString(),
    },
    {
      property: 'og:image',
      content:
        metadata.ogImage || 'https://montessoriskyeview.com/og-image.webp',
    },
    {
      property: 'og:logo',
      content:
        metadata.ogLogo || 'https://montessoriskyeview.com/og-image-icon.png',
    },
  ];

  ogTags.forEach(tag => {
    let metaTag = document.querySelector(`meta[property="${tag.property}"]`);
    if (!metaTag) {
      metaTag = document.createElement('meta');
      metaTag.setAttribute('property', tag.property);
      document.head.appendChild(metaTag);
    }
    metaTag.setAttribute('content', tag.content);
  });
};

// Update Twitter Card meta tags
const updateTwitterCard = (metadata: ISEOMetadata) => {
  const twitterTags = [
    {
      name: 'twitter:card',
      content: metadata.twitterCard || 'summary_large_image',
    },
    { name: 'twitter:title', content: metadata.twitterTitle || metadata.title },
    {
      name: 'twitter:description',
      content: metadata.twitterDescription || metadata.description,
    },
  ];

  twitterTags.forEach(tag => {
    let metaTag = document.querySelector(`meta[name="${tag.name}"]`);
    if (!metaTag) {
      metaTag = document.createElement('meta');
      metaTag.setAttribute('name', tag.name);
      document.head.appendChild(metaTag);
    }
    metaTag.setAttribute('content', tag.content);
  });
};

// Update canonical URL
const updateCanonicalUrl = (url: string) => {
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', url);
};

// Generate structured data for blog posts
export const generateBlogPostStructuredData = (post: any): IStructuredData => {
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    author: {
      '@type': 'Person',
      name: post.author.name,
    },
    datePublished: post.publishDate,
    dateModified: post.publishDate,
    publisher: {
      '@type': 'Organization',
      '@id': ORGANIZATION_ID,
      name: organizationName,
      logo: {
        '@type': 'ImageObject',
        url: 'https://montessoriskyeview.com/logo_192.webp',
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://montessoriskyeview.com/blog/${post.slug}`,
    },
    image: post.featuredImage
      ? {
          '@type': 'ImageObject',
          url: post.featuredImage,
        }
      : undefined,
  };
};

// Generate structured data for the organization
export const generateOrganizationStructuredData = (): IStructuredData => {
  return {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': ORGANIZATION_ID,
    name: organizationName,
    alternateName: ['Montessori Skye View', 'Skye View'],
    description: organizationSeoDescription,
    url: 'https://montessoriskyeview.com',
    logo: 'https://montessoriskyeview.com/logo_192.webp',
    image: 'https://montessoriskyeview.com/og-image.webp',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Las Vegas',
      addressRegion: 'NV',
      postalCode: '89149',
      addressCountry: 'US',
    },
    telephone: PHONE_INTERNATIONAL,
    email,
    sameAs: [instagramUrl],
    areaServed: [
      { '@type': 'City', name: 'Las Vegas' },
      { '@type': 'City', name: 'North Las Vegas' },
      { '@type': 'Place', name: 'Northwest Las Vegas' },
      { '@type': 'Place', name: 'Skye Canyon' },
    ],
    knowsAbout: [
      'Montessori education',
      'Homeschool cooperative',
      'Alternative education',
    ],
    serviceType: 'Montessori Education',
    ageRange: ageDescription,
  };
};

// Generate structured data for the website, on the homepage only
export const generateWebSiteStructuredData = (): IStructuredData => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: organizationName,
  url: `${SITE_URL}/`,
  description: homeSeoDescription,
  inLanguage: 'en-US',
  publisher: { '@id': ORGANIZATION_ID },
});

// Generate structured data for the trail from Home to a page
export const generateBreadcrumbStructuredData = (
  items: ReadonlyArray<{ name: string; path: string }>
): IStructuredData => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: `${SITE_URL}${item.path}`,
  })),
});

// Generate structured data for a page of questions. Answers must match the page.
export const generateFaqStructuredData = (
  items: ReadonlyArray<{ question: string; answer: string }>
): IStructuredData => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: items.map(item => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
});

// Add structured data to page
export const addStructuredData = (data: IStructuredData) => {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.text = JSON.stringify(data);
  document.head.appendChild(script);
};

// Remove existing structured data
export const removeStructuredData = () => {
  const existingScripts = document.querySelectorAll(
    'script[type="application/ld+json"]'
  );
  existingScripts.forEach(script => script.remove());
};

// SEO-friendly URL generation
export const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

// Generate meta description from content
export const generateMetaDescription = (
  content: string,
  maxLength: number = 160
): string => {
  // Remove HTML tags and get plain text
  const plainText = content.replace(/<[^>]*>/g, '');

  // Truncate to max length
  if (plainText.length <= maxLength) {
    return plainText;
  }

  // Find the last complete word within the limit
  const truncated = plainText.substring(0, maxLength);
  const lastSpace = truncated.lastIndexOf(' ');

  return lastSpace > 0
    ? truncated.substring(0, lastSpace) + '...'
    : truncated + '...';
};

// SEO optimization for images
export const optimizeImageSEO = (
  imageUrl: string,
  altText: string,
  title?: string
) => {
  return {
    src: imageUrl,
    alt: altText,
    title: title || altText,
    loading: 'lazy' as const,
  };
};
