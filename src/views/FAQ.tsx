import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import JsonLd from '../components/shared/JsonLd';
import { NextStep } from '../components/shared/NextStep';
import RelatedPages from '../components/shared/RelatedPages';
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
  taxSentence,
  vettingFaqAnswer,
  whoIsThisForFaqAnswer,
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
    answer: whoIsThisForFaqAnswer,
  },
  {
    question: 'Who teaches my child?',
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
      'Part-time is Monday through Thursday, 9:00–1:00, $750 per child/month. Full-time is Monday through Friday, 8:00–4:00, $1,100 per child/month. Drop-in visits are available upon request.',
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
          Answers for families considering our community. Schedule a tour to see the campus, or apply to teach in our classrooms.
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

      <RelatedPages paths={['/schedule', '/location', '/donations', '/teachers']} />
      <NextStep track="both" lead="tour" ctaLocation="faq" />
    </CanvasView>
  );
};
