import { Button } from '@mui/material';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { PrivacyNotice } from '../components/shared/PrivacyNotice';
import { FormActionButton } from '../components/shared/FormActionButton';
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
import { getNextActiveEnrollmentPeriod } from '../i18n/entities/enrollments';
import { trackEnrollmentSelect } from '../utils/analytics';
import { registrationPageContent } from '../i18n/pages/registration';
import { nonDiscriminationPolicy } from '../config/nonDiscriminationPolicy';

const buttonSx = {
  ...pageButtonSx,
  alignSelf: 'flex-start' as const,
  marginTop: 'var(--spacing-lg)',
};

export const Registration = () => {
  const currentEnrollmentPeriod = getNextActiveEnrollmentPeriod();
  const enrollmentOpen = Boolean(
    currentEnrollmentPeriod.availableInEnrollment && currentEnrollmentPeriod.href
  );

  const trackEnrollmentClick = () => {
    if (!enrollmentOpen) {
      return;
    }
    trackEnrollmentSelect(currentEnrollmentPeriod.id, 'registration', {
      beacon: true,
      conversionId: currentEnrollmentPeriod.conversionId,
    });
  };

  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          {registrationPageContent.heroTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {registrationPageContent.heroDescription}
        </Typography>
        <FormActionButton to="/tour" ctaLocation="registration" sx={buttonSx}>
          Book a tour
        </FormActionButton>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {registrationPageContent.enrollmentTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {registrationPageContent.ageLine}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {registrationPageContent.ageBandsLabel}: {registrationPageContent.ageBands}
        </Typography>
        <Typography variant="h2" sx={{ ...pageH2Sx, fontSize: 'var(--text-2xl)', marginTop: 'var(--spacing-lg)' }}>
          {registrationPageContent.scheduleLabel}
        </Typography>
        <ul style={{ margin: '24px 0 0', paddingLeft: '1.25rem', lineHeight: 1.5 }}>
          {registrationPageContent.schedules.map(schedule => (
            <li key={schedule} style={{ marginTop: '16px' }}>
              {schedule}
            </li>
          ))}
        </ul>
        <Typography
          id="enrollment-form-note"
          variant="body1"
          sx={{ ...pageBodySx, fontWeight: 700 }}
        >
          {registrationPageContent.googleSignInWarning}
        </Typography>
        {currentEnrollmentPeriod.href && (
          <Typography variant="body1" sx={pageBodySx}>
            Enrollment form:{' '}
            <a href={currentEnrollmentPeriod.href}>{currentEnrollmentPeriod.href}</a>
          </Typography>
        )}
        <Button
          component="a"
          href={currentEnrollmentPeriod.href}
          variant="outlined"
          aria-describedby="enrollment-form-note"
          sx={buttonSx}
          onClick={trackEnrollmentClick}
        >
          {registrationPageContent.registerHereLabel}
        </Button>
        <PrivacyNotice />
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {registrationPageContent.processTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {registrationPageContent.processDescription}
        </Typography>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {registrationPageContent.joinTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {registrationPageContent.joinDescription}
        </Typography>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {nonDiscriminationPolicy.noticeTitle}
        </Typography>
        {nonDiscriminationPolicy.fullStatement.map(statement => (
          <Typography key={statement} variant="body1" sx={pageBodySx}>
            {statement}
          </Typography>
        ))}
      </ContentContainer>

      <RelatedPages paths={['/enrollments', '/schedule', '/faq']} />
      <NextStep track="family" ctaLocation="registration" />
    </CanvasView>
  );
};
