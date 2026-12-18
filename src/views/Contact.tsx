import { Link as RouterLink } from 'react-router-dom';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { FormActionButton } from '../components/shared/FormActionButton';
import { Typography } from '../components/shared/Typography';
import EmailAddress from '../components/shared/EmailAddress';
import { PhoneContact } from '../components/shared/PhoneContact';
import { PHONE_FORMATTED } from '../components/shared/contactUtils';
import { area, director, privacySentence } from '../config/publicCopy';
import { TOUR_CONFIRMATION_SENTENCE } from '../tour/copy';

const cardStyle = {
  textAlign: 'left' as const,
  background: 'var(--white)',
  color: 'var(--text-dark)',
  border: '3px solid var(--primary-blue)',
  boxShadow: 'var(--shadow-lg)',
};

const bodySx = {
  marginTop: 'var(--spacing-lg)',
  lineHeight: 1.5,
};

export const Contact = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={cardStyle}>
        <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
          Contact
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          {director.name}, {director.role}
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          {area}
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          The exact campus address is shared privately when a tour is scheduled.
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          {privacySentence}
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          <PhoneContact ctaLocation="contact">{PHONE_FORMATTED}</PhoneContact>
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          <EmailAddress ctaLocation="contact" />
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          {TOUR_CONFIRMATION_SENTENCE}
        </Typography>
        <FormActionButton
          to="/tour"
          ctaLocation="contact"
          sx={{
            minHeight: 44,
            padding: '16px 32px',
            alignSelf: 'flex-start',
            marginTop: 'var(--spacing-lg)',
          }}
        >
          Book a tour
        </FormActionButton>
        <Typography variant="body1" sx={bodySx}>
          <RouterLink to="/privacy">Privacy</RouterLink>
        </Typography>
      </ContentContainer>
    </CanvasView>
  );
};
