import { Button } from '@mui/material';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { FormActionButton } from '../components/shared/FormActionButton';
import { NextStep } from '../components/shared/NextStep';
import { PrivacyNotice } from '../components/shared/PrivacyNotice';
import RelatedPages from '../components/shared/RelatedPages';
import { Typography } from '../components/shared/Typography';
import {
  pageBodySx,
  pageButtonSx,
  pageCardStyle,
  pageH1Sx,
  pageH2Sx,
} from '../components/shared/pageStyles';
import { ENROLLMENT_SLOTS } from '../i18n/entities/enrollments';
import { enrollmentsPageContent } from '../i18n/pages/enrollments';
import { trackEnrollmentSelect } from '../utils/analytics';
import { nonDiscriminationPolicy } from '../config/nonDiscriminationPolicy';

export const Enrollments = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          {enrollmentsPageContent.heroTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {enrollmentsPageContent.heroDescription}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Book a tour to see the campus. The enrollment form is a separate step.
        </Typography>
        <FormActionButton
          to="/tour"
          ctaLocation="enrollments"
          sx={{ ...pageButtonSx, marginTop: 'var(--spacing-lg)', alignSelf: 'flex-start' }}
        >
          Book a tour
        </FormActionButton>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {enrollmentsPageContent.allPeriodsTitle}
        </Typography>
        <ul style={{ margin: '24px 0 0', paddingLeft: '1.25rem', lineHeight: 1.5 }}>
          {ENROLLMENT_SLOTS.map((enrollment, index) => (
            <li key={enrollment?.id ?? `slot-${index + 1}`} style={{ marginTop: '24px' }}>
              <Typography variant="body1" sx={{ lineHeight: 1.5, fontWeight: 700 }}>
                {enrollment?.title ?? enrollmentsPageContent.emptySlotTitle}
              </Typography>
              {enrollment?.availableInEnrollment ? (
                <Typography variant="body1" sx={{ marginTop: '8px', lineHeight: 1.5 }}>
                  {enrollmentsPageContent.currentlyOpenLabel}. The enrollment form opens in Google Forms and requires a Google sign-in.
                </Typography>
              ) : (
                <Typography variant="body1" sx={{ marginTop: '8px', lineHeight: 1.5 }}>
                  {enrollment
                    ? enrollmentsPageContent.notAvailableLabel
                    : enrollmentsPageContent.emptySlotDescription}
                </Typography>
              )}
              {enrollment?.href && (
                <Typography variant="body1" sx={{ marginTop: '8px', lineHeight: 1.5 }}>
                  Enrollment form: <a href={enrollment.href}>{enrollment.href}</a>
                </Typography>
              )}
              {enrollment?.href ? <PrivacyNotice /> : null}
              <Button
                {...(enrollment?.href
                  ? {
                      href: enrollment.href,
                      target: '_blank',
                      rel: 'noopener noreferrer',
                    }
                  : {})}
                disabled={!enrollment?.availableInEnrollment || !enrollment?.href}
                onClick={() => {
                  if (!enrollment?.availableInEnrollment || !enrollment.href || !enrollment.id) {
                    return;
                  }
                  trackEnrollmentSelect(enrollment.id, 'enrollments', {
                    conversionId: enrollment.conversionId,
                  });
                }}
                variant="outlined"
                sx={{ ...pageButtonSx, marginTop: 'var(--spacing-lg)' }}
              >
                {enrollment?.availableInEnrollment
                  ? enrollmentsPageContent.registerNowLabel
                  : enrollmentsPageContent.notAvailableLabel}
              </Button>
            </li>
          ))}
        </ul>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {enrollmentsPageContent.questionsTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {enrollmentsPageContent.questionsDescription}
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

      <RelatedPages paths={['/registration', '/schedule']} />
      <NextStep track="family" ctaLocation="enrollments" />
    </CanvasView>
  );
};
