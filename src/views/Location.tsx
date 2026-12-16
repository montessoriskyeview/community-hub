import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { Typography } from '../components/shared/Typography';
import { locationContent } from '../i18n/pages/location';

export const Location = () => {
  return (
    <CanvasView>
      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'left',
          background: 'var(--white)',
          color: 'var(--text-dark)',
          border: '3px solid var(--primary-blue)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
          {locationContent.heroTitle}
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          {locationContent.heroDescription}
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          {locationContent.privacySentence}
        </Typography>
      </ContentContainer>
    </CanvasView>
  );
};
