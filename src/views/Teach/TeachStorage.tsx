import { useEffect, useState } from 'react';
import { Alert, LinearProgress } from '@mui/material';
import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../../components/shared/ContentContainer';
import { Typography } from '../../components/shared/Typography';
import { fetchStorage } from '../../teach/api';
import { StorageReport } from '../../teach/types';
import { AdminGate } from './AdminGate';

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  if (bytes < 1024 * 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
};

const StorageReportView = ({ secret, reject }: { secret: string; reject: () => void }) => {
  const [report, setReport] = useState<StorageReport | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetchStorage(secret)
      .then(next => {
        if (!cancelled) {
          setReport(next);
          setError('');
        }
      })
      .catch((reason: Error) => {
        if (cancelled) {
          return;
        }
        if (/password/i.test(reason.message)) {
          reject();
        }
        setError(reason.message);
      });
    return () => {
      cancelled = true;
    };
  }, [secret, reject]);

  return (
    <CanvasView>
      <ContentContainer
        variant="card"
        spacing="lg"
        style={{ textAlign: 'left', background: 'var(--white)', border: '3px solid var(--primary-blue)' }}
      >
        <Typography variant="h1" sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}>
          Signup storage
        </Typography>
        <Typography variant="body1" sx={{ marginY: 'var(--spacing-md)' }}>
          This page is not linked from the site. It measures the teaching signup store against the budget we set, and lists the platform caps Netlify publishes.
        </Typography>
        {error && <Alert severity="warning">{error}</Alert>}
        {report && (
          <>
            <Typography variant="h2" sx={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>
              {formatBytes(report.bytes)} of {formatBytes(report.budgetBytes)}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={report.percent}
              aria-label="Signup store usage"
              sx={{ marginY: 2, height: 12, borderRadius: 99 }}
            />
            <Typography variant="body1">
              {report.objects} stored {report.objects === 1 ? 'object' : 'objects'}. Largest is {formatBytes(report.largest)}.
            </Typography>
            <Typography variant="body2" sx={{ marginTop: 1 }}>
              Measured {new Date(report.measuredAt).toLocaleString()}.
            </Typography>
            <ul>
              <li>{report.limits.budgetLabel}</li>
              <li>{report.limits.perObjectLabel}</li>
              <li>{report.limits.metadataLabel}</li>
              <li>{report.limits.functionTmpLabel}</li>
            </ul>
            <Typography variant="body2">{report.limits.quotaNote}</Typography>
          </>
        )}
      </ContentContainer>
    </CanvasView>
  );
};

export const TeachStorage = () => (
  <AdminGate
    title="Signup storage"
    intro="This page is not linked from the site. Enter the director password to see how much signup data is stored."
  >
    {(secret, reject) => <StorageReportView secret={secret} reject={reject} />}
  </AdminGate>
);
