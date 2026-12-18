import { FormEvent, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Fab,
  TextField,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { PrivacyNotice } from '../../components/shared/PrivacyNotice';
import { Typography } from '../../components/shared/Typography';
import { teachPageContent } from '../../i18n/pages/teach';
import { CONSENT_UPDATED_EVENT, getConsent, updateConsent } from '../../utils/performance';
import { trackTeachFormSubmit } from '../../teach/analytics';
import { cancelSignup, fetchBoard, submitSignup } from '../../teach/api';
import {
  dropCancelToken,
  loadCancelTokens,
  loadTeachEmail,
  loadTeachName,
  saveCancelToken,
  saveTeachEmail,
  saveTeachName,
} from '../../teach/browser';
import { ACTIVITIES, MAX_SIGNUP_SLOTS, SHOW_CONTRIBUTOR_NAMES } from '../../teach/config';
import { normalizeEmail, parsedTeachEmail, presentBoard } from '../../teach/model';
import { beautifySlots, hasSameDayGap } from '../../teach/notice';
import {
  defaultWeekStart,
  formatDayLabel,
  formatHours,
  formatSlotRange,
  slotEnded,
} from '../../teach/time';
import { ActivityBoardView, ActivityId, BoardView, SignupSlot } from '../../teach/types';

const cellKey = (date: string, start: string): string => `${date}|${start}`;

/** Above the cookie notice (1400) and the mobile call bar (1200). */
const REQUEST_LAYER_Z = 1500;
const REQUEST_DIALOG_Z = 1600;

const requestFabSx = {
  position: 'fixed',
  right: 16,
  zIndex: REQUEST_LAYER_Z,
  height: 44,
  minHeight: 44,
  maxHeight: 44,
  paddingLeft: '32px',
  paddingRight: '32px',
  backgroundColor: 'var(--white)',
  color: 'var(--primary-blue)',
  border: '2px solid var(--primary-blue)',
  borderRadius: '999px',
  boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
  textTransform: 'none',
  fontWeight: 600,
  fontSize: '1rem',
  lineHeight: 1.2,
  '&.MuiFab-root': {
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
  },
  '&:hover': {
    backgroundColor: 'var(--white)',
    boxShadow: '0 12px 32px rgba(0, 0, 0, 0.15)',
  },
  '&.MuiFab-root:hover': {
    boxShadow: '0 12px 32px rgba(0, 0, 0, 0.15)',
  },
  '&:focus-visible': {
    outline: '3px solid var(--primary-blue)',
    outlineOffset: '2px',
  },
};

export const TeachBoard = ({ now }: { now?: Date }) => {
  const openedAt = useMemo(() => now ?? new Date(), [now]);
  const [week, setWeek] = useState<string | null>(() => defaultWeekStart(openedAt));
  const [memberName, setMemberName] = useState(loadTeachName);
  const [memberEmail, setMemberEmail] = useState(loadTeachEmail);
  const [board, setBoard] = useState<BoardView | null>(null);
  const [activityId, setActivityId] = useState<ActivityId>('preschool');
  const [selected, setSelected] = useState<SignupSlot[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [draftName, setDraftName] = useState(loadTeachName);
  const [draftEmail, setDraftEmail] = useState(loadTeachEmail);
  const [error, setError] = useState('');
  const [selectionError, setSelectionError] = useState('');
  const [formError, setFormError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);
  const [tokens, setTokens] = useState(loadCancelTokens);
  const [needsConsent, setNeedsConsent] = useState(false);
  const [consentDecided, setConsentDecided] = useState(() => Boolean(getConsent().decided));

  const identity = normalizeEmail(memberEmail);

  useEffect(() => {
    const syncConsent = () => setConsentDecided(Boolean(getConsent().decided));
    window.addEventListener(CONSENT_UPDATED_EVENT, syncConsent);
    return () => window.removeEventListener(CONSENT_UPDATED_EVENT, syncConsent);
  }, []);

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

  const clearPicks = () => {
    setSelected([]);
    setSelectionError('');
  };

  const toggleSlot = (date: string, start: string) => {
    setNotice('');
    const already = selected.some(slot => slot.date === date && slot.start === start);
    if (already) {
      setSelected(selected.filter(slot => !(slot.date === date && slot.start === start)));
      setSelectionError('');
      return;
    }
    if (selected.length >= MAX_SIGNUP_SLOTS) {
      setSelectionError(teachPageContent.tooManySlots);
      return;
    }
    setSelectionError('');
    setSelected([...selected, { date, start }]);
  };

  const openRequestForm = () => {
    setDraftName(loadTeachName() || memberName);
    setDraftEmail(loadTeachEmail() || memberEmail);
    setFormError('');
    setEmailError('');
    setNotice('');
    setNeedsConsent(false);
    setConfirming(true);
  };

  const openConfirm = () => {
    if (selected.length === 0) {
      return;
    }
    if (!getConsent().decided) {
      setNeedsConsent(true);
      return;
    }
    openRequestForm();
  };

  const chooseCookies = (acceptAll: boolean) => {
    updateConsent(
      acceptAll
        ? { analytics: true, ads: true, marketing: true, decided: true }
        : { analytics: false, ads: false, marketing: false, decided: true }
    );
    openRequestForm();
  };

  const closeConfirm = () => {
    if (!loading) {
      setConfirming(false);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!activity || selected.length === 0) {
      return;
    }
    const nextName = draftName.trim();
    const emailResult = parsedTeachEmail(draftEmail);
    if (!nextName) {
      setFormError('Your name is required.');
      return;
    }
    if (!emailResult.ok) {
      setEmailError(emailResult.error);
      setFormError(emailResult.error);
      return;
    }
    saveTeachName(nextName);
    saveTeachEmail(emailResult.email);
    setMemberName(nextName);
    setMemberEmail(emailResult.email);
    setDraftName(nextName);
    setDraftEmail(emailResult.email);
    setLoading(true);
    setFormError('');
    setEmailError('');
    setNotice('');
    try {
      const result = await submitSignup({
        name: nextName,
        email: emailResult.email,
        family: nextName,
        activity: activity.id,
        lessonSource: activity.needsLesson ? 'hub' : null,
        lessonTitle: '',
        slots: selected,
      });
      result.claims.forEach(claim => {
        saveCancelToken(claim.id, claim.cancelToken, claim.weekStart);
      });
      setTokens(loadCancelTokens());
      setConfirming(false);
      clearPicks();
      const hours = result.claims.length / 2;
      setNotice(`Requested ${formatHours(hours)}. The director will approve or deny them.`);
      trackTeachFormSubmit('hours');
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
    return <Typography variant="body1">{teachPageContent.seasonClosed}</Typography>;
  }

  const days = view.days;
  const byDay = (current: ActivityBoardView | null, date: string) =>
    current?.cells.filter(cell => cell.date === date) ?? [];

  return (
    <div>
      {error && !confirming && (
        <Alert severity="warning" sx={{ marginBottom: 'var(--spacing-md)' }}>
          {error}
        </Alert>
      )}
      {notice && (
        <Alert severity="success" sx={{ marginBottom: 'var(--spacing-md)' }}>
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
              clearPicks();
            }}
            sx={{ minHeight: 44 }}
          >
            {item.label}
          </Button>
        ))}
      </div>
      {activity?.description && (
        <Typography variant="body1" sx={{ marginTop: 'var(--spacing-md)' }}>
          {activity.description}
        </Typography>
      )}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 8,
          margin: 'var(--spacing-md) 0',
          flexWrap: 'wrap',
        }}
      >
        <Button
          type="button"
          variant="outlined"
          disabled={!view.prevWeek}
          onClick={() => {
            if (view.prevWeek) {
              setWeek(view.prevWeek);
              clearPicks();
            }
          }}
          sx={{ minHeight: 44 }}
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
          onClick={() => {
            if (view.nextWeek) {
              setWeek(view.nextWeek);
              clearPicks();
            }
          }}
          sx={{ minHeight: 44 }}
        >
          {teachPageContent.nextWeek}
        </Button>
      </div>
      <Typography variant="body2">{teachPageContent.selectPrompt}</Typography>
      {days.map(date => (
        <section key={date} style={{ marginTop: 'var(--spacing-md)' }}>
          <Typography variant="h3" sx={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>
            {formatDayLabel(date)}
          </Typography>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {byDay(activity, date).map(cell => {
              const key = cellKey(cell.date, cell.start);
              const picked = selected.some(
                slot => slot.date === cell.date && slot.start === cell.start
              );
              const spotLabel = picked
                ? teachPageContent.selectedLabel
                : !board
                  ? teachPageContent.hoursUnavailable
                  : cell.mine === 'pending'
                    ? teachPageContent.pending
                    : cell.mine === 'confirmed'
                      ? teachPageContent.signedUp
                      : cell.selectable
                        ? teachPageContent.request
                        : teachPageContent.full;
              return (
                <Button
                  key={key}
                  type="button"
                  variant={picked ? 'contained' : 'outlined'}
                  color={cell.mine === 'pending' ? 'warning' : 'primary'}
                  aria-pressed={picked}
                  disabled={!board || (!cell.selectable && !picked)}
                  onClick={() => toggleSlot(cell.date, cell.start)}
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
      {SHOW_CONTRIBUTOR_NAMES && (
        <Button component={RouterLink} to="/teach/record" variant="outlined" sx={{ marginTop: 2, minHeight: 44 }}>
          {teachPageContent.recordLink}
        </Button>
      )}

      {selectionError &&
        !confirming &&
        createPortal(
          <Alert
            severity="error"
            sx={{
              position: 'fixed',
              left: 16,
              right: 16,
              bottom: 156,
              zIndex: REQUEST_LAYER_Z,
              maxWidth: 480,
              marginLeft: 'auto',
            }}
          >
            {selectionError}
          </Alert>,
          document.body
        )}
      {selected.length > 0 &&
        !confirming &&
        !needsConsent &&
        createPortal(
          <Fab
            variant="extended"
            color="inherit"
            aria-label={teachPageContent.confirmSelection}
            onClick={openConfirm}
            sx={{
              ...requestFabSx,
              // The cookie card covers the lower right until a choice is saved.
              bottom: consentDecided ? 96 : 220,
            }}
          >
            {teachPageContent.confirmSelection}
          </Fab>,
          document.body
        )}

      <Dialog
        open={needsConsent}
        onClose={() => setNeedsConsent(false)}
        fullWidth
        maxWidth="xs"
        sx={{ zIndex: REQUEST_DIALOG_Z }}
      >
        <DialogTitle>{teachPageContent.cookieGateTitle}</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ lineHeight: 1.5 }}>
            {teachPageContent.cookieGateBody}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ padding: 2, gap: 1, flexWrap: 'wrap' }}>
          <Button
            type="button"
            onClick={() => chooseCookies(false)}
            sx={{ minHeight: 44, flex: '1 1 140px' }}
          >
            {teachPageContent.cookieAcknowledge}
          </Button>
          <Button
            type="button"
            variant="contained"
            onClick={() => chooseCookies(true)}
            sx={{ minHeight: 44, flex: '1 1 140px' }}
          >
            {teachPageContent.cookieAccept}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={confirming}
        onClose={closeConfirm}
        fullWidth
        maxWidth="sm"
        sx={{ zIndex: REQUEST_DIALOG_Z }}
      >
        <form onSubmit={submit} noValidate>
          <DialogTitle>{teachPageContent.nameFormTitle}</DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ marginBottom: 'var(--spacing-md)' }}>
              {activity?.label} · {beautifySlots(selected)}
            </Typography>
            {hasSameDayGap(selected) && (
              <Alert severity="warning" sx={{ marginBottom: 'var(--spacing-md)' }}>
                {teachPageContent.gapWarning}
              </Alert>
            )}
            {formError && (
              <Alert severity="warning" sx={{ marginBottom: 'var(--spacing-md)' }}>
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
              sx={{ marginTop: 'var(--spacing-sm)' }}
            />
            <TextField
              label={teachPageContent.emailLabel}
              type="email"
              value={draftEmail}
              onChange={event => setDraftEmail(event.target.value)}
              required
              fullWidth
              autoComplete="email"
              error={Boolean(emailError)}
              helperText={emailError || teachPageContent.emailHelp}
              sx={{ marginTop: 'var(--spacing-md)', marginBottom: 'var(--spacing-md)' }}
            />
            <PrivacyNotice />
          </DialogContent>
          <DialogActions sx={{ padding: 2 }}>
            <Button type="button" onClick={closeConfirm} disabled={loading} sx={{ minHeight: 44 }}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={loading} sx={{ minHeight: 44 }}>
              {teachPageContent.submitRequest}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {view.mine && view.mine.claims.length > 0 && (
        <section style={{ marginTop: 'var(--spacing-lg)' }}>
          <Typography variant="h3" sx={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>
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
                    <Button type="button" onClick={() => cancel(claim.id)} disabled={loading} sx={{ minHeight: 44 }}>
                      {teachPageContent.cancel}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
};
