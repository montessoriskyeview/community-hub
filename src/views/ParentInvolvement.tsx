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
import { contributionSentence } from '../config/publicCopy';
import { parentInvolvementContent } from '../i18n/pages/parentInvolvement';
import { TeachTeaser } from './Teach/TeachTeaser';

export const ParentInvolvement = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          {parentInvolvementContent.heroTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {parentInvolvementContent.heroDescription}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {contributionSentence}
        </Typography>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          Teach with us
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          Families can share their talents and teach alongside their children. Teaching time counts toward the family contribution.
        </Typography>
        <TeachTeaser />
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {parentInvolvementContent.workHoursTitle}
        </Typography>
        <ul style={{ margin: '24px 0 0', paddingLeft: '1.25rem', lineHeight: 1.5 }}>
          {parentInvolvementContent.workHoursItems.map(item => (
            <li key={item} style={{ marginTop: '12px' }}>
              {item}
            </li>
          ))}
        </ul>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {parentInvolvementContent.volunteerSectionTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {parentInvolvementContent.volunteerSectionDescription}
        </Typography>
        {parentInvolvementContent.volunteerOpportunities.map(opportunity => (
          <div key={opportunity.title}>
            <Typography variant="h2" sx={{ ...pageH2Sx, fontSize: 'var(--text-2xl)', marginTop: 'var(--spacing-lg)' }}>
              {opportunity.title}
            </Typography>
            <Typography variant="body1" sx={pageBodySx}>
              {opportunity.description}
            </Typography>
            <Typography variant="body1" sx={pageBodySx}>
              Time commitment: {opportunity.timeCommitment}. Skills: {opportunity.skills}.
            </Typography>
          </div>
        ))}
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {parentInvolvementContent.governanceTitle}
        </Typography>
        <ul style={{ margin: '24px 0 0', paddingLeft: '1.25rem', lineHeight: 1.5 }}>
          {parentInvolvementContent.governanceItems.map(item => (
            <li key={item} style={{ marginTop: '12px' }}>
              {item}
            </li>
          ))}
        </ul>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {parentInvolvementContent.benefitsTitle}
        </Typography>
        {parentInvolvementContent.benefitsItems.map(item => (
          <Typography key={item} variant="body1" sx={pageBodySx}>
            {item}
          </Typography>
        ))}
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {parentInvolvementContent.ctaTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {parentInvolvementContent.ctaDescription}
        </Typography>
      </ContentContainer>

      <RelatedPages paths={['/teach', '/donations', '/teach/record']} />
      <NextStep track="both" lead="teach" ctaLocation="parent_involvement" />
    </CanvasView>
  );
};
