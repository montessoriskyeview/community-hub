import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import EmailAddress from '../components/shared/EmailAddress';
import { Typography } from '../components/shared/Typography';
import { taxSentence } from '../config/publicCopy';

const FamilyBusinessPartners = () => {
  return (
    <CanvasView>
      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          textAlign: 'left',
          background: 'var(--white)',
          color: 'var(--text-dark)',
          border: '3px solid var(--primary-green)',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
          Support Montessori Skye View
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          {taxSentence}
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          Interested in supporting Montessori Skye View? Email us at <EmailAddress ctaLocation="family_business" />.
        </Typography>
      </ContentContainer>
    </CanvasView>
  );
};

export default FamilyBusinessPartners;
