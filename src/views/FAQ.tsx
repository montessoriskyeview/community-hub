import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import JsonLd from '../components/shared/JsonLd';
import { NextStep } from '../components/shared/NextStep';
import { Typography } from '../components/shared/Typography';
import {
  pageBodySx,
  pageCardStyle,
  pageH1Sx,
  pageH2Sx,
} from '../components/shared/pageStyles';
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
import { generateFaqStructuredData } from '../utils/seo';

const faqs: Array<{
  question: string;
  answer: string;
  extra?: readonly string[];
}> = [
  {
    question: 'Who is this for?',
    answer:
      'Families who homeschool in Nevada. We welcome preschool-aged through 8th grade. Kindergarten is its own program. Middle school runs through 8th grade. A tour is the next step.',
  },
  {
    question: 'Are you a private school?',
    answer: privateSchoolFaqAnswer,
  },
  {
    question: 'Who teaches my child, and how are they vetted?',
    answer: vettingFaqAnswer,
  },
  {
    question: 'What does a family contribute?',
    answer: contributionSentence,
    extra: [workedExamplesSentence, questionsLine],
  },
  {
    question: 'What are the schedules?',
    answer:
      'Part-time is Monday through Thursday, 9:00–1:00, $750 per child/month. Full-time is Monday through Friday, 8:00–4:00, $1,100 per child/month. Drop-in visits are for families who are not choosing one of those schedules. The suggested donation is hourly, and we\'ll share the current amount on a tour.',
  },
  {
    question: 'Can hours be different?',
    answer: flexibleHoursFaqAnswer,
  },
  {
    question: 'Where are you?',
    answer: `${area} ${privacySentence}`,
  },
  {
    question: 'Are contributions tax-deductible?',
    answer: taxSentence,
  },
];

const faqStructuredData = generateFaqStructuredData(
  faqs.map(({ question, answer, extra = [] }) => ({
    question,
    answer: [answer, ...extra].join(' '),
  }))
);

export const FaqView = () => {
  return (
    <CanvasView>
      <JsonLd data={faqStructuredData} />
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          Frequently asked questions
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Answers for families considering the co-op, and for moms who want to teach. A tour is the next step for a family. Teach with us is the next step for a volunteer.
        </Typography>
      </ContentContainer>

      {faqs.map(item => (
        <ContentContainer key={item.question} variant="card" spacing="lg" style={pageCardStyle}>
          <Typography variant="h2" sx={pageH2Sx}>
            {item.question}
          </Typography>
          <Typography variant="body1" sx={pageBodySx}>
            {item.answer}
          </Typography>
          {item.extra?.map(text => (
            <Typography key={text} variant="body1" sx={pageBodySx}>
              {text}
            </Typography>
          ))}
        </ContentContainer>
      ))}

      <NextStep track="both" lead="tour" ctaLocation="faq" />
    </CanvasView>
  );
};
