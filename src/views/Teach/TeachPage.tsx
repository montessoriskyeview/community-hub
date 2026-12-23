import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@mui/material';
import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../../components/shared/ContentContainer';
import { Typography } from '../../components/shared/Typography';
import {
  pageBodySx,
  pageButtonSx,
  pageCardStyle,
  pageH1Sx,
  pageH2Sx,
} from '../../components/shared/pageStyles';
import { teachPageContent } from '../../i18n/pages/teach';
import { TeachBoard } from './TeachBoard';
import { TeachScreeningForm } from './TeachScreeningForm';

export const TeachPage = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          {teachPageContent.heroTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachPageContent.heroLead}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachPageContent.heroBlocks}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachPageContent.heroKids}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachPageContent.heroExperience}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachPageContent.heroContribution}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachPageContent.heroReply}
        </Typography>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          Who it is for
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Teach with us, mama. Bring your kids. Substitute moms enroll their own children too. Part-time enrollment is fine, so your kids learn alongside the children you teach.
        </Typography>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          How to sign up
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Send a request with your name, phone, email, teaching experience, the ages you would teach, and when you are available. We reply within 48 hours to schedule a short screening chat. Already screened? We reach out within 24 hours.
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Ages you can offer to teach: preschool-aged, kindergarten, lower elementary, upper elementary, and middle school.
        </Typography>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {teachPageContent.vettingHeading}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachPageContent.vettingParagraph}
        </Typography>
      </ContentContainer>

      <ContentContainer id="teach-screening" variant="card" spacing="lg" style={pageCardStyle}>
        <TeachScreeningForm />
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" hoverLift={false} style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {teachPageContent.hoursTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachPageContent.hoursNote}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Half-hour blocks run from 9:00 to 4:00. Choose up to 8 half hours. An empty block is not confirmed when you select it. The director approves or denies the request.
        </Typography>
        <TeachBoard />
        <Button
          component={RouterLink}
          to="/teach/record"
          variant="outlined"
          sx={{ ...pageButtonSx, marginTop: 'var(--spacing-lg)', alignSelf: 'flex-start' }}
        >
          {teachPageContent.recordLink}
        </Button>
      </ContentContainer>
    </CanvasView>
  );
};

export default TeachPage;
