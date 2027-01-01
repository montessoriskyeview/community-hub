import { Link as RouterLink } from 'react-router-dom';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { NextStep } from '../components/shared/NextStep';
import RelatedPages from '../components/shared/RelatedPages';
import { Typography } from '../components/shared/Typography';
import EmailAddress from '../components/shared/EmailAddress';
import { PhoneContact } from '../components/shared/PhoneContact';
import { PHONE_FORMATTED } from '../components/shared/contactUtils';
import {
  pageBodySx,
  pageCardStyle,
  pageH1Sx,
} from '../components/shared/pageStyles';
import { area, director, privacySentence } from '../config/publicCopy';
import { TOUR_CONFIRMATION_SENTENCE } from '../tour/copy';

export const Contact = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          Contact
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {director.name}, {director.role}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {area}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          The exact campus address is shared privately when a tour is scheduled.
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {privacySentence}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          <PhoneContact ctaLocation="contact">{PHONE_FORMATTED}</PhoneContact>
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          <EmailAddress ctaLocation="contact" />
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {TOUR_CONFIRMATION_SENTENCE}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          <RouterLink to="/privacy">Privacy</RouterLink>
        </Typography>
      </ContentContainer>
      <RelatedPages paths={['/location', '/review', '/family-business-partners']} />
      <NextStep track="both" lead="tour" ctaLocation="contact" />
    </CanvasView>
  );
};
