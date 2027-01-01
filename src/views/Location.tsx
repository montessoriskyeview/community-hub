import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { NextStep } from '../components/shared/NextStep';
import RelatedPages from '../components/shared/RelatedPages';
import { Typography } from '../components/shared/Typography';
import {
  pageBodySx,
  pageCardStyle,
  pageH1Sx,
  pageH2Sx,
} from '../components/shared/pageStyles';
import { locationContent } from '../i18n/pages/location';

export const Location = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          {locationContent.heroTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {locationContent.heroDescription}
        </Typography>
      </ContentContainer>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          Campus address
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {locationContent.privacySentence}
        </Typography>
      </ContentContainer>
      <RelatedPages paths={['/contact', '/faq']} />
      <NextStep track="family" ctaLocation="location" />
    </CanvasView>
  );
};
