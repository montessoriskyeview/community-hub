import { useEffect, useMemo, useState } from 'react';
import { Alert, Button, TextField } from '@mui/material';
import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../../components/shared/ContentContainer';
import { Typography } from '../../components/shared/Typography';
import { ACTIVITY_BY_ID } from '../../teach/config';
import { fetchReview, submitReview } from '../../teach/api';
import { defaultWeekStart, formatDayLabel, formatSlotRange, reviewWeekShift } from '../../teach/time';
import { ReviewClaim } from '../../teach/types';
import { AdminGate } from './AdminGate';

const cardStyle = {
  textAlign: 'left' as const,
  background: 'var(--white)',
  border: '3px solid var(--primary-blue)',
};

const ClaimRow = ({
  claim,
  busy,
  onDecide,
}: {
  claim: ReviewClaim;
  busy: boolean;
  onDecide: (claim: ReviewClaim, decision: 'approve' | 'deny', reason: string) => void;
}) => {
  const [reason, setReason] = useState('');
  const activity = ACTIVITY_BY_ID[claim.activity];
  return (
    <li style={{ listStyle: 'none', marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid var(--light-gray)' }}>
      <Typography variant="body1" sx={{ fontWeight: 700 }}>
        {activity?.label} · {formatDayLabel(claim.date)} · {formatSlotRange(claim.start)}
        {claim.past ? ' · past' : ''}
      </Typography>
      <Typography variant="body2">
        {claim.name} · {claim.family} · {claim.email}
      </Typography>
      <Typography variant="body2">
        {claim.status}
        {claim.lessonTitle ? ` · Lesson: ${claim.lessonTitle}` : ''}
        {claim.lessonSource === 'hub' ? ' · Hub curriculum' : ''}
        {claim.denyReason ? ` · ${claim.denyReason}` : ''}
      </Typography>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
        {claim.status !== 'confirmed' && (
          <Button type="button" variant="contained" disabled={busy} onClick={() => onDecide(claim, 'approve', '')}>
            Approve
          </Button>
        )}
        {claim.status !== 'denied' && (
          <Button type="button" variant="outlined" color="warning" disabled={busy} onClick={() => onDecide(claim, 'deny', reason)}>
            {claim.status === 'pending' ? 'Deny' : 'Remove'}
          </Button>
        )}
      </div>
      {claim.status !== 'denied' && (
        <TextField
          label="Reason if you deny or remove"
          value={reason}
          onChange={event => setReason(event.target.value)}
          size="small"
          fullWidth
          sx={{ marginTop: 1 }}
        />
      )}
    </li>
  );
};

const ReviewDesk = ({ secret, reject }: { secret: string; reject: () => void }) => {
  const openedAt = useMemo(() => new Date(), []);
  const [week, setWeek] = useState<string | null>(() => defaultWeekStart(openedAt));
  const [claims, setClaims] = useState<ReviewClaim[]>([]);
  const [earlier, setEarlier] = useState<ReviewClaim[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [reload, setReload] = useState(0);
  const [pendingOnly, setPendingOnly] = useState(true);

  useEffect(() => {
    if (!week) {
      return undefined;
    }
    let cancelled = false;
    setBusy(true);
    fetchReview(week, secret)
      .then(result => {
        if (cancelled) {
          return;
        }
        setClaims(result.claims);
        setEarlier(result.earlierPending);
        setError('');
      })
      .catch((reason: Error) => {
        if (cancelled) {
          return;
        }
        if (/password/i.test(reason.message)) {
          reject();
        }
        setError(reason.message);
      })
      .finally(() => {
        if (!cancelled) {
          setBusy(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [week, secret, reload, reject]);

  const decide = async (claim: ReviewClaim, decision: 'approve' | 'deny', reason: string) => {
    setBusy(true);
    setError('');
    try {
      await submitReview(secret, {
        claimId: claim.id,
        weekStart: claim.weekStart,
        decision,
        reason,
      });
      setReload(value => value + 1);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'That signup could not be updated.';
      if (/password/i.test(message)) {
        reject();
      }
      setError(message);
      setBusy(false);
    }
  };

  const visible = pendingOnly ? claims.filter(claim => claim.status === 'pending') : claims;
  const previous = week ? reviewWeekShift(week, -1) : null;
  const next = week ? reviewWeekShift(week, 1) : null;

  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={cardStyle}>
        <Typography variant="h1" sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}>
          Review teaching requests
        </Typography>
        <Typography variant="body1" sx={{ marginY: 'var(--spacing-md)' }}>
          Approve the kindergarten and structured free time requests this week needs. Removing a confirmed signup frees that spot.
        </Typography>
        {error && <Alert severity="warning" sx={{ marginBottom: 2 }}>{error}</Alert>}
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 16 }}>
          <Button type="button" variant="outlined" disabled={!previous} onClick={() => previous && setWeek(previous)}>
            Previous week
          </Button>
          <Typography variant="body1" sx={{ fontWeight: 700 }}>
            Week of {week ? formatDayLabel(week) : ''}
          </Typography>
          <Button type="button" variant="outlined" disabled={!next} onClick={() => next && setWeek(next)}>
            Next week
          </Button>
        </div>
        <Button type="button" variant="text" onClick={() => setPendingOnly(value => !value)}>
          {pendingOnly ? 'Show every signup this week' : 'Show pending only'}
        </Button>
        {earlier.length > 0 && (
          <>
            <Typography variant="h2" sx={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginTop: 2 }}>
              Still waiting from earlier weeks
            </Typography>
            <ul style={{ padding: 0 }}>
              {earlier.map(claim => (
                <ClaimRow key={claim.id} claim={claim} busy={busy} onDecide={decide} />
              ))}
            </ul>
          </>
        )}
        <Typography variant="h2" sx={{ fontSize: 'var(--text-xl)', fontWeight: 700, marginTop: 2 }}>
          This week
        </Typography>
        {visible.length === 0 ? (
          <Typography variant="body1">Nothing is waiting in this view.</Typography>
        ) : (
          <ul style={{ padding: 0 }}>
            {visible.map(claim => (
              <ClaimRow key={claim.id} claim={claim} busy={busy} onDecide={decide} />
            ))}
          </ul>
        )}
      </ContentContainer>
    </CanvasView>
  );
};

export const TeachReview = () => (
  <AdminGate
    title="Review teaching requests"
    intro="This page is not linked from the site. Enter the director password to approve or deny signups."
  >
    {(secret, reject) => <ReviewDesk secret={secret} reject={reject} />}
  </AdminGate>
);
