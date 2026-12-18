import type { ReactNode } from 'react';
import { ContentContainer } from '../../components/shared/ContentContainer';
import { FormActionButton } from '../../components/shared/FormActionButton';
import { HorizontalScroll } from '../../components/shared/HorizontalScroll';
import { Typography } from '../../components/shared/Typography';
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
      <FormActionButton
        to="/tour"
        ctaLocation="schedule"
        sx={{ padding: '16px 32px', marginTop: 'var(--spacing-lg)', alignSelf: 'flex-start' }}
      >
        Book a tour
      </FormActionButton>
    </>
  );
};

export const ScheduleCard = ({ children }: { children: ReactNode }) => (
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
    {children}
  </ContentContainer>
);
