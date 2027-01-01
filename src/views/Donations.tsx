import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { NextStep } from '../components/shared/NextStep';
import RelatedPages from '../components/shared/RelatedPages';
import { Typography } from '../components/shared/Typography';
import {
  pageBodySx,
  pageButtonSx,
  pageCardStyle,
  pageH1Sx,
  pageH2Sx,
} from '../components/shared/pageStyles';
import { contributionSentence, taxSentence } from '../config/publicCopy';

export const Donations = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          Family contribution
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {contributionSentence}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Suggested donations and the family contribution are listed on Schedule & Contribution.
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {taxSentence}
        </Typography>
        <Button
          component={RouterLink}
          to="/schedule"
          variant="outlined"
          sx={{ ...pageButtonSx, marginTop: 'var(--spacing-lg)', alignSelf: 'flex-start' }}
        >
          View Schedule & Contribution
        </Button>
      </ContentContainer>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          Teaching counts toward the contribution
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Teaching time counts toward the family contribution. Families can share their talents and teach alongside their children.
        </Typography>
      </ContentContainer>
      <RelatedPages paths={['/schedule', '/family-business-partners', '/parent-involvement']} />
      <NextStep track="both" lead="tour" ctaLocation="donations" />
    </CanvasView>
  );
};
