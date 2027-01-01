import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Box, Container, Typography, Breadcrumbs, Link } from '@mui/material';
import BlogList from './BlogList';
import RelatedPages from '../shared/RelatedPages';
import { blogPosts } from '../../data/blogPosts';

const newestFirst = [...blogPosts].sort((a, b) =>
  b.publishDate.localeCompare(a.publishDate)
);

const BlogPage: React.FC = () => (
  <Container maxWidth="xl" sx={{ py: 0 }}>
    <Box component="div" sx={{ py: 4 }}>
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3, px: 2 }}>
        <Link component={RouterLink} color="inherit" to="/">
          Home
        </Link>
        <Typography color="text.primary">Blog</Typography>
      </Breadcrumbs>
    </Box>

    <BlogList posts={blogPosts} />

    {/* The cards show nine articles at a time. This list links every article,
        so none depends on a pagination button that a crawler cannot press. */}
    <Box
      component="nav"
      aria-labelledby="all-articles-title"
      sx={{ maxWidth: '1200px', mx: 'auto', px: { xs: 2, md: 3 }, pb: 8 }}
    >
      <Typography id="all-articles-title" variant="h4" component="h2" sx={{ mb: 3 }}>
        All articles
      </Typography>
      <Box
        component="ul"
        sx={{ m: 0, pl: 3, columnGap: '48px', columnCount: { xs: 1, md: 2 } }}
      >
        {newestFirst.map(post => (
          <Box component="li" key={post.id} sx={{ breakInside: 'avoid', py: 1 }}>
            <Link component={RouterLink} to={`/blog/${post.slug}`}>
              {post.title}
            </Link>
          </Box>
        ))}
      </Box>
    </Box>

    <RelatedPages paths={['/faq', '/philosophy', '/schedule']} />
  </Container>
);

export default BlogPage;
