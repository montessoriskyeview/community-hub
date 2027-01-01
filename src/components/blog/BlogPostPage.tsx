import React from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { Box, Container, Button, Typography } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import JsonLd from '../shared/JsonLd';
import RelatedPages from '../shared/RelatedPages';
import { SEO, toCanonicalUrl } from '../shared/SEO';
import BlogPost from './BlogPost';
import { getBlogPostBySlug } from '../../data/blogPosts';
import {
  generateBlogPostStructuredData,
  generateBreadcrumbStructuredData,
} from '../../utils/seo';

const BlogPostPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <SEO
          title="Blog Post Not Found | Montessori Skye View Cooperative"
          description="That article is not on the Montessori Skye View Cooperative blog."
          url={`/blog/${slug}`}
          noindex
        />
        <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
          Blog Post Not Found
        </Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>
          The blog post you're looking for doesn't exist or has been moved.
        </Typography>
        <Button
          component={RouterLink}
          to="/blog"
          variant="contained"
          startIcon={<ArrowBack />}
        >
          Back to Blog
        </Button>
      </Container>
    );
  }

  const path = `/blog/${post.slug}`;

  return (
    <Box component="div">
      <SEO
        title={`${post.title} | Montessori Skye View Cooperative`}
        description={post.excerpt}
        keywords={post.tags.join(', ')}
        image={post.featuredImage}
        imageAlt={post.title}
        url={path}
        type="article"
        author={post.author.name}
        publishedTime={post.publishDate}
        modifiedTime={post.publishDate}
        section={post.category}
        tags={post.tags}
      />
      <JsonLd
        id="blog-post-structured-data"
        data={generateBlogPostStructuredData({
          ...post,
          featuredImage: post.featuredImage && toCanonicalUrl(post.featuredImage),
        })}
      />
      <JsonLd
        data={generateBreadcrumbStructuredData([
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: post.title, path },
        ])}
      />
      <Container maxWidth="lg" sx={{ py: 2 }}>
        <Button
          component={RouterLink}
          to="/blog"
          variant="text"
          startIcon={<ArrowBack />}
          sx={{ mb: 2 }}
        >
          Back to Blog
        </Button>
      </Container>

      <BlogPost post={post} showBreadcrumbs={false} />
      <RelatedPages paths={['/blog', '/faq', '/schedule']} />
    </Box>
  );
};

export default BlogPostPage;
