import { Avatar } from '@mui/material';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { NextStep } from '../components/shared/NextStep';
import RelatedPages from '../components/shared/RelatedPages';
import { Typography } from '../components/shared/Typography';
import {
  pageBodySx,
  pageCardStyle,
  pageH1Sx,
  pageH2Sx,
} from '../components/shared/pageStyles';
import { TEACHER_PROFILES, TeacherProfile } from '../i18n/entities/teachers';
import { teachersPageContent } from '../i18n/pages/teachers';

const badgeLabels = (teacher: TeacherProfile): string[] => {
  const extra = teacher.extra;
  if (!extra) {
    return [];
  }
  const labels: string[] = [];
  if (extra.certifications) {
    labels.push('Certifications');
  }
  if (extra.firstAid) {
    labels.push('First aid training');
  }
  if (extra.professionalEducator) {
    labels.push('5+ years as a professional educator');
  }
  return labels;
};

export const Teachers = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          {teachersPageContent.heroTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachersPageContent.heroDescription}
        </Typography>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {teachersPageContent.safetyTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachersPageContent.safetyDescription}
        </Typography>
      </ContentContainer>

      {TEACHER_PROFILES.filter(teacher => !teacher.hidden).map(teacher => (
        <ContentContainer key={teacher.name} variant="card" spacing="lg" style={pageCardStyle}>
          <Avatar
            src={teacher.image}
            alt={`${teacher.name} ${teachersPageContent.photoAltSuffix}`}
            sx={{
              width: 120,
              height: 120,
              border: '1px solid var(--color-decorative-1)',
            }}
          />
          <Typography variant="h2" sx={pageH2Sx}>
            {teacher.name}
          </Typography>
          <Typography variant="body1" sx={pageBodySx}>
            {teacher.title}
          </Typography>
          {badgeLabels(teacher).length > 0 && (
            <ul style={{ margin: '24px 0 0', paddingLeft: '1.25rem', lineHeight: 1.5 }}>
              {badgeLabels(teacher).map(label => (
                <li key={label}>{label}</li>
              ))}
            </ul>
          )}
          <Typography variant="body1" sx={{ ...pageBodySx, whiteSpace: 'pre-line' }}>
            {teacher.bio}
          </Typography>
        </ContentContainer>
      ))}

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {teachersPageContent.montessoriDifferenceTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachersPageContent.montessoriDifferenceDescription}
        </Typography>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {teachersPageContent.learnMoreTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {teachersPageContent.learnMoreDescription}
        </Typography>
      </ContentContainer>

      <RelatedPages paths={['/philosophy', '/faq']} />
      <NextStep track="both" lead="teach" ctaLocation="teachers" />
    </CanvasView>
  );
};
