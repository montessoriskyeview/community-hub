import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { NextStep } from '../components/shared/NextStep';
import RelatedPages from '../components/shared/RelatedPages';
import { Typography } from '../components/shared/Typography';
import {
  pageBodySx,
  pageCardStyle,
  pageH1Sx,
} from '../components/shared/pageStyles';

export const Giveaway = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          Community Giveaway
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          A community sharing program through Skye View; ask us for current details.
        </Typography>
      </ContentContainer>
      <RelatedPages paths={['/farm-animal-time']} />
      <NextStep track="family" ctaLocation="giveaway" />
    </CanvasView>
  );
};
