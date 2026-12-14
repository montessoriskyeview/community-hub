import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../../components/shared/ContentContainer';
import { Typography } from '../../components/shared/Typography';
import { teachPageContent } from '../../i18n/pages/teach';
import { cancelSignup, fetchBoard, submitSignup } from '../../teach/api';
import {
  dropCancelToken,
  loadCancelTokens,
  loadTeachName,
  saveCancelToken,
  saveTeachName,
} from '../../teach/browser';
import { ACTIVITIES } from '../../teach/config';
import { identityForName, presentBoard } from '../../teach/model';
import {
  defaultWeekStart,
  formatDayLabel,
  formatHours,
  formatSlotRange,
  slotEnded,
} from '../../teach/time';
import { ActivityBoardView, ActivityId, BoardView } from '../../teach/types';

const cellKey = (date: string, start: string): string => `${date}|${start}`;

const cardStyle = {
  textAlign: 'left' as const,
  background: 'var(--white)',
  color: 'var(--text-dark)',
  border: '3px solid var(--primary-blue)',
  boxShadow: 'var(--shadow-lg)',
};

export const TeachPage = () => {
  const openedAt = useMemo(() => new Date(), []);
  const [week, setWeek] = useState<string | null>(() => defaultWeekStart(openedAt));
  const [memberName, setMemberName] = useState(loadTeachName);
  const [board, setBoard] = useState<BoardView | null>(null);
  const [activityId, setActivityId] = useState<ActivityId>('preschool');
  const [pendingSlot, setPendingSlot] = useState<{ date: string; start: string } | null>(null);
  const [draftName, setDraftName] = useState(loadTeachName);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);
  const [tokens, setTokens] = useState(loadCancelTokens);

  const identity = memberName ? identityForName(memberName) : '';

  useEffect(() => {
    if (!week) {
      return undefined;
    }
    let cancelled = false;
    setBoard(null);
    setLoading(true);
    fetchBoard(week, identity)
      .then(next => {
        if (cancelled) {
          return;
        }
        setBoard(next);
        setError('');
      })
      .catch((reason: Error) => {
        if (!cancelled) {
          setError(reason.message || teachPageContent.serviceDown);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [week, identity, reload]);

  const view =
    board ??
    (week ? presentBoard(null, week, openedAt, identity || null, []) : null);
  const activities = [...(view?.coverage ?? []), ...(view?.requests ?? [])];
  const activity =
    activities.find(item => item.id === activityId) ?? activities[0] ?? null;

  const openSlot = (date: string, start: string) => {
    setDraftName(loadTeachName());
    setPendingSlot({ date, start });
    setFormError('');
    setNotice('');
  };

  const closeSlot = () => {
    if (!loading) {
      setPendingSlot(null);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!activity || !pendingSlot) {
      return;
    }
    const nextName = draftName.trim();
    if (!nextName) {
      return;
    }
    saveTeachName(nextName);
    setMemberName(nextName);
    setDraftName(nextName);
    setLoading(true);
    setFormError('');
    setNotice('');
    try {
      const result = await submitSignup({
        name: nextName,
        email: '',
        family: nextName,
        activity: activity.id,
        lessonSource: activity.needsLesson ? 'hub' : null,
        lessonTitle: '',
        slots: [pendingSlot],
      });
      result.claims.forEach(claim => {
        saveCancelToken(claim.id, claim.cancelToken, claim.weekStart);
      });
      setTokens(loadCancelTokens());
      setPendingSlot(null);
      const hours = result.claims.length / 2;
      setNotice(
        result.claims[0]?.status === 'pending'
          ? `Requested ${formatHours(hours)}. The director will approve or deny them.`
          : `Signed up for ${formatHours(hours)}.`
      );
      setReload(value => value + 1);
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : teachPageContent.serviceDown);
    } finally {
      setLoading(false);
    }
  };

  const cancel = async (claimId: string) => {
    const record = tokens[claimId];
    if (!record) {
      return;
    }
    setLoading(true);
    setError('');
    try {
      await cancelSignup({
        claimId,
        token: record.token,
        weekStart: record.weekStart,
      });
      dropCancelToken(claimId);
      setTokens(loadCancelTokens());
      setNotice('That half hour is cancelled.');
      setReload(value => value + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'That half hour could not be cancelled.');
    } finally {
      setLoading(false);
    }
  };

  if (!view || !week) {
    return (
      <CanvasView>
        <ContentContainer variant="card" spacing="lg" style={cardStyle}>
          <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
            {teachPageContent.heroTitle}
          </Typography>
          <Typography variant="body1">{teachPageContent.seasonClosed}</Typography>
        </ContentContainer>
      </CanvasView>
    );
  }

  const days = view.days;
  const byDay = (current: ActivityBoardView | null, date: string) =>
    current?.cells.filter(cell => cell.date === date) ?? [];

  return (
    <CanvasView>
      <ContentContainer variant="card" spacing="lg" style={cardStyle}>
        <Typography variant="h1" sx={{ fontSize: 'var(--text-4xl)', fontWeight: 700 }}>
          {teachPageContent.heroTitle}
        </Typography>
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-md)' }}>
          {teachPageContent.heroDescription}
        </Typography>
        <Button component={RouterLink} to="/teach/record" variant="outlined" sx={{ marginTop: 2 }}>
          {teachPageContent.recordLink}
        </Button>
      </ContentContainer>

      <ContentContainer variant="card" spacing="lg" style={cardStyle}>
        {error && !pendingSlot && (
          <Alert severity="warning" sx={{ marginBottom: 2 }}>
            {error}
          </Alert>
        )}
        {notice && (
          <Alert severity="success" sx={{ marginBottom: 2 }}>
            {notice}
          </Alert>
        )}
        <div role="tablist" aria-label="Class" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {ACTIVITIES.map(item => (
            <Button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={activity?.id === item.id}
              variant={activity?.id === item.id ? 'contained' : 'outlined'}
              onClick={() => {
                setActivityId(item.id);
                setNotice('');
              }}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, margin: '16px 0' }}>
          <Button
            type="button"
            variant="outlined"
            disabled={!view.prevWeek}
            onClick={() => view.prevWeek && setWeek(view.prevWeek)}
          >
            {teachPageContent.previousWeek}
          </Button>
          <Typography variant="body1" sx={{ fontWeight: 700 }}>
            {days.length > 0
              ? `${formatDayLabel(days[0])} – ${formatDayLabel(days[days.length - 1])}`
              : teachPageContent.noDays}
          </Typography>
          <Button
            type="button"
            variant="outlined"
            disabled={!view.nextWeek}
            onClick={() => view.nextWeek && setWeek(view.nextWeek)}
          >
            {teachPageContent.nextWeek}
          </Button>
        </div>
        <Typography variant="body2">{teachPageContent.selectPrompt}</Typography>
        {days.map(date => (
          <section key={date} style={{ marginTop: 16 }}>
            <Typography variant="h3" sx={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>
              {formatDayLabel(date)}
            </Typography>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {byDay(activity, date).map(cell => {
                const key = cellKey(cell.date, cell.start);
                const spotLabel = !board
                  ? 'Spots unavailable'
                  : cell.spots === null
                    ? cell.mine === 'pending'
                      ? teachPageContent.pending
                      : cell.mine === 'confirmed'
                        ? teachPageContent.signedUp
                        : teachPageContent.request
                    : cell.mine === 'confirmed'
                      ? teachPageContent.signedUp
                      : cell.selectable
                        ? `${cell.filled} of ${cell.spots} ${teachPageContent.spots}`
                        : teachPageContent.full;
                return (
                  <Button
                    key={key}
                    type="button"
                    variant={cell.mine === 'confirmed' ? 'contained' : 'outlined'}
                    color={cell.mine === 'pending' ? 'warning' : 'primary'}
                    disabled={!cell.selectable}
                    onClick={() => openSlot(cell.date, cell.start)}
                    sx={{ minWidth: 148, minHeight: 64, flexDirection: 'column' }}
                  >
                    {formatSlotRange(cell.start)}
                    <span style={{ fontSize: 12, fontWeight: 500 }}>{spotLabel}</span>
                  </Button>
                );
              })}
            </div>
          </section>
        ))}
      </ContentContainer>

      <Dialog open={Boolean(pendingSlot)} onClose={closeSlot} fullWidth maxWidth="xs">
        <form onSubmit={submit}>
          <DialogTitle>{teachPageContent.nameFormTitle}</DialogTitle>
          <DialogContent>
            {pendingSlot && (
              <Typography variant="body2" sx={{ marginBottom: 2 }}>
                {activity?.label} · {formatDayLabel(pendingSlot.date)} · {formatSlotRange(pendingSlot.start)}
              </Typography>
            )}
            {formError && (
              <Alert severity="warning" sx={{ marginBottom: 2 }}>
                {formError}
              </Alert>
            )}
            <TextField
              label={teachPageContent.nameLabel}
              value={draftName}
              onChange={event => setDraftName(event.target.value)}
              required
              fullWidth
              autoFocus
              autoComplete="name"
              helperText={teachPageContent.nameFormHelp}
            />
          </DialogContent>
          <DialogActions sx={{ padding: 2 }}>
            <Button type="button" onClick={closeSlot} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={loading}>
              {activity?.board === 'request'
                ? teachPageContent.submitRequest
                : teachPageContent.submitCoverage}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {view.mine && view.mine.claims.length > 0 && (
        <ContentContainer variant="card" spacing="lg" style={cardStyle}>
          <Typography variant="h2" sx={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>
            {teachPageContent.yourSignupsTitle}
          </Typography>
          <ul style={{ paddingLeft: 18 }}>
            {view.mine.claims.map(claim => {
              const ended = slotEnded(claim.date, claim.start, new Date());
              const token = tokens[claim.id];
              return (
                <li key={claim.id} style={{ marginBottom: 8 }}>
                  <Typography variant="body1">
                    {formatDayLabel(claim.date)} {formatSlotRange(claim.start)} · {claim.status}
                    {claim.denyReason ? ` — ${claim.denyReason}` : ''}
                  </Typography>
                  {token && !ended && claim.status !== 'denied' && (
                    <Button type="button" size="small" onClick={() => cancel(claim.id)} disabled={loading}>
                      {teachPageContent.cancel}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </ContentContainer>
      )}
    </CanvasView>
  );
};
