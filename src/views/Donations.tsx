import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { Typography } from '../components/shared/Typography';
import { donationPolicy } from '../config/donationPolicy';
import { donationsPageContent } from '../i18n/pages/donations';

export const Donations = () => {
  return (
    <CanvasView>
      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'center',
          background: 'var(--white)',
          color: 'var(--text-dark)',
          border: '3px solid var(--primary-green)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography
          variant="h1"
          sx={{
            color: 'var(--text-dark)',
            marginBottom: 'var(--spacing-md)',
            fontWeight: 700,
            fontSize: { xs: 'var(--text-3xl)', md: 'var(--text-4xl)' },
          }}
        >
          {donationsPageContent.heroTitle}
        </Typography>
        <Typography
          variant="h2"
          sx={{
            color: 'var(--text-dark)',
            marginBottom: 'var(--spacing-lg)',
            fontWeight: 600,
            fontSize: { xs: 'var(--text-xl)', md: 'var(--text-2xl)' },
          }}
        >
          {donationsPageContent.heroSubtitle}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: 'var(--text-dark)',
            fontSize: 'var(--text-lg)',
            lineHeight: 'var(--leading-loose)',
            fontWeight: 500,
            marginBottom: 'var(--spacing-lg)',
          }}
        >
          {donationsPageContent.intro}
        </Typography>
        <Button
          component="a"
          href={donationPolicy.giving.url}
          target="_blank"
          rel="noopener noreferrer"
          variant="contained"
          size="large"
          aria-label={donationsPageContent.ctaAriaLabel}
          sx={{
            minHeight: 48,
            px: 4,
            marginBottom: 'var(--spacing-lg)',
          }}
        >
          {donationsPageContent.ctaLabel}
        </Button>
        <Typography
          variant="body1"
          sx={{
            color: 'var(--text-dark)',
            fontSize: 'var(--text-xl)',
            lineHeight: 'var(--leading-relaxed)',
            fontWeight: 700,
            marginBottom: 'var(--spacing-md)',
          }}
        >
          {donationPolicy.giving.handle}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: 'var(--text-dark)',
            fontSize: 'var(--text-base)',
            lineHeight: 'var(--leading-relaxed)',
            marginBottom: 'var(--spacing-lg)',
          }}
        >
          {donationsPageContent.handleIntro}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: 'var(--text-dark)',
            fontSize: 'var(--text-base)',
            lineHeight: 'var(--leading-relaxed)',
          }}
        >
          {donationsPageContent.programNote}{' '}
          <RouterLink
            to={donationsPageContent.programPath}
            style={{
              color: 'var(--primary-blue)',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              minHeight: 44,
            }}
          >
            {donationsPageContent.programLinkLabel}
          </RouterLink>
        </Typography>
        <Typography
          component="p"
          variant="body2"
          sx={{
            marginTop: 'var(--spacing-xl)',
            paddingTop: 'var(--spacing-lg)',
            borderTop: '1px solid var(--light-gray)',
            color: 'var(--text-dark)',
            fontSize: 'var(--text-base)',
            lineHeight: 'var(--leading-relaxed)',
          }}
        >
          {donationsPageContent.footnote}
        </Typography>
      </ContentContainer>
    </CanvasView>
  );
};
