import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@mui/material';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { CollapseContainer } from '../components/shared/CollapseContainer';
import { ContentContainer } from '../components/shared/ContentContainer';
import { FormActionButton } from '../components/shared/FormActionButton';
import RelatedPages from '../components/shared/RelatedPages';
import { Typography } from '../components/shared/Typography';
import EmailAddress from '../components/shared/EmailAddress';
import { PhoneContact } from '../components/shared/PhoneContact';
import {
  area,
  everyLearnerLead,
  everyLearnerOfferings,
  everyLearnerTitle,
  familyCommunityParagraphs,
  familyCommunityTitle,
  homeHeroParagraphs,
  homeHeroTitle,
  joinCommunityParagraphs,
  joinCommunityTitle,
  moreSupportParagraphs,
  moreSupportTitle,
  moreThanAcademicsParagraphs,
  moreThanAcademicsTitle,
  organizationName,
  privacySentence,
  teachApplyLabel,
  teachInviteParagraph,
  teachInviteTitle,
} from '../config/publicCopy';
import { ContributionTable } from './Schedule/ContributionTable';
import {
  homeHeroImageSizes,
  homeHeroImageSrc,
  homeHeroImageSrcSet
} from './homeHeroImage';

const cardStyle = {
  textAlign: 'left' as const,
  background: 'var(--color-background)',
  color: 'var(--color-text)',
  border: '1px solid var(--color-decorative-1)',
  boxShadow: 'none'
};

const buttonSx = {
  minHeight: 44,
  padding: '16px 32px'
};

const paragraphSx = {
  marginTop: 'var(--spacing-lg)',
  lineHeight: 1.5
};

const Paragraphs = ({ items }: { items: readonly string[] }) => (
  <>
    {items.map(text => (
      <Typography key={text} variant='body1' sx={paragraphSx}>
        {text}
      </Typography>
    ))}
  </>
);

