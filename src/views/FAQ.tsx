import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { FormActionButton } from '../components/shared/FormActionButton';
import { CollapseContainer } from '../components/shared/CollapseContainer';
import { Typography } from '../components/shared/Typography';
import { ContentContainer } from '../components/shared/ContentContainer';
import {
  area,
  contributionSentence,
  flexibleHoursFaqAnswer,
  questionsLine,
  privacySentence,
  privateSchoolFaqAnswer,
  taxSentence,
  vettingFaqAnswer,
  workedExamplesSentence,
} from '../config/publicCopy';

const answer = (text: string) => (
  <Typography sx={{ lineHeight: 1.5 }}>{text}</Typography>
);

export const FaqView = () => {
  return (
    <CanvasView>
      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'left',
          background: 'var(--white)',
          color: 'var(--text-dark)',
          border: '3px solid var(--primary-yellow)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
          Frequently asked questions
        </Typography>
      </ContentContainer>

      <CollapseContainer
        title="Who is this for?"
        content={answer(
          'Families who homeschool in Nevada. We welcome preschool-aged through 8th grade. Kindergarten is its own program. Middle school runs through 8th grade. A tour is the next step.'
        )}
        spacing="lg"
      />

      <CollapseContainer
        title="Are you a private school?"
        content={answer(privateSchoolFaqAnswer)}
        spacing="lg"
      />

      <CollapseContainer
        title="Who teaches my child, and how are they vetted?"
        content={answer(vettingFaqAnswer)}
        spacing="lg"
      />

      <CollapseContainer
        title="What does a family contribute?"
        content={
          <>
            {answer(contributionSentence)}
            <Typography sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
              {workedExamplesSentence}
            </Typography>
            <Typography sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
              {questionsLine}
            </Typography>
          </>
        }
        spacing="lg"
      />

      <CollapseContainer
        title="What are the schedules?"
        content={answer(
          'Part-time is Monday through Thursday, 9:00–1:00, $750 per child/month. Full-time is Monday through Friday, 8:00–4:00, $1,100 per child/month. Drop-in visits are for families who are not choosing one of those schedules. The suggested donation is hourly, and we\'ll share the current amount on a tour.'
        )}
        spacing="lg"
      />

      <CollapseContainer
        title="Can hours be different?"
        content={answer(flexibleHoursFaqAnswer)}
        spacing="lg"
      />

      <CollapseContainer
        title="Where are you?"
        content={answer(`${area} ${privacySentence}`)}
        spacing="lg"
      />

      <CollapseContainer
        title="Are contributions tax-deductible?"
        content={answer(taxSentence)}
        spacing="lg"
      />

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
        <Typography variant="h2" sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}>
          Book a tour
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          A tour is how you see the campus.
        </Typography>
        <FormActionButton
          to="/tour"
          ctaLocation="faq"
          sx={{ padding: '16px 32px', marginTop: 'var(--spacing-lg)' }}
        >
          Book a tour
        </FormActionButton>
      </ContentContainer>
    </CanvasView>
  );
};
