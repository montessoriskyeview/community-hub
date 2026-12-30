import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@mui/material';
import { CanvasView } from '../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../components/shared/ContentContainer';
import { FormActionButton } from '../components/shared/FormActionButton';
import { HorizontalScroll } from '../components/shared/HorizontalScroll';
import { Typography } from '../components/shared/Typography';
import EmailAddress from '../components/shared/EmailAddress';
import { PhoneContact } from '../components/shared/PhoneContact';
import {
  // ageBands,
  area,
  contributionSentence,
  flexibleHoursChartNote,
  flexibleHoursLine,
  homeHeroTitle,
  organizationName,
  privacySentence,
  scheduleRows,
  taxSentence
} from '../config/publicCopy';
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
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-md)', lineHeight: 1.5 }}
        >
          Preschool-aged through 8th grade · Openings at every age · Northwest
          Las Vegas (89149)
        </Typography>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 16,
            marginTop: 'var(--spacing-lg)'
          }}
        >
          <FormActionButton to='/tour' ctaLocation='home_hero' sx={buttonSx}>
            Book a tour
          </FormActionButton>
          <Button
            component={RouterLink}
            to='/teach'
            variant='outlined'
            sx={buttonSx}
          >
            Teach with us
          </Button>
        </div>
      </ContentContainer>

      <ContentContainer variant='card' spacing='lg' style={cardStyle}>
        <Typography
          variant='h2'
          sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}
        >
          A day at Skye View
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          Children learn hands-on and outdoors in a small mixed-age community.
          Homeschool moms teach, and we coordinate the schedule.
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          {flexibleHoursLine}
        </Typography>
      </ContentContainer>

      <ContentContainer variant='card' spacing='lg' style={cardStyle}>
        <Typography
          variant='h2'
          sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}
        >
          Donation and contribution
        </Typography>
        <div style={{ marginTop: 'var(--spacing-lg)' }}>
          <HorizontalScroll>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                textAlign: 'left'
              }}
            >
              <thead>
                <tr>
                  <th style={{ padding: '16px' }} />
                  {scheduleRows.map(row => (
                    <th key={row.id} style={{ padding: '16px' }}>
                      {row.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope='row' style={{ padding: '16px' }}>
                    Schedule
                  </th>
                  {scheduleRows.map(row => (
                    <td key={row.id} style={{ padding: '16px' }}>
                      {row.schedule}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope='row' style={{ padding: '16px' }}>
                    Donation
                  </th>
                  {scheduleRows.map(row => (
                    <td key={row.id} style={{ padding: '16px' }}>
                      {row.donation}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope='row' style={{ padding: '16px' }}>
                    Contribution
                  </th>
                  {scheduleRows.map(row => (
                    <td key={row.id} style={{ padding: '16px' }}>
                      {contributionSentence}
                    </td>
                  ))}
                </tr>
                <tr>
                  <th scope='row' style={{ padding: '16px' }}>
                    Best for
                  </th>
                  {scheduleRows.map(row => (
                    <td key={row.id} style={{ padding: '16px' }}>
                      {row.bestFor}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </HorizontalScroll>
          <Typography
            variant='body1'
            sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
          >
            <strong>Need different hours?</strong>
            {flexibleHoursChartNote.slice('Need different hours?'.length)}
          </Typography>
        </div>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          {taxSentence}
        </Typography>
        <Button
          component={RouterLink}
          to='/schedule'
          variant='outlined'
          sx={{
            ...buttonSx,
            marginTop: 'var(--spacing-lg)',
            alignSelf: 'flex-start'
          }}
        >
          Schedule & Contribution
        </Button>
      </ContentContainer>

      <ContentContainer variant='card' spacing='lg' style={cardStyle}>
        <Typography
          variant='h2'
          sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}
        >
          Meet Hannah
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          Hannah Olsen is Director and a mother of four.
        </Typography>
        <Button
          component={RouterLink}
          to='/teachers'
          variant='outlined'
          sx={{
            ...buttonSx,
            marginTop: 'var(--spacing-lg)',
            alignSelf: 'flex-start'
          }}
        >
          Our teachers
        </Button>
      </ContentContainer>

      <ContentContainer variant='card' spacing='lg' style={cardStyle}>
        <Typography
          variant='h2'
          sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}
        >
          Teach with us
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          Teach with us, mama — bring your kids. Teaching time counts toward the
          family contribution.
        </Typography>
        <Button
          component={RouterLink}
          to='/teach'
          variant='contained'
          sx={{
            ...buttonSx,
            marginTop: 'var(--spacing-lg)',
            alignSelf: 'flex-start'
          }}
        >
          Teach with us
        </Button>
      </ContentContainer>

      <ContentContainer variant='card' spacing='lg' style={cardStyle}>
        <Typography
          variant='h2'
          sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}
        >
          Top questions
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          {contributionSentence}
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          {area} {privacySentence}
        </Typography>
        <Button
          component={RouterLink}
          to='/faq'
          variant='outlined'
          sx={{
            ...buttonSx,
            marginTop: 'var(--spacing-lg)',
            alignSelf: 'flex-start'
          }}
        >
          FAQ
        </Button>
      </ContentContainer>

      <ContentContainer variant='card' spacing='lg' style={cardStyle}>
        <Typography
          variant='h2'
          sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}
        >
          Tour and contact
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          {organizationName}. {area}
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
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
            Book a tour
          </FormActionButton>
          <PhoneContact variant='button' ctaLocation='home'>
            Call/text
          </PhoneContact>
        </div>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          Email us at <EmailAddress ctaLocation='home' />.
        </Typography>
      </ContentContainer>

      <ContentContainer variant='card' spacing='lg' style={cardStyle}>
        <Typography variant='body1' sx={{ lineHeight: 1.5 }}>
          Farm Animal Time: hands-on time with farm animals as part of campus
          life.
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-md)', lineHeight: 1.5 }}
        >
          Community Giveaway: a community sharing program through Skye View; ask
          us for current details.
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-md)', lineHeight: 1.5 }}
        >
          Spanish: Spanish enrichment is part of the learning experience; ask us
          how it fits each age band.
        </Typography>
      </ContentContainer>
    </CanvasView>
  );
};

/**
 * 
      <ContentContainer
        variant='card'
        spacing='lg'
        style={cardStyle}
        hidden
        aria-hidden
      >
        <Typography
          variant='h2'
          sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}
        >
          Is this your family?
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          You homeschool in Nevada. We welcome preschool-aged through 8th grade.
          A tour is the next step.
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          {contributionSentence}
        </Typography>
        <FormActionButton
          to='/tour'
          ctaLocation='home_fit'
          sx={{
            ...buttonSx,
            marginTop: 'var(--spacing-lg)',
            alignSelf: 'flex-start'
          }}
        >
          Book a tour
        </FormActionButton>
      </ContentContainer>

      <ContentContainer
        id='programs'
        variant='card'
        spacing='lg'
        style={{ ...cardStyle, scrollMarginTop: '5rem' }}
      >
        <Typography
          variant='h2'
          sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}
        >
          Programs by age
        </Typography>
        <Typography
          variant='body1'
          sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}
        >
          {ageBands.join(' · ')}. Preschool-aged through 8th grade. Kindergarten
          is its own program. Middle school runs through 8th grade.
        </Typography>
      </ContentContainer>

 */