export const Home = () => {
  return (
    <CanvasView>
      <ContentContainer variant='card' spacing='lg' style={cardStyle}>
        <img
          srcSet={homeHeroImageSrcSet}
          sizes={homeHeroImageSizes}
          src={homeHeroImageSrc}
          alt='Children gathered on the lawn with a guide in front of the Skye Canyon campus'
          width={2048}
          height={1536}
          loading='eager'
          decoding='async'
          // React 18.2 ignores the camelCase fetchPriority prop, so Lighthouse
          // never saw fetchpriority=high. The lowercase attribute is forwarded.
          {...{ fetchpriority: 'high' }}
          style={{
            display: 'block',
            width: '100%',
            height: 'auto',
            maxHeight: 420,
            aspectRatio: '2048 / 1536',
            borderRadius: 'var(--radius-md)',
            objectFit: 'contain'
          }}
        />
        <Typography
          variant='h1'
          sx={{
            fontSize: 'var(--text-4xl)',
            fontWeight: 700,
            marginTop: 'var(--spacing-lg)'
          }}
        >
          {homeHeroTitle}
        </Typography>
        {homeHeroParagraphs.map(text => (
          <Typography key={text} variant='body1' sx={paragraphSx}>
            {text}
          </Typography>
        ))}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            marginTop: 'var(--spacing-lg)'
          }}
        >
          <FormActionButton to='/tour' ctaLocation='home_hero' sx={buttonSx}>
            Schedule a Tour
          </FormActionButton>
          <Button
            component={RouterLink}
            to='/contact'
            variant='outlined'
            sx={buttonSx}
          >
            Contact Us
          </Button>
        </div>
      </ContentContainer>

      <CollapseContainer
        title={moreThanAcademicsTitle}
        spacing='lg'
        testId='more-than-academics'
        content={<Paragraphs items={moreThanAcademicsParagraphs} />}
      />

      <CollapseContainer
        title={moreSupportTitle}
        spacing='lg'
        testId='more-support'
        content={<Paragraphs items={moreSupportParagraphs} />}
      />

      <CollapseContainer
        title={familyCommunityTitle}
        spacing='lg'
        testId='family-community'
        content={<Paragraphs items={familyCommunityParagraphs} />}
      />

      <div id='programs' style={{ scrollMarginTop: '5rem' }}>
        <CollapseContainer
          title={everyLearnerTitle}
          spacing='lg'
          testId='every-learner'
          content={
            <>
              <Typography variant='body1' sx={{ lineHeight: 1.5 }}>
                {everyLearnerLead}
              </Typography>
              <Typography variant='body1' sx={paragraphSx}>
                Our learning community offers:
              </Typography>
              <ul style={{ marginTop: 'var(--spacing-lg)', paddingLeft: '1.5rem' }}>
                {everyLearnerOfferings.map(item => (
                  <li key={item} style={{ marginTop: 'var(--spacing-md)', lineHeight: 1.5 }}>
                    {item}
                  </li>
                ))}
              </ul>
            </>
          }
        />
      </div>

      <CollapseContainer
        title='Contributions'
        spacing='lg'
        testId='contributions'
        content={<ContributionTable />}
      />

      <CollapseContainer
        title='Teach with us'
        spacing='lg'
        testId='teach-with-us'
        content={
          <>
            <Typography variant='body1' sx={{ lineHeight: 1.5 }}>
              {teachInviteTitle}
            </Typography>
            <Typography variant='body1' sx={paragraphSx}>
              {teachInviteParagraph}
            </Typography>
            <Button
              component={RouterLink}
              to='/teach'
              variant='contained'
              sx={{
                ...buttonSx,
                marginTop: 'var(--spacing-lg)'
              }}
            >
              {teachApplyLabel}
            </Button>
          </>
        }
      />

      <CollapseContainer
        title='Meet Hannah'
        spacing='lg'
        testId='meet-hannah'
        content={
          <>
            <Typography variant='body1' sx={{ lineHeight: 1.5 }}>
              Hannah Olsen is Director and a mother of four.
            </Typography>
            <Button
              component={RouterLink}
              to='/teachers'
              variant='outlined'
              sx={{
                ...buttonSx,
                marginTop: 'var(--spacing-lg)'
              }}
            >
              Our teachers
            </Button>
          </>
        }
      />

      <CollapseContainer
        title='Questions'
        spacing='lg'
        testId='questions'
        content={
          <>
            <Typography variant='body1' sx={{ lineHeight: 1.5 }}>
              {area} {privacySentence}
            </Typography>
            <Button
              component={RouterLink}
              to='/faq'
              variant='outlined'
              sx={{
                ...buttonSx,
                marginTop: 'var(--spacing-lg)'
              }}
            >
              FAQ
            </Button>
          </>
        }
      />

      <CollapseContainer
        title='Campus life'
        spacing='lg'
        testId='campus-life'
        content={
          <>
            <Typography variant='body1' sx={{ lineHeight: 1.5 }}>
              Farm Animal Time: hands-on time with farm animals as part of campus
              life.
            </Typography>
            <Typography variant='body1' sx={paragraphSx}>
              Community Giveaway: a community sharing program through Skye View;
              ask us for current details.
            </Typography>
            <Typography variant='body1' sx={paragraphSx}>
              Spanish: Spanish enrichment is part of the learning experience; ask
              us how it fits each age band.
            </Typography>
          </>
        }
      />

      <ContentContainer variant='card' spacing='lg' style={cardStyle}>
        <Typography
          variant='h2'
          sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}
        >
          {joinCommunityTitle}
        </Typography>
        {joinCommunityParagraphs.map(text => (
          <Typography key={text} variant='body1' sx={paragraphSx}>
            {text}
          </Typography>
        ))}
        <Typography variant='body1' sx={paragraphSx}>
          {organizationName}. {area}
        </Typography>
        <Typography variant='body1' sx={paragraphSx}>
          {privacySentence}
        </Typography>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            marginTop: 'var(--spacing-lg)'
          }}
        >
          <FormActionButton to='/tour' ctaLocation='home_contact' sx={buttonSx}>
            Schedule a Tour
          </FormActionButton>
          <Button
            component={RouterLink}
            to='/contact'
            variant='outlined'
            sx={buttonSx}
          >
            Contact Us
          </Button>
          <PhoneContact variant='button' ctaLocation='home'>
            Call/text
          </PhoneContact>
        </div>
        <Typography variant='body1' sx={paragraphSx}>
          Email us at <EmailAddress ctaLocation='home' />.
        </Typography>
      </ContentContainer>

      <RelatedPages
        paths={['/location', '/farm-animal-time', '/giveaway', '/review', '/parents']}
      />
    </CanvasView>
  );
};
