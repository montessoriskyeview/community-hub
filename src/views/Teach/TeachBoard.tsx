import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { Typography } from '../../components/shared/Typography';
import { teachPageContent } from '../../i18n/pages/teach';
import { getConsent, updateConsent } from '../../utils/performance';
import { cancelSignup, fetchBoard } from '../../teach/api';
import {
  dropCancelToken,
  loadCancelTokens,
  loadTeachEmail,
  loadTeachName,
} from '../../teach/browser';
import { SHOW_CONTRIBUTOR_NAMES } from '../../teach/config';
import { normalizeEmail, presentBoard } from '../../teach/model';
import { defaultWeekStart, formatDayLabel, formatSlotRange, slotEnded } from '../../teach/time';
import { BoardView } from '../../teach/types';
import { RequestFlow } from './RequestFlow';

/** Above the cookie notice (1400) and the mobile call bar (1200). */
const REQUEST_DIALOG_Z = 1600;

const actionSx = {
  minHeight: 'var(--spacing-xl)',
  padding: 'var(--spacing-sm) var(--spacing-lg)',
};

export const TeachBoard = ({ now }: { now?: Date }) => {
  const openedAt = useMemo(() => now ?? new Date(), [now]);
  const [week] = useState<string | null>(() => defaultWeekStart(openedAt));
  const [memberName, setMemberName] = useState(loadTeachName);
  const [memberEmail, setMemberEmail] = useState(loadTeachEmail);
  const [board, setBoard] = useState<BoardView | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [reload, setReload] = useState(0);
  const [tokens, setTokens] = useState(loadCancelTokens);
  const [needsConsent, setNeedsConsent] = useState(false);
  const [flowOpen, setFlowOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  const identity = normalizeEmail(memberEmail);

  useEffect(() => {
    if (typeof window === 'undefined' || window.location.hash !== '#hours') {
      return;
    }
    if (!getConsent().decided) {
      setNeedsConsent(true);
      return;
    }
    setFlowOpen(true);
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

  useEffect(() => {
    if (!flowOpen && returnFocus.current) {
      returnFocus.current = false;
      triggerRef.current?.focus();
    }
  }, [flowOpen]);

  const view =
    board ??
    (week ? presentBoard(null, week, openedAt, identity || null, []) : null);

  const openFlow = () => {
    if (!getConsent().decided) {
      setNeedsConsent(true);
      return;
    }
    setFlowOpen(true);
  };

  const chooseCookies = (acceptAll: boolean) => {
    updateConsent(
      acceptAll
        ? { analytics: true, ads: true, marketing: true, decided: true }
        : { analytics: false, ads: false, marketing: false, decided: true }
    );
    setNeedsConsent(false);
    setFlowOpen(true);
  };

  const closeFlow = () => {
    returnFocus.current = true;
    setFlowOpen(false);
  };

  const startScreening = () => {
    returnFocus.current = false;
    setFlowOpen(false);
    window.setTimeout(() => {
      const target = document.getElementById('teach-screening-title');
      if (!target) {
        return;
      }
      const reduce =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({
        block: 'start',
        behavior: reduce ? 'auto' : 'smooth',
      });
      target.focus();
    }, 0);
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

  return (
    <div>
      {error && !flowOpen && (
        <Alert severity="warning" sx={{ marginBottom: 'var(--spacing-md)' }}>
          {error}
        </Alert>
      )}
      {notice && (
        <Alert severity="success" sx={{ marginBottom: 'var(--spacing-md)' }}>
          {notice}
        </Alert>
      )}
      <Button
        ref={triggerRef}
        type="button"
        variant="outlined"
        aria-haspopup="dialog"
        aria-expanded={flowOpen}
        aria-controls="request-flow"
        onClick={openFlow}
        sx={{ ...actionSx, alignSelf: 'flex-start' }}
      >
        {teachPageContent.hoursToggle}
      </Button>
      {SHOW_CONTRIBUTOR_NAMES && (
        <Button component={RouterLink} to="/teach/record" variant="outlined" sx={{ marginTop: 2, ...actionSx }}>
          {teachPageContent.recordLink}
        </Button>
      )}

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
                    <Button type="button" onClick={() => cancel(claim.id)} disabled={loading} sx={actionSx}>
                      {teachPageContent.cancel}
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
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
          <Button type="button" onClick={() => chooseCookies(false)} sx={{ ...actionSx, flex: '1 1 140px' }}>
            {teachPageContent.cookieAcknowledge}
          </Button>
          <Button
            type="button"
            variant="contained"
            onClick={() => chooseCookies(true)}
            sx={{ ...actionSx, flex: '1 1 140px' }}
          >
            {teachPageContent.cookieAccept}
          </Button>
        </DialogActions>
      </Dialog>

      <RequestFlow
        open={flowOpen}
        now={openedAt}
        name={memberName}
        email={memberEmail}
        onClose={closeFlow}
        onStartScreening={startScreening}
        onSubmitted={({ name: nextName, email: nextEmail }) => {
          setMemberName(nextName);
          setMemberEmail(nextEmail);
          setTokens(loadCancelTokens());
          setReload(value => value + 1);
        }}
      />
    </div>
  );
};
