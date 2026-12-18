import React from 'react';
import { ROUTE_SEO_CONFIGS } from '../../i18n/seo/routes';
import { patchQueuedLandingPage } from '../../utils/googleTag';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article' | 'profile';
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
  tags?: string[];
  robots?: string;
}

export const SEO: React.FC<SEOProps> = ({
  title = 'Montessori Skye View | Homeschool co-op in Skye Canyon',
  description = 'Montessori homeschool co-op in Skye Canyon. Preschool-aged through 8th grade. Private campus in Northwest Las Vegas (89149).',
  keywords = 'Montessori Skye View, homeschool co-op Las Vegas, Skye Canyon, preschool through 8th grade',
  image = '/og-image.webp',
  url = 'https://montessoriskyeview.com/',
  type = 'website',
  author = 'Montessori Skye View',
  publishedTime,
  modifiedTime,
  section,
  tags = [],
  robots,
}) => {
  const fullUrl = url.startsWith('http')
    ? url
    : `https://montessoriskyeview.com/${url}`;
  const fullImageUrl = image.startsWith('http')
    ? image
    : `https://montessoriskyeview.com/${image}`;

  React.useEffect(() => {
    // Update document title
    document.title = title;
    patchQueuedLandingPage({ page_title: title });

    // Update meta tags
    const updateMetaTag = (name: string, content: string) => {
      let meta = document.querySelector(
        `meta[name="${name}"]`
      ) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = name;
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    const updatePropertyTag = (property: string, content: string) => {
      let meta = document.querySelector(
        `meta[property="${property}"]`
      ) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('property', property);
        document.head.appendChild(meta);
      }
      meta.content = content;
    };

    // Update primary meta tags
    updateMetaTag('description', description);
    updateMetaTag('keywords', keywords);
    updateMetaTag('author', author);
    if (robots) {
      updateMetaTag('robots', robots);
    }

    // Update Open Graph tags
    updatePropertyTag('og:title', title);
    updatePropertyTag('og:description', description);
    updatePropertyTag('og:image', fullImageUrl);
    updatePropertyTag('og:url', fullUrl);
    updatePropertyTag('og:type', type);

    // Update Twitter Card tags
    updatePropertyTag('twitter:title', title);
    updatePropertyTag('twitter:description', description);
    updatePropertyTag('twitter:image', fullImageUrl);
    updatePropertyTag('twitter:url', fullUrl);

    // Replace article tags on each navigation so a previous post cannot linger.
    document
      .querySelectorAll(
        'meta[property="article:tag"], meta[property="article:published_time"], meta[property="article:modified_time"], meta[property="article:section"], meta[property="article:author"]'
      )
      .forEach(tagMeta => tagMeta.remove());

    if (type === 'article') {
      if (publishedTime) {
        updatePropertyTag('article:published_time', publishedTime);
      }
      if (modifiedTime) {
        updatePropertyTag('article:modified_time', modifiedTime);
      }
      if (section) {
        updatePropertyTag('article:section', section);
      }
      if (author) {
        updatePropertyTag('article:author', author);
      }
      tags.forEach(tag => {
        const tagMeta = document.createElement('meta');
        tagMeta.setAttribute('property', 'article:tag');
        tagMeta.content = tag;
        document.head.appendChild(tagMeta);
      });
    }

    // Update canonical URL
    let canonical = document.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = fullUrl;
  }, [
    title,
    description,
    keywords,
    image,
    url,
    type,
    author,
    publishedTime,
    modifiedTime,
    section,
    tags,
    robots,
    fullUrl,
    fullImageUrl,
  ]);

  return null; // This component doesn't render anything
};

// Predefined SEO configurations for different pages
export const SEOConfigs = ROUTE_SEO_CONFIGS;
