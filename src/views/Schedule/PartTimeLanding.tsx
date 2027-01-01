import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import RelatedPages from '../../components/shared/RelatedPages';
import { Typography } from '../../components/shared/Typography';
import { partTimeSchedule } from '../../config/publicCopy';
import { ContributionTable, ScheduleCard } from './ContributionTable';

export const PartTimeLanding = () => {
  return (
    <CanvasView>
      <ScheduleCard>
        <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
          {partTimeSchedule.name}
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          {partTimeSchedule.schedule}. {partTimeSchedule.donation}. {partTimeSchedule.bestFor}
        </Typography>
        <div style={{ marginTop: 'var(--spacing-lg)' }}>
          <ContributionTable />
        </div>
      </ScheduleCard>
      <RelatedPages paths={['/schedule', '/schedule/full-time', '/donations']} />
    </CanvasView>
  );
};
