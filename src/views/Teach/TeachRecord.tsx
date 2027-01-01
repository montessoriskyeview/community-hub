import { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../../components/shared/ContentContainer';
import RelatedPages from '../../components/shared/RelatedPages';
import { Typography } from '../../components/shared/Typography';
import {
  pageBodySx,
  pageButtonSx,
  pageCardStyle,
  pageH1Sx,
  pageH2Sx,
} from '../../components/shared/pageStyles';
import { teachPageContent } from '../../i18n/pages/teach';
import { fetchBoard, fetchLeaderboard } from '../../teach/api';
import { loadTeachEmail, loadTeachName } from '../../teach/browser';
import { SHOW_CONTRIBUTOR_NAMES } from '../../teach/config';
import { normalizeEmail } from '../../teach/model';
import { defaultWeekStart, formatHours } from '../../teach/time';
import { LeaderboardEntry, MineSummary } from '../../teach/types';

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
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h1" sx={pageH1Sx}>
          {teachPageContent.recordTitle}
        </Typography>
        <Typography variant="body1" sx={pageBodySx}>
          This page records family contribution hours for teaching signups. Teaching time counts toward the family contribution.
        </Typography>
        {name && mine && (
          <Typography variant="body1" sx={pageBodySx}>
            {name}: {teachPageContent.confirmedLabel} {formatHours(mine.confirmedHours)}. {teachPageContent.pendingLabel}: {formatHours(mine.pendingHours)}.
          </Typography>
        )}
      </ContentContainer>
      <ContentContainer variant="card" spacing="lg" style={pageCardStyle}>
        <Typography variant="h2" sx={pageH2Sx}>
          {teachPageContent.leaderboardTitle}
        </Typography>
        {SHOW_CONTRIBUTOR_NAMES &&
          (entries.length === 0 ? (
            <Typography variant="body1" sx={pageBodySx}>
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
        <Button
          component={RouterLink}
          to="/teach"
          variant="contained"
          sx={{ ...pageButtonSx, marginTop: 'var(--spacing-lg)', alignSelf: 'flex-start' }}
        >
          Teach with us
        </Button>
        <Button
          component={RouterLink}
          to="/teach"
          variant="outlined"
          sx={{ ...pageButtonSx, marginTop: 'var(--spacing-lg)', alignSelf: 'flex-start' }}
        >
          {teachPageContent.recordBack}
        </Button>
      </ContentContainer>
      <RelatedPages paths={['/teach', '/parent-involvement']} />
    </CanvasView>
  );
};
