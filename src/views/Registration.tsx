import { Link } from '@mui/material';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { PrivacyNotice } from '../components/shared/PrivacyNotice';
import { SchoolList } from '../components/shared/ListText';
import { getNextActiveEnrollmentPeriod } from '../i18n/entities/enrollments';
import { CollapseContainer } from '../components/shared/CollapseContainer';
import { ContentContainer } from '../components/shared/ContentContainer';
import { Typography } from '../components/shared/Typography';
import { registrationPageContent } from '../i18n/pages/registration';
import { nonDiscriminationPolicy } from '../config/nonDiscriminationPolicy';

export const Registration = () => {
  const currentEnrollmentPeriod = getNextActiveEnrollmentPeriod();

  return (
    <CanvasView>
      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'center',
          background: 'var(--white)',
          color: 'var(--text-dark)',
          border: '3px solid var(--primary-blue)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography
          variant="h2"
          sx={{
            color: 'var(--text-dark)',
            marginBottom: 'var(--spacing-lg)',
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
            fontSize: 'var(--text-lg)',
            lineHeight: 'var(--leading-loose)',
            fontWeight: 500,
          }}
        >
          {registrationPageContent.heroDescription}
        </Typography>
      </ContentContainer>

      <CollapseContainer
        title={`${registrationPageContent.currentEnrollmentTitlePrefix} ${currentEnrollmentPeriod.title}`}
        content={
          <div>
          <SchoolList
            items={[
              ...registrationPageContent.currentEnrollmentItems,
              <Link
                variant="body1"
                sx={{
                  cursor: 'pointer',
                  color: 'var(--primary-blue)',
                  textDecoration: 'none',
                  fontWeight: 600,
                  padding: 'var(--spacing-sm) var(--spacing-md)',
                  borderRadius: 'var(--radius-sm)',
                  transition: 'all 0.3s ease',
                  backgroundColor: 'var(--light-gray)',
                  display: 'inline-block',
                  '&:hover': {
                    backgroundColor: 'var(--primary-blue)',
                    color: 'var(--white)',
                    transform: 'translateY(-2px) scale(1.02)',
                  },
                }}
                href={currentEnrollmentPeriod.href}
              >
                {registrationPageContent.registerHereLabel}
              </Link>,
            ]}
          />
          <PrivacyNotice />
          </div>
        }
        spacing="lg"
      />

      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'center',
          background: 'var(--white)',
          color: 'var(--text-dark)',
          border: '3px solid var(--primary-green)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography
          variant="h3"
          sx={{
            color: 'var(--text-dark)',
            marginBottom: 'var(--spacing-lg)',
            fontWeight: 700,
          }}
        >
          {registrationPageContent.processTitle}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: 'var(--text-dark)',
            fontSize: 'var(--text-lg)',
            lineHeight: 'var(--leading-loose)',
            fontWeight: 500,
          }}
        >
          {registrationPageContent.processDescription}
        </Typography>
      </ContentContainer>

      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'center',
          background: 'var(--white)',
          color: 'var(--text-dark)',
          border: '3px solid var(--secondary-purple)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography
          variant="h3"
          sx={{
            color: 'var(--text-dark)',
            marginBottom: 'var(--spacing-lg)',
            fontWeight: 700,
          }}
        >
          {registrationPageContent.joinTitle}
        </Typography>
        <Typography
          variant="body1"
          sx={{
            color: 'var(--text-dark)',
            fontSize: 'var(--text-lg)',
            lineHeight: 'var(--leading-loose)',
            fontWeight: 500,
          }}
        >
          {registrationPageContent.joinDescription}
        </Typography>
      </ContentContainer>

      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'left',
          background: 'var(--white)',
          color: 'var(--text-dark)',
          border: '3px solid var(--primary-blue)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography
          variant="h3"
          sx={{
            color: 'var(--text-dark)',
            marginBottom: 'var(--spacing-lg)',
            fontWeight: 700,
          }}
        >
          {nonDiscriminationPolicy.noticeTitle}
        </Typography>
        {nonDiscriminationPolicy.fullStatement.map(statement => (
          <Typography
            key={statement}
            variant="body1"
            sx={{
              color: 'var(--text-dark)',
              fontSize: 'var(--text-lg)',
              lineHeight: 'var(--leading-loose)',
              marginBottom: 'var(--spacing-md)',
            }}
          >
            {statement}
          </Typography>
        ))}
      </ContentContainer>
    </CanvasView>
  );
};
