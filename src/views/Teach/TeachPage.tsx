import { Button } from '@mui/material';
import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../../components/shared/ContentContainer';
import RelatedPages from '../../components/shared/RelatedPages';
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

const openHours = () => {
  const details = document.getElementById('hours');
  if (details instanceof HTMLDetailsElement) {
    details.open = true;
  }
};

export const TeachPage = () => {
  return (
    <CanvasView>
      <ContentContainer
        id='teach-screening'
        variant='card'
        spacing='lg'
        hoverLift={false}
        style={{
          ...pageCardStyle,
          marginTop: 'var(--spacing-xl)',
          marginBottom: 'var(--spacing-xl)',
          padding: 'var(--spacing-xl) var(--spacing-lg)'
        }}
        className={`${styles.hero} ${styles.heroCard} ${styles.anchor}`}
      >
        <Typography variant='h1' sx={{ ...pageH1Sx, marginBottom: 0 }}>
          {teachPageContent.heroTitle}
        </Typography>
        <Typography variant='body1' className={styles.heroDescription}>
          {teachPageContent.heroDescription}
        </Typography>
        <TeachScreeningForm />
        <Button
          component='a'
          href='#hours'
          variant='outlined'
          onClick={openHours}
          sx={{ ...pageButtonSx, alignSelf: 'flex-start' }}
        >
          {teachPageContent.hoursTitle}
        </Button>
      </ContentContainer>

      <TeachDetails />
      <RelatedPages paths={['/teach/record', '/parent-involvement']} />
    </CanvasView>
  );
};

export default TeachPage;
