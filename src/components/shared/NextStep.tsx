import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import {
  area,
  organizationName,
  privacySentence,
} from '../../config/publicCopy';
import { ContentContainer } from './ContentContainer';
import EmailAddress from './EmailAddress';
import { FormActionButton } from './FormActionButton';
import { PhoneContact } from './PhoneContact';
import { Typography } from './Typography';
import { pageBodySx, pageButtonSx, pageCardStyle, pageH2Sx } from './pageStyles';

export type NextStepTrack = 'family' | 'teach' | 'both';

interface NextStepProps {
  track: NextStepTrack;
  ctaLocation: string;
  /** When both tracks are offered, which action comes first. */
  lead?: 'tour' | 'teach';
}

const headingFor = (track: NextStepTrack, lead: 'tour' | 'teach'): string => {
  if (track === 'teach' || (track === 'both' && lead === 'teach')) {
    return 'Teach with us';
  }
  return 'Tour and contact';
};

const bodyFor = (track: NextStepTrack, lead: 'tour' | 'teach'): string => {
  if (track === 'teach' || (track === 'both' && lead === 'teach')) {
    return 'We’re currently welcoming families interested in sharing their talents and teaching alongside their children. A tour is how a family sees the campus.';
  }
  return `${organizationName}. ${area} ${privacySentence} A tour is the next step for a family.`;
};

export const NextStep = ({
  track,
  ctaLocation,
  lead = track === 'teach' ? 'teach' : 'tour',
}: NextStepProps) => {
  const showTour = track === 'family' || track === 'both';
  const showTeach = track === 'teach' || track === 'both';
  const tourFirst = lead === 'tour';

  const tourButton = showTour ? (
    <FormActionButton key="tour" to="/tour" ctaLocation={ctaLocation} sx={pageButtonSx}>
      Book a tour
    </FormActionButton>
  ) : null;

  const teachButton = showTeach ? (
    <Button
      key="teach"
      component={RouterLink}
      to="/teach"
      variant={tourFirst && showTour ? 'outlined' : 'contained'}
      sx={pageButtonSx}
    >
      Teach with us
    </Button>
  ) : null;

  return (
    <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
      <Typography variant="h2" sx={pageH2Sx}>
        {headingFor(track, lead)}
      </Typography>
      <Typography variant="body1" sx={pageBodySx}>
        {bodyFor(track, lead)}
      </Typography>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 'var(--spacing-lg)' }}>
        {tourFirst ? (
          <>
            {tourButton}
            {teachButton}
          </>
        ) : (
          <>
            {teachButton}
            {tourButton}
          </>
        )}
        {showTour && (
          <PhoneContact variant="button" ctaLocation={ctaLocation}>
            Call/text
          </PhoneContact>
        )}
      </div>
      {showTour && (
        <Typography variant="body1" sx={pageBodySx}>
          Email us at <EmailAddress ctaLocation={ctaLocation} />.
        </Typography>
      )}
    </ContentContainer>
  );
};

export default NextStep;
