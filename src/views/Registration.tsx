import { Button } from '@mui/material';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { PrivacyNotice } from '../components/shared/PrivacyNotice';
import { FormActionButton } from '../components/shared/FormActionButton';
import { ContentContainer } from '../components/shared/ContentContainer';
import { Typography } from '../components/shared/Typography';
import { getNextActiveEnrollmentPeriod } from '../i18n/entities/enrollments';
import { trackEnrollmentSelect } from '../utils/analytics';
import { registrationPageContent } from '../i18n/pages/registration';
import { nonDiscriminationPolicy } from '../config/nonDiscriminationPolicy';

const cardStyle = {
  textAlign: 'left' as const,
  background: 'var(--white)',
  color: 'var(--text-dark)',
  border: '3px solid var(--primary-blue)',
  boxShadow: 'var(--shadow-lg)',
};

const buttonSx = {
  minHeight: 44,
  padding: '16px 32px',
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
      <ContentContainer variant="card" spacing="lg" style={cardStyle}>
        <Typography
          variant="h1"
          sx={{
            color: 'var(--text-dark)',
            fontWeight: 700,
            fontSize: 'var(--text-4xl)',
          }}
        >
          {registrationPageContent.heroTitle}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: 'var(--text-dark)',
            fontSize: '1rem',
            lineHeight: 1.5,
            marginTop: 'var(--spacing-lg)',
          }}
        >
          {registrationPageContent.heroDescription}
        </Typography>
        <FormActionButton to="/tour" ctaLocation="registration" sx={buttonSx}>
          Book a tour
        </FormActionButton>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={cardStyle}>
        <Typography variant="h2" sx={{ fontWeight: 700, fontSize: 'var(--text-2xl)' }}>
          {registrationPageContent.enrollmentTitle}
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          {registrationPageContent.ageLine}
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          {registrationPageContent.ageBandsLabel}: {registrationPageContent.ageBands}
        </Typography>
        <Typography
          variant="h3"
          sx={{ marginTop: 'var(--spacing-lg)', fontWeight: 700, fontSize: 'var(--text-xl)' }}
        >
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
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5, fontWeight: 600 }}
        >
          {registrationPageContent.googleSignInWarning}
        </Typography>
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

      <ContentContainer variant="card" spacing="lg" style={cardStyle}>
        <Typography variant="h2" sx={{ fontWeight: 700, fontSize: 'var(--text-2xl)' }}>
          {registrationPageContent.processTitle}
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          {registrationPageContent.processDescription}
        </Typography>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={cardStyle}>
        <Typography variant="h2" sx={{ fontWeight: 700, fontSize: 'var(--text-2xl)' }}>
          {registrationPageContent.joinTitle}
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          {registrationPageContent.joinDescription}
        </Typography>
        <FormActionButton to="/tour" ctaLocation="registration" sx={buttonSx}>
          Book a tour
        </FormActionButton>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={cardStyle}>
        <Typography variant="h2" sx={{ fontWeight: 700, fontSize: 'var(--text-2xl)' }}>
          {nonDiscriminationPolicy.noticeTitle}
        </Typography>
        {nonDiscriminationPolicy.fullStatement.map(statement => (
          <Typography
            key={statement}
            variant="body1"
            sx={{
              color: 'var(--text-dark)',
              fontSize: '1rem',
              lineHeight: 1.5,
              marginTop: 'var(--spacing-lg)',
            }}
          >
            {statement}
          </Typography>
        ))}
      </ContentContainer>
    </CanvasView>
  );
};
