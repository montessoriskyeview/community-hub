import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import EmailAddress from '../components/shared/EmailAddress';
import RelatedPages from '../components/shared/RelatedPages';
import { Typography } from '../components/shared/Typography';
import { PHONE_FORMATTED, createPhoneLink } from '../components/shared/contactUtils';
import { trackPhoneConversion } from '../utils/analytics';
import { privacyPolicy } from '../config/privacyPolicy';

const cardStyle = {
  textAlign: 'left' as const,
  background: 'var(--white)',
  color: 'var(--text-dark)',
  border: '3px solid var(--primary-blue)',
  boxShadow: 'var(--shadow-lg)',
};

const bodySx = {
  color: 'var(--text-dark)',
  fontSize: 'var(--text-lg)',
  lineHeight: 'var(--leading-loose)',
  marginTop: 'var(--spacing-lg)',
};

export const Privacy = () => {
  return (
    <CanvasView>
      <ContentContainer
        component="section"
        aria-labelledby="privacy-title"
        variant="card"
        spacing="lg"
        style={cardStyle}
      >
        <Typography
          id="privacy-title"
          variant="h1"
          sx={{
            color: 'var(--text-dark)',
            fontWeight: 700,
            fontSize: 'var(--text-4xl)',
            lineHeight: 1.2,
          }}
        >
          {privacyPolicy.title}
        </Typography>
        <Typography variant="body1" sx={{ ...bodySx, fontWeight: 700 }}>
          {privacyPolicy.doNotSell}
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          {privacyPolicy.use}
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          {privacyPolicy.examples}
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          {privacyPolicy.nothingElse}
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          {privacyPolicy.analytics}
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          {privacyPolicy.tourDraft}
        </Typography>
        <Typography variant="body1" sx={bodySx}>
          {privacyPolicy.contactLead}{' '}
          <a
            className="email-address"
            href={createPhoneLink()}
            onClick={() => trackPhoneConversion('privacy')}
          >
            {PHONE_FORMATTED}
          </a>{' '}
          or <EmailAddress ctaLocation="privacy" />.
        </Typography>
      </ContentContainer>
      <RelatedPages paths={['/contact', '/accessibility']} />
    </CanvasView>
  );
};

export default Privacy;
