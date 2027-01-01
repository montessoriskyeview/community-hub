import { useEffect, useRef } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@mui/material';
import { ContentContainer } from '../../components/shared/ContentContainer';
import { Typography } from '../../components/shared/Typography';
import { pageButtonSx, pageH2Sx } from '../../components/shared/pageStyles';
import { teachPageContent } from '../../i18n/pages/teach';
import { TeachBoard } from './TeachBoard';
import styles from './teach-page.module.css';

interface TeachDetailSection {
  id: string;
  title: string;
  paragraphs: readonly string[];
}

const DETAIL_SECTIONS: readonly TeachDetailSection[] = [
  {
    id: 'who-it-is-for',
    title: teachPageContent.whoHeading,
    paragraphs: [teachPageContent.whoParagraph],
  },
  {
    id: 'how-teaching-works',
    title: teachPageContent.teachingHeading,
    paragraphs: [
      teachPageContent.heroLead,
      teachPageContent.heroBlocks,
      teachPageContent.heroExperience,
      teachPageContent.heroContribution,
    ],
  },
  {
    id: 'how-to-sign-up',
    title: teachPageContent.signupHeading,
    paragraphs: [
      teachPageContent.signupParagraph,
      teachPageContent.signupAges,
      teachPageContent.heroReply,
    ],
  },
  {
    id: 'how-we-vet',
    title: teachPageContent.vettingHeading,
    paragraphs: [teachPageContent.vettingParagraph],
  },
];

const openHoursFromHash = (details: HTMLDetailsElement | null) => {
  if (!details || typeof window === 'undefined') {
    return;
  }
  if (window.location.hash === '#hours') {
    details.open = true;
  }
};

export const TeachDetails = () => {
  const hoursRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const syncHours = () => openHoursFromHash(hoursRef.current);
    syncHours();
    window.addEventListener('hashchange', syncHours);
    return () => window.removeEventListener('hashchange', syncHours);
  }, []);

  return (
    <ContentContainer
      variant="card"
      spacing="lg"
      hoverLift={false}
      className={styles.detailsCard}
    >
      <Typography variant="h2" sx={pageH2Sx} className={styles.detailsHeading}>
        {teachPageContent.detailsHeading}
      </Typography>
      <div className={styles.detailsMenu}>
        {DETAIL_SECTIONS.map(section => (
          <details key={section.id} className={styles.item} id={section.id}>
            <summary className={styles.summary}>
              <Typography variant="h3" component="h3" className={styles.summaryTitle}>
                {section.title}
              </Typography>
            </summary>
            <div className={styles.body}>
              {section.paragraphs.map(paragraph => (
                <Typography key={paragraph} variant="body1" component="p">
                  {paragraph}
                </Typography>
              ))}
            </div>
          </details>
        ))}

        <details ref={hoursRef} className={`${styles.item} ${styles.anchor}`} id="hours">
          <summary className={styles.summary}>
            <Typography variant="h3" component="h3" className={styles.summaryTitle}>
              {teachPageContent.hoursTitle}
            </Typography>
          </summary>
          <div className={styles.hoursBody}>
            <Typography variant="body1" className={styles.hoursNote}>
              {teachPageContent.hoursNote}
            </Typography>
            <Typography variant="body1" className={styles.hoursNote}>
              {teachPageContent.hoursBlocks}
            </Typography>
            <TeachBoard />
            <Button
              component={RouterLink}
              to="/teach/record"
              variant="outlined"
              className={styles.recordLink}
              sx={pageButtonSx}
            >
              {teachPageContent.recordLink}
            </Button>
          </div>
        </details>
      </div>
    </ContentContainer>
  );
};

export default TeachDetails;
