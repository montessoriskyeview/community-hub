import { Box, Button, Stack } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { findPublicRoute } from '../../config/siteRoutes';
import { ContentContainer } from './ContentContainer';
import { Typography } from './Typography';
import { pageButtonSx, pageCardStyle, pageH2Sx } from './pageStyles';

interface IRelatedPagesProps {
  /** Public paths. Each link uses the label from src/config/siteRoutes.ts. */
  paths: readonly string[];
}

/**
 * Links to pages that are not in the header or footer. Without them, visitors
 * and crawlers could reach those pages only from the sitemap.
 */
const RelatedPages = ({ paths }: IRelatedPagesProps) => (
  <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
    <Box component="nav" aria-labelledby="related-pages-title">
      <Typography id="related-pages-title" variant="h2" sx={pageH2Sx}>
        Related pages
      </Typography>
      <Stack
        direction="row"
        useFlexGap
        flexWrap="wrap"
        spacing={2}
        sx={{ marginTop: 'var(--spacing-lg)' }}
      >
        {paths.map(path => (
          <Button
            key={path}
            component={RouterLink}
            to={path}
            variant="outlined"
            sx={pageButtonSx}
          >
            {findPublicRoute(path)?.label}
          </Button>
        ))}
      </Stack>
    </Box>
  </ContentContainer>
);

export default RelatedPages;
