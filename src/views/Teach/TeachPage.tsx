import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../../components/shared/ContentContainer';
import { Typography } from '../../components/shared/Typography';
import { teachPageContent } from '../../i18n/pages/teach';
import { TeachBoard } from './TeachBoard';
import { TeachScreeningForm } from './TeachScreeningForm';

const cardStyle = {
  textAlign: 'left' as const,
  background: 'var(--white)',
  color: 'var(--text-dark)',
  border: '3px solid var(--primary-blue)',
  boxShadow: 'var(--shadow-lg)',
};

const paragraphSx = {
  marginTop: 'var(--spacing-lg)',
  lineHeight: 1.5,
};

export const TeachPage = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={cardStyle}>
        <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
          {teachPageContent.heroTitle}
        </Typography>
        <Typography variant="body1" sx={paragraphSx}>
          {teachPageContent.heroLead}
        </Typography>
        <Typography variant="body1" sx={paragraphSx}>
          {teachPageContent.heroBlocks}
        </Typography>
        <Typography variant="body1" sx={paragraphSx}>
          {teachPageContent.heroKids}
        </Typography>
        <Typography variant="body1" sx={paragraphSx}>
          {teachPageContent.heroExperience}
        </Typography>
        <Typography variant="body1" sx={paragraphSx}>
          {teachPageContent.heroContribution}
        </Typography>
        <Typography variant="body1" sx={paragraphSx}>
          {teachPageContent.heroReply}
        </Typography>
      </ContentContainer>

      <ContentContainer id="teach-screening" variant="card" spacing="lg" style={cardStyle}>
        <TeachScreeningForm />
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" hoverLift={false} style={cardStyle}>
        <Typography variant="h2" sx={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>
          {teachPageContent.hoursTitle}
        </Typography>
        <Typography variant="body1" sx={paragraphSx}>
          {teachPageContent.hoursNote}
        </Typography>
        <TeachBoard />
      </ContentContainer>
    </CanvasView>
  );
};

export default TeachPage;
