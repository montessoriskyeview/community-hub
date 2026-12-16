import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { Typography } from '../components/shared/Typography';

export const FarmAnimalTime = () => {
  return (
    <CanvasView>
      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'left',
          background: 'var(--white)',
          color: 'var(--text-dark)',
          border: '3px solid var(--primary-green)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
          Farm Animal Time
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          Hands-on time with farm animals as part of campus life.
        </Typography>
      </ContentContainer>
    </CanvasView>
  );
};
