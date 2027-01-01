import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import RelatedPages from '../../components/shared/RelatedPages';
import { Typography } from '../../components/shared/Typography';
import { fullTimeSchedule } from '../../config/publicCopy';
import { ContributionTable, ScheduleCard } from './ContributionTable';

export const FullTimeLanding = () => {
  return (
    <CanvasView>
      <ScheduleCard>
        <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
          {fullTimeSchedule.name}
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          {fullTimeSchedule.schedule}. {fullTimeSchedule.donation}. {fullTimeSchedule.bestFor}
        </Typography>
        <div style={{ marginTop: 'var(--spacing-lg)' }}>
          <ContributionTable />
        </div>
      </ScheduleCard>
      <RelatedPages paths={['/schedule', '/schedule/part-time', '/donations']} />
    </CanvasView>
  );
};
