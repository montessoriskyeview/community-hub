import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import EmailAddress from '../components/shared/EmailAddress';
import { NextStep } from '../components/shared/NextStep';
import { Typography } from '../components/shared/Typography';
import {
  pageBodySx,
  pageCardStyle,
  pageH1Sx,
} from '../components/shared/pageStyles';
import { taxSentence } from '../config/publicCopy';

const FamilyBusinessPartners = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          Support Montessori Skye View
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {taxSentence}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Interested in supporting Montessori Skye View? Email us at <EmailAddress ctaLocation="family_business" />.
        </Typography>
      </ContentContainer>
      <NextStep track="family" ctaLocation="family_business" />
    </CanvasView>
  );
};

export default FamilyBusinessPartners;
