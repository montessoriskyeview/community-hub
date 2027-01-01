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

export const FarmAnimalTime = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          Farm Animal Time
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Hands-on time with farm animals as part of campus life.
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Farm Animal Time is part of a campus day at Montessori Skye View. A tour is how a family sees the campus.
        </Typography>
      </ContentContainer>
      <RelatedPages paths={['/giveaway', '/location']} />
      <NextStep track="family" ctaLocation="farm_animal_time" />
    </CanvasView>
  );
};
