import { useEffect, useState } from 'react';
import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { Typography } from '../../components/shared/Typography';
import { teachPageContent } from '../../i18n/pages/teach';
import { fetchLeaderboard } from '../../teach/api';
import { SHOW_CONTRIBUTOR_NAMES } from '../../teach/config';
import { LeaderboardEntry } from '../../teach/types';
import { formatHours } from '../../teach/time';

export const TeachTeaser = () => {
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    if (!SHOW_CONTRIBUTOR_NAMES) {
      return undefined;
    }
    let cancelled = false;
    fetchLeaderboard()
      .then(result => {
        if (!cancelled) {
          setEntries(result.leaderboard.slice(0, 3));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setEntries(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <>
      <Typography
        variant="body1"
        sx={{
          color: 'var(--text-dark)',
          fontSize: 'var(--text-lg)',
          lineHeight: 'var(--leading-loose)',
          fontWeight: 400,
          marginBottom: 'var(--spacing-md)',
        }}
      >
        {teachPageContent.parentBlurb}
      </Typography>
      {SHOW_CONTRIBUTOR_NAMES && entries && entries.length > 0 && (
        <ol style={{ textAlign: 'left', margin: '0 auto var(--spacing-md)', maxWidth: 360 }}>
          {entries.map(entry => (
            <li key={entry.family}>
              <Typography variant="body1">
                {entry.family} · {formatHours(entry.hours)}
              </Typography>
            </li>
          ))}
        </ol>
      )}
      <Button component={RouterLink} to="/teach" variant="contained">
        {teachPageContent.parentCta}
      </Button>
    </>
  );
};
