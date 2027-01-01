import { Link as RouterLink } from 'react-router-dom';

import { trackEmailClick, trackPhoneClick } from '../../utils/analytics';
import { ContentContainer } from './ContentContainer';
import { Typography } from './Typography';
import { EnrollmentButtons } from './EnrollmentButtons';
import { PrivacyNotice } from './PrivacyNotice';
import {
  EMAIL,
  PHONE_FORMATTED,
  createEmailLink,
  createPhoneLink,
} from './contactUtils';

const contactLinkStyle: React.CSSProperties = {
  color: 'var(--color-background)',
  textDecoration: 'none',
  fontWeight: 700,
  fontFamily: 'var(--font-primary)',
  fontSize: '1rem',
  padding: '16px 32px',
  borderRadius: 4,
  backgroundColor: 'var(--color-text)',
  display: 'inline-block',
  margin: '8px',
  minHeight: 48,
  minWidth: 200,
  lineHeight: 1.5,
};

export const ContactInfo = () => {
  return (
    <ContentContainer
      variant="card"
      spacing="lg"
      style={{
        backgroundColor: 'var(--color-background)',
        color: 'var(--color-text)',
        borderRadius: 4,
        textAlign: 'center',
        width: '100%',
        maxWidth: 600,
        border: '1px solid var(--color-decorative-1)',
        alignSelf: 'center',
        justifySelf: 'center',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto',
        position: 'relative',
        zIndex: 0,
      }}
    >
      <RouterLink
        to="/family-business-partners"
        aria-label="Family Business Partners"
        style={{
          ...contactLinkStyle,
          color: 'var(--color-text)',
          backgroundColor: 'transparent',
          border: '2px solid var(--color-text)',
          textDecoration: 'underline',
        }}
      >
        Family Business Partners
      </RouterLink>
      <EnrollmentButtons
        variant="secondary"
        sx={{
          flexDirection: 'column',
          gap: 2,
          marginBottom: 'var(--spacing-lg)',
        }}
      />
      <PrivacyNotice />
      <Typography
        variant="h4"
        sx={{
          color: 'var(--color-text)',
          marginBottom: 'var(--spacing-lg)',
          fontWeight: 700,
        }}
      >
        Contact Information
      </Typography>
      <Typography
        variant="body1"
        sx={{
          marginBottom: 'var(--spacing-md)',
          fontWeight: 400,
          color: 'var(--color-text)',
        }}
      >
        Call, text, or email us:
      </Typography>
      <Typography
        variant="body1"
        sx={{
          marginBottom: 'var(--spacing-md)',
        }}
      >
        <a
          href={createPhoneLink()}
          onClick={() => trackPhoneClick('contact')}
          style={contactLinkStyle}
          onMouseEnter={e => {
            e.currentTarget.style.textDecoration = 'underline';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.textDecoration = 'none';
          }}
          aria-label={`Call us at ${PHONE_FORMATTED}`}
        >
          {PHONE_FORMATTED}
        </a>
      </Typography>
      <Typography variant="body1">
        <a
          href={createEmailLink()}
          onClick={() => trackEmailClick('contact')}
          style={contactLinkStyle}
          onMouseEnter={e => {
            e.currentTarget.style.textDecoration = 'underline';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.textDecoration = 'none';
          }}
          aria-label={`Email us at ${EMAIL}`}
        >
          {EMAIL}
        </a>
      </Typography>
    </ContentContainer>
  );
};
