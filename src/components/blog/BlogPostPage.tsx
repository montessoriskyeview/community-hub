import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Container, Button, Typography } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import BlogPost from './BlogPost';
import { getBlogPostBySlug } from '../../data/blogPosts';
import { generateBlogPostStructuredData } from '../../utils/seo';

const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const post = slug ? getBlogPostBySlug(slug) : undefined;

  useEffect(() => {
    const scriptId = 'blog-post-structured-data';
    if (!post) {
      document.getElementById(scriptId)?.remove();
      return;
    }

    const data = generateBlogPostStructuredData({
      ...post,
      featuredImage: post.featuredImage
        ? `https://montessoriskyeview.com${post.featuredImage}`
        : undefined,
    });
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.text = JSON.stringify(data);

    return () => {
      document.getElementById(scriptId)?.remove();
    };
  }, [post]);

  if (!post) {
    return (
      <Container maxWidth="lg" sx={{ py: 8, textAlign: 'center' }}>
        <Typography variant="h4" component="h1" sx={{ mb: 3 }}>
          Blog Post Not Found
        </Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>
          The blog post you're looking for doesn't exist or has been moved.
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate('/blog')}
          startIcon={<ArrowBack />}
        >
          Back to Blog
        </Button>
      </Container>
    );
  }

  return (
    <Box component="div">
      <Container maxWidth="lg" sx={{ py: 2 }}>
        <Button
          variant="text"
          onClick={() => navigate('/blog')}
          startIcon={<ArrowBack />}
          sx={{ mb: 2 }}
        >
          Back to Blog
        </Button>
      </Container>

      <BlogPost post={post} showBreadcrumbs={false} />
    </Box>
  );
};

export default BlogPostPage;
