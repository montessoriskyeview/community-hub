import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import { Typography } from '../../components/shared/Typography';
import { statusBanner } from '../../config/publicCopy';
import { ContributionTable, ScheduleCard } from './ContributionTable';

export const Schedule = () => {
  return (
    <CanvasView>
      <ScheduleCard>
        <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
          Schedule & Contribution
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          {statusBanner}
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-lg)', lineHeight: 1.5 }}>
          Preschool-aged through 8th grade. Kindergarten is its own program. Middle school runs through 8th grade.
        </Typography>
        <div style={{ marginTop: 'var(--spacing-lg)' }}>
          <ContributionTable />
        </div>
      </ScheduleCard>
    </CanvasView>
  );
};
