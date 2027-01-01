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
import { philosophyContent } from '../i18n/pages/philosophy';

export const Philosophy = () => {
  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          {philosophyContent.educationTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {philosophyContent.educationLead}
        </Typography>
      </ContentContainer>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {philosophyContent.introTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {philosophyContent.introText}
        </Typography>
      </ContentContainer>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {philosophyContent.differenceTitle}
        </Typography>
        <ul style={{ margin: '24px 0 0', paddingLeft: '1.25rem', lineHeight: 1.5 }}>
          {philosophyContent.differenceItems.map(item => (
            <li key={item} style={{ marginTop: '12px' }}>
              {item}
            </li>
          ))}
        </ul>
      </ContentContainer>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {philosophyContent.environmentTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {philosophyContent.environmentText}
        </Typography>
      </ContentContainer>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {philosophyContent.joinTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          {philosophyContent.joinText}
        </Typography>
      </ContentContainer>
      <RelatedPages paths={['/teachers', '/schedule']} />
      <NextStep track="both" lead="tour" ctaLocation="philosophy" />
    </CanvasView>
  );
};
