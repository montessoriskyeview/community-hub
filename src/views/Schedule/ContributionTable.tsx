import type { ReactNode } from 'react';
import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { ContentContainer } from '../../components/shared/ContentContainer';
import { FormActionButton } from '../../components/shared/FormActionButton';
import { HorizontalScroll } from '../../components/shared/HorizontalScroll';
import { Typography } from '../../components/shared/Typography';
import { pageButtonSx, pageCardStyle } from '../../components/shared/pageStyles';
import {
  contributionSentence,
  flexibleHoursChartNote,
  flexibleHoursLine,
  questionsLine,
  scheduleRows,
  taxSentence,
  workedExamplesSentence,
} from '../../config/publicCopy';

const cellStyle = { padding: '16px', verticalAlign: 'top' as const };

export const ContributionTable = () => {
  return (
    <>
      <HorizontalScroll>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <caption style={{ textAlign: 'left', padding: '16px', fontWeight: 700 }}>
            Schedule & Contribution
          </caption>
          <thead>
            <tr>
              <th style={cellStyle} />
              {scheduleRows.map(row => (
                <th key={row.id} scope="col" style={cellStyle}>
                  {row.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row" style={cellStyle}>Schedule</th>
              {scheduleRows.map(row => (
                <td key={row.id} style={cellStyle}>{row.schedule}</td>
              ))}
            </tr>
            <tr>
              <th scope="row" style={cellStyle}>Donation</th>
              {scheduleRows.map(row => (
                <td key={row.id} style={cellStyle}>{row.donation}</td>
              ))}
            </tr>
            <tr>
              <th scope="row" style={cellStyle}>Contribution</th>
              {scheduleRows.map(row => (
                <td key={row.id} style={cellStyle}>{contributionSentence}</td>
              ))}
            </tr>
            <tr>
              <th scope="row" style={cellStyle}>Best for</th>
              {scheduleRows.map(row => (
                <td key={row.id} style={cellStyle}>{row.bestFor}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </HorizontalScroll>
      <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
        <strong>Need different hours?</strong>{flexibleHoursChartNote.slice('Need different hours?'.length)}
      </Typography>
      <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
        {workedExamplesSentence}
      </Typography>
      <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
        {questionsLine}
      </Typography>
      <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
        {flexibleHoursLine}
      </Typography>
      <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
        {taxSentence}
      </Typography>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 'var(--spacing-lg)' }}>
        <FormActionButton to="/tour" ctaLocation="schedule" sx={pageButtonSx}>
          Book a tour
        </FormActionButton>
        <Button component={RouterLink} to="/teach" variant="outlined" sx={pageButtonSx}>
          Teach with us
        </Button>
      </div>
      <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
        A tour is the next step for a family. Homeschool moms can sign up to teach and bring their kids. Teaching time counts toward the family contribution.
      </Typography>
    </>
  );
};

export const ScheduleCard = ({ children }: { children: ReactNode }) => (
  <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
    {children}
  </ContentContainer>
);
