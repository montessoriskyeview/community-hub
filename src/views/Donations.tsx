import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { Typography } from '../components/shared/Typography';
import { taxSentence } from '../config/publicCopy';

export const Donations = () => {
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
          Family contribution
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          Suggested donations and the family contribution are listed on Schedule & Contribution.
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          {taxSentence}
        </Typography>
        <Button
          component={RouterLink}
          to="/schedule"
          variant="contained"
          sx={{ minHeight: 44, padding: '16px 32px', marginTop: 'var(--spacing-lg)', alignSelf: 'flex-start' }}
        >
          View Schedule & Contribution
        </Button>
      </ContentContainer>
    </CanvasView>
  );
};
