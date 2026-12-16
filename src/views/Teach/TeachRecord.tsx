import { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../../components/shared/ContentContainer';
import { Typography } from '../../components/shared/Typography';
import { teachPageContent } from '../../i18n/pages/teach';
import { fetchBoard, fetchLeaderboard } from '../../teach/api';
import { loadTeachEmail, loadTeachName } from '../../teach/browser';
import { SHOW_CONTRIBUTOR_NAMES } from '../../teach/config';
import { normalizeEmail } from '../../teach/model';
import { defaultWeekStart, formatHours } from '../../teach/time';
import { LeaderboardEntry, MineSummary } from '../../teach/types';

const cardStyle = {
  textAlign: 'left' as const,
  background: 'var(--white)',
  color: 'var(--text-dark)',
  border: '3px solid var(--primary-blue)',
  boxShadow: 'var(--shadow-lg)',
};

export const TeachRecord = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [mine, setMine] = useState<MineSummary | null>(null);
  const [name] = useState(loadTeachName);
  const [email] = useState(() => normalizeEmail(loadTeachEmail()));

  useEffect(() => {
    let cancelled = false;
    if (SHOW_CONTRIBUTOR_NAMES) {
      fetchLeaderboard()
        .then(result => {
          if (!cancelled) {
            setEntries(result.leaderboard);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setEntries([]);
          }
        });
    }
    const week = defaultWeekStart(new Date());
    if (email && week) {
      fetchBoard(week, email)
        .then(board => {
          if (!cancelled) {
            setMine(board.mine);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setMine(null);
          }
        });
    }
    return () => {
      cancelled = true;
    };
  }, [email]);

  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={cardStyle}>
        <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
          {teachPageContent.recordTitle}
        </Typography>
        {name && mine && (
          <Typography variant="body1" sx={{ marginTop: 'var(--spacing-md)' }}>
            {name}: {teachPageContent.confirmedLabel} {formatHours(mine.confirmedHours)}. {teachPageContent.pendingLabel}: {formatHours(mine.pendingHours)}.
          </Typography>
        )}
        {SHOW_CONTRIBUTOR_NAMES &&
          (entries.length === 0 ? (
            <Typography variant="body1" sx={{ marginTop: 'var(--spacing-md)' }}>
              {teachPageContent.leaderboardEmpty}
            </Typography>
          ) : (
            <ol>
              {entries.map(entry => (
                <li key={entry.family}>
                  <Typography variant="body1">
                    {entry.family} · {formatHours(entry.hours)}
                  </Typography>
                </li>
              ))}
            </ol>
          ))}
        <Button component={RouterLink} to="/teach" variant="outlined" sx={{ marginTop: 2 }}>
          {teachPageContent.recordBack}
        </Button>
      </ContentContainer>
    </CanvasView>
  );
};
