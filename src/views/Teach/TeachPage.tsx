import { Button } from '@mui/material';
import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../../components/shared/ContentContainer';
import { Typography } from '../../components/shared/Typography';
import {
  pageButtonSx,
  pageCardStyle,
  pageH1Sx,
} from '../../components/shared/pageStyles';
import { teachPageContent } from '../../i18n/pages/teach';
import { TeachDetails } from './TeachDetails';
import { TeachScreeningForm } from './TeachScreeningForm';
import styles from './teach-page.module.css';

const focusScreening = () => {
  const target = document.getElementById('teach-screening-title');
  if (!target) {
    return;
  }
  target.focus();
};

export const TeachPage = () => {
  return (
    <CanvasView>
      <ContentContainer
        variant="card"
        spacing="lg"
        style={{
          ...pageCardStyle,
          marginTop: 'var(--spacing-xl)',
          marginBottom: 'var(--spacing-xl)',
          padding: 'var(--spacing-xl) var(--spacing-lg)',
        }}
        className={`${styles.hero} ${styles.heroCard}`}
      >
        <Typography variant="h1" sx={{ ...pageH1Sx, marginBottom: 0 }}>
          {teachPageContent.heroTitle}
        </Typography>
        <Typography variant="body1" className={styles.heroDescription}>
          {teachPageContent.heroDescription}
        </Typography>
        <div className={styles.ctaRow}>
          <Button
            component="a"
            href="#teach-screening"
            variant="contained"
            onClick={focusScreening}
            sx={pageButtonSx}
          >
            {teachPageContent.screeningTitle}
          </Button>
          <Button
            component="a"
            href="#hours"
            variant="outlined"
            onClick={() => {
              const details = document.getElementById('hours');
              if (details instanceof HTMLDetailsElement) {
                details.open = true;
              }
            }}
            sx={pageButtonSx}
          >
            {teachPageContent.hoursTitle}
          </Button>
        </div>
      </ContentContainer>

      <TeachDetails />

      <ContentContainer
        id="teach-screening"
        variant="card"
        spacing="lg"
        className={styles.anchor}
        style={pageCardStyle}
      >
        <TeachScreeningForm />
      </ContentContainer>
    </CanvasView>
  );
};

export default TeachPage;
