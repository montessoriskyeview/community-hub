import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Dialog } from '@mui/material';
import { PrivacyNotice } from '../../components/shared/PrivacyNotice';
import { teachPageContent } from '../../i18n/pages/teach';
import { trackTeachFormSubmit } from '../../teach/analytics';
import { fetchBoard, submitSignup } from '../../teach/api';
import {
  loadLastAgeGroup,
  loadScreenedBefore,
  loadTeachEmail,
  loadTeachName,
  saveCancelToken,
  saveLastAgeGroup,
  saveScreenedBefore,
  saveTeachEmail,
  saveTeachName,
} from '../../teach/browser';
import { ACTIVITIES, ACTIVITY_BY_ID, MAX_SIGNUP_SLOTS } from '../../teach/config';
import { normalizeEmail, parsedTeachEmail, presentBoard } from '../../teach/model';
import { beautifySlots, hasSameDayGap } from '../../teach/notice';
import {
  defaultWeekStart,
  formatDayLabel,
  formatHours,
  formatSlotRange,
} from '../../teach/time';
import { ActivityId, BoardView, SignupSlot, SlotCell } from '../../teach/types';
import styles from './request-flow.module.css';

const TITLE_ID = 'request-flow-title';
const REQUEST_DIALOG_Z = 1600;

const paperSx = {
  '&&': {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    maxWidth: '100%',
    height: '100%',
    maxHeight: '100%',
    margin: 0,
    overflow: 'hidden',
    borderRadius: 0,
    backgroundColor: 'var(--white)',
    color: 'var(--text-dark)',
    fontFamily: 'var(--font-secondary)',
    boxShadow: 'none',
    '@media (min-width: 640px)': {
      width: 'min(45rem, calc(100% - var(--spacing-2xl)))',
      maxWidth: '45rem',
      height: 'auto',
      maxHeight: '90vh',
      margin: 'var(--spacing-md)',
      borderRadius: 'var(--radius-lg)',
      border: '3px solid var(--primary-blue)',
      boxShadow: 'var(--shadow-lg)',
    },
  },
};

const dialogSx = {
  zIndex: REQUEST_DIALOG_Z,
  '& .MuiDialog-container': {
    alignItems: 'stretch',
  },
  '@media (min-width: 640px)': {
    '& .MuiDialog-container': {
      alignItems: 'center',
    },
  },
};

const actionSx = {
  minHeight: 'var(--spacing-xl)',
  padding: 'var(--spacing-sm) var(--spacing-lg)',
};

export interface IRequestFlowProps {
  open: boolean;
  now: Date;
  name: string;
  email: string;
  onClose: () => void;
  onStartScreening: () => void;
  onSubmitted: (member: { name: string; email: string }) => void;
}

const isActivityId = (value: string | null): value is ActivityId =>
  Boolean(value && ACTIVITIES.some(activity => activity.id === value));

const slotStatus = (cell: SlotCell, boardReady: boolean): string => {
  if (!boardReady) {
    return teachPageContent.hoursUnavailable;
  }
  if (cell.mine === 'pending') {
    return teachPageContent.pending;
  }
  if (cell.mine === 'confirmed') {
    return teachPageContent.signedUp;
  }
  if (!cell.selectable) {
    return teachPageContent.full;
  }
  return '';
};

/**
 * Mobile-first, three-step hour request. The dialog shell is MUI Dialog
 * (focus trap, Escape, background scroll lock). Layout uses theme tokens.
 */
export const RequestFlow = ({
  open,
  now,
  name,
  email,
  onClose,
  onStartScreening,
  onSubmitted,
}: IRequestFlowProps) => {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const wasOpen = useRef(false);
  const submitting = useRef(false);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [sent, setSent] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [askScreening, setAskScreening] = useState(() => !loadScreenedBefore());
  const [screeningChoice, setScreeningChoice] = useState<'yes' | 'not-yet' | null>(null);
  const [ageId, setAgeId] = useState<ActivityId | null>(() => {
    const stored = loadLastAgeGroup();
    return isActivityId(stored) ? stored : null;
  });
  const [week, setWeek] = useState<string | null>(() => defaultWeekStart(now));
  const [board, setBoard] = useState<BoardView | null>(null);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [boardError, setBoardError] = useState('');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [selected, setSelected] = useState<SignupSlot[]>([]);
  const [selectionError, setSelectionError] = useState('');
  const [draftName, setDraftName] = useState(name);
  const [draftEmail, setDraftEmail] = useState(email);
  const [nameError, setNameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && !wasOpen.current) {
      setAskScreening(!loadScreenedBefore());
      setAgeId(current => {
        if (current) {
          return current;
        }
        const stored = loadLastAgeGroup();
        return isActivityId(stored) ? stored : null;
      });
      setDraftName(loadTeachName() || name);
      setDraftEmail(loadTeachEmail() || email);
      setNameError('');
      setEmailError('');
      setFormError('');
    }
    wasOpen.current = open;
  }, [open, name, email]);

  useEffect(() => {
    if (!open) {
      return;
    }
    titleRef.current?.focus();
  }, [open, step, sent]);

  useEffect(() => {
    if (!open || !week) {
      return undefined;
    }
    let cancelled = false;
    setBoard(null);
    setLoadingBoard(true);
    fetchBoard(week, normalizeEmail(email))
      .then(next => {
        if (cancelled) {
          return;
        }
        setBoard(next);
        setBoardError('');
      })
      .catch((reason: Error) => {
        if (!cancelled) {
          setBoardError(reason.message || teachPageContent.serviceDown);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingBoard(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, week, email]);

  const identity = normalizeEmail(email);
  const view = useMemo(
    () => board ?? (week ? presentBoard(null, week, now, identity || null, []) : null),
    [board, week, now, identity]
  );
  const activity = ageId ? ACTIVITY_BY_ID[ageId] : null;
  const boardActivity =
    view && ageId
      ? [...view.coverage, ...view.requests].find(item => item.id === ageId) ?? null
      : null;
  const activeDay =
    selectedDay && view?.days.includes(selectedDay) ? selectedDay : view?.days[0] ?? null;

  const requestClose = () => {
    if (loading) {
      return;
    }
    if (sent) {
      setSent(false);
      setStep(1);
      setSelected([]);
      setSelectionError('');
      setFormError('');
    }
    onClose();
  };

  const chooseAge = (id: ActivityId) => {
    if (ageId !== id) {
      setSelected([]);
      setSelectionError('');
    }
    setAgeId(id);
    saveLastAgeGroup(id);
  };

  const chooseScreening = (choice: 'yes' | 'not-yet') => {
    setScreeningChoice(choice);
    if (choice === 'yes') {
      saveScreenedBefore();
    }
  };

  const toggleSlot = (date: string, start: string) => {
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

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting.current || !activity || selected.length === 0) {
      return;
    }
    const nextName = draftName.trim();
    const emailResult = parsedTeachEmail(draftEmail);
    setNameError(nextName ? '' : 'Your name is required.');
    setEmailError(emailResult.ok ? '' : emailResult.error);
    if (!nextName) {
      nameRef.current?.focus();
      return;
    }
    if (!emailResult.ok) {
      emailRef.current?.focus();
      return;
    }
    submitting.current = true;
    setLoading(true);
    setFormError('');
    saveTeachName(nextName);
    saveTeachEmail(emailResult.email);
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
      trackTeachFormSubmit('hours');
      setSubmittedEmail(emailResult.email);
      setSent(true);
      onSubmitted({ name: nextName, email: emailResult.email });
    } catch (reason) {
      const detail = reason instanceof Error ? reason.message : '';
      setFormError(
        detail ? `${teachPageContent.flowSendRetry} ${detail}` : teachPageContent.flowSendRetry
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  const title = sent
    ? `Request sent. We'll email you at ${submittedEmail}.`
    : step === 1
      ? teachPageContent.flowStepWho
      : step === 2
        ? teachPageContent.flowStepTime
        : teachPageContent.flowStepDetails;
  const screeningResolved = !askScreening || screeningChoice === 'yes';
  const canLeaveStep1 = Boolean(ageId) && screeningResolved;
  const dayCells =
    boardActivity && activeDay
      ? boardActivity.cells.filter(cell => cell.date === activeDay)
      : [];
  const hoursLabel = `${formatHours(selected.length / 2)} selected`;

  return (
    <Dialog
      open={open}
      onClose={() => {
        requestClose();
      }}
      fullWidth
      maxWidth={false}
      scroll="paper"
      disableAutoFocus
      disableRestoreFocus
      disableEscapeKeyDown={loading}
      aria-labelledby={TITLE_ID}
      sx={dialogSx}
      PaperProps={{
        id: 'request-flow',
        sx: paperSx,
      }}
    >
      <header className={styles.header}>
        <div className={styles.headerRow}>
          {sent ? (
            <span />
          ) : (
            <p className={styles.stepLabel}>{`Step ${step} of 3`}</p>
          )}
          <Button
            type="button"
            variant="outlined"
            onClick={requestClose}
            disabled={loading}
            sx={{ ...actionSx, marginLeft: 'auto' }}
          >
            {teachPageContent.flowClose}
          </Button>
        </div>
        <h2 id={TITLE_ID} ref={titleRef} tabIndex={-1} className={styles.title}>
          {!sent && <span className={styles.srOnly}>{`Step ${step} of 3. `}</span>}
          {title}
        </h2>
        {!sent && (
          <div className={styles.progress} aria-hidden="true">
            <span className={styles.progressFill} style={{ width: `${(step / 3) * 100}%` }} />
          </div>
        )}
      </header>

      <div className={styles.body}>
        {sent && <p className={styles.confirmCopy}>{teachPageContent.flowRequestSentNext}</p>}

        {!sent && step === 1 && (
          <>
            <div role="radiogroup" aria-labelledby={TITLE_ID} className={styles.choiceGrid}>
              {ACTIVITIES.map(item => (
                <label key={item.id} className={styles.choice}>
                  <input
                    type="radio"
                    name="age-group"
                    value={item.id}
                    checked={ageId === item.id}
                    onChange={() => chooseAge(item.id)}
                  />
                  <span>{item.label}</span>
                  <span className={styles.check} aria-hidden="true">
                    ✓
                  </span>
                </label>
              ))}
            </div>
            {activity && <p className={styles.description}>{activity.description}</p>}
            {askScreening && (
              <>
                <p id="request-screening-question" className={styles.question}>
                  {teachPageContent.flowScreeningQuestion}
                </p>
                <div
                  role="radiogroup"
                  aria-labelledby="request-screening-question"
                  className={styles.choiceGrid}
                >
                  <label className={styles.choice}>
                    <input
                      type="radio"
                      name="screened-before"
                      value="yes"
                      checked={screeningChoice === 'yes'}
                      onChange={() => chooseScreening('yes')}
                    />
                    <span>{teachPageContent.flowScreeningYes}</span>
                    <span className={styles.check} aria-hidden="true">
                      ✓
                    </span>
                  </label>
                  <label className={styles.choice}>
                    <input
                      type="radio"
                      name="screened-before"
                      value="not-yet"
                      checked={screeningChoice === 'not-yet'}
                      onChange={() => chooseScreening('not-yet')}
                    />
                    <span>{teachPageContent.flowScreeningNotYet}</span>
                    <span className={styles.check} aria-hidden="true">
                      ✓
                    </span>
                  </label>
                </div>
                {screeningChoice === 'not-yet' && (
                  <p className={styles.screeningNote} role="status">
                    {teachPageContent.flowScreeningNeeded}{' '}
                    <a
                      className={styles.screeningLink}
                      href="#teach-screening"
                      onClick={event => {
                        event.preventDefault();
                        onStartScreening();
                      }}
                    >
                      {teachPageContent.flowScreeningStart}
                    </a>
                    {`. ${teachPageContent.flowScreeningNext}`}
                  </p>
                )}
              </>
            )}
          </>
        )}

        {!sent && step === 2 && (
          <>
            {!week || !view ? (
              <p className={styles.description}>{teachPageContent.seasonClosed}</p>
            ) : (
              <>
                <div className={styles.weekRow}>
                  <Button
                    type="button"
                    className={styles.weekPrev}
                    variant="outlined"
                    disabled={!view.prevWeek}
                    onClick={() => {
                      if (view.prevWeek) {
                        setWeek(view.prevWeek);
                      }
                    }}
                    sx={actionSx}
                  >
                    {teachPageContent.previousWeek}
                  </Button>
                  <p className={styles.weekLabel}>
                    {view.days.length > 0
                      ? `${formatDayLabel(view.days[0])} – ${formatDayLabel(view.days[view.days.length - 1])}`
                      : teachPageContent.noDays}
                  </p>
                  <Button
                    type="button"
                    className={styles.weekNext}
                    variant="outlined"
                    disabled={!view.nextWeek}
                    onClick={() => {
                      if (view.nextWeek) {
                        setWeek(view.nextWeek);
                      }
                    }}
                    sx={actionSx}
                  >
                    {teachPageContent.nextWeek}
                  </Button>
                </div>
                {loadingBoard && (
                  <p className={styles.description} role="status">
                    {teachPageContent.flowLoadingHours}
                  </p>
                )}
                {boardError && <Alert severity="warning">{boardError}</Alert>}
                {view.days.length === 0 ? (
                  <p className={styles.description}>{teachPageContent.noDays}</p>
                ) : (
                  <>
                    <div role="group" aria-label={teachPageContent.flowDaysLabel} className={styles.dayStrip}>
                      {view.days.map(date => {
                        const label = formatDayLabel(date);
                        const weekday = label.split(',')[0];
                        const dayNumber = String(Number(date.slice(8, 10)));
                        return (
                          <button
                            key={date}
                            type="button"
                            className={styles.day}
                            aria-pressed={date === activeDay}
                            aria-label={label}
                            onClick={() => setSelectedDay(date)}
                          >
                            <span className={styles.dayPart} aria-hidden="true">
                              {weekday}
                            </span>
                            <span className={styles.dayPart} aria-hidden="true">
                              {dayNumber}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {dayCells.length === 0 ? (
                      <p className={styles.description}>{teachPageContent.flowNoSlots}</p>
                    ) : (
                      <div className={styles.slotGrid}>
                        {dayCells.map(cell => {
                          const picked = selected.some(
                            slot => slot.date === cell.date && slot.start === cell.start
                          );
                          const status = picked || !board ? '' : slotStatus(cell, true);
                          const timeLabel = formatSlotRange(cell.start);
                          const accessibleName = picked
                            ? `${timeLabel}, ${teachPageContent.selectedLabel}`
                            : status
                              ? `${timeLabel}, ${status}`
                              : timeLabel;
                          return (
                            <button
                              key={`${cell.date}|${cell.start}`}
                              type="button"
                              className={styles.slot}
                              aria-pressed={picked}
                              aria-label={accessibleName}
                              disabled={!board || (!cell.selectable && !picked)}
                              onClick={() => toggleSlot(cell.date, cell.start)}
                            >
                              <span className={styles.slotMain}>
                                <span>{timeLabel}</span>
                                {picked && (
                                  <span className={styles.slotCheck} aria-hidden="true">
                                    ✓
                                  </span>
                                )}
                              </span>
                              {status && <span className={styles.slotStatus}>{status}</span>}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
                {hasSameDayGap(selected) && (
                  <Alert severity="warning">{teachPageContent.gapWarning}</Alert>
                )}
              </>
            )}
          </>
        )}

        {!sent && step === 3 && (
          <>
            <div className={styles.summaryCard}>
              <div>
                <p className={styles.summaryAge}>{activity?.label}</p>
                <p className={styles.summaryCopy}>{beautifySlots(selected)}</p>
              </div>
              <button type="button" className={styles.edit} onClick={() => setStep(2)}>
                {teachPageContent.flowEdit}
              </button>
            </div>
            {hasSameDayGap(selected) && (
              <Alert severity="warning">{teachPageContent.gapWarning}</Alert>
            )}
            {formError && <Alert severity="warning">{formError}</Alert>}
            <form id="request-details" className={styles.form} noValidate onSubmit={submit}>
              <div className={styles.field}>
                <label className={styles.question} htmlFor="request-name">
                  {teachPageContent.nameLabel}
                </label>
                <input
                  id="request-name"
                  ref={nameRef}
                  className={[styles.input, nameError ? styles.inputInvalid : ''].filter(Boolean).join(' ')}
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={draftName}
                  aria-invalid={Boolean(nameError)}
                  aria-describedby={nameError ? 'request-name-error' : undefined}
                  disabled={loading}
                  onChange={event => {
                    setDraftName(event.target.value);
                    setNameError('');
                  }}
                />
                {nameError && (
                  <p id="request-name-error" className={styles.fieldError} role="alert">
                    {nameError}
                  </p>
                )}
              </div>
              <div className={styles.field}>
                <label className={styles.question} htmlFor="request-email">
                  {teachPageContent.emailLabel}
                </label>
                <input
                  id="request-email"
                  ref={emailRef}
                  className={[styles.input, emailError ? styles.inputInvalid : ''].filter(Boolean).join(' ')}
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={draftEmail}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={
                    emailError ? 'request-email-help request-email-error' : 'request-email-help'
                  }
                  disabled={loading}
                  onChange={event => {
                    setDraftEmail(event.target.value);
                    setEmailError('');
                  }}
                />
                <p id="request-email-help" className={styles.helper}>
                  {teachPageContent.flowConfirmHelper}
                </p>
                {emailError && (
                  <p id="request-email-error" className={styles.fieldError} role="alert">
                    {emailError}
                  </p>
                )}
              </div>
              <PrivacyNotice />
            </form>
          </>
        )}
      </div>

      <footer className={styles.footer}>
        {!sent && step === 2 && selectionError && (
          <p className={styles.fieldError} role="alert">
            {selectionError}
          </p>
        )}
        {!sent && step === 2 && (
          <div aria-live="polite">
            <p className={styles.total}>{hoursLabel}</p>
            {selected.length > 0 && <p className={styles.range}>{beautifySlots(selected)}</p>}
          </div>
        )}
        <div className={styles.actions}>
          {sent ? (
            <Button type="button" variant="contained" fullWidth onClick={requestClose} sx={actionSx}>
              {teachPageContent.flowDone}
            </Button>
          ) : (
            <>
              {step > 1 && (
                <Button
                  type="button"
                  variant="outlined"
                  onClick={() => setStep(step === 3 ? 2 : 1)}
                  disabled={loading}
                  sx={actionSx}
                >
                  {teachPageContent.flowBack}
                </Button>
              )}
              {step === 1 && (
                <Button
                  type="button"
                  variant="contained"
                  disabled={!canLeaveStep1}
                  onClick={() => setStep(2)}
                  sx={{ ...actionSx, flex: '1 1 auto' }}
                >
                  {teachPageContent.flowContinue}
                </Button>
              )}
              {step === 2 && (
                <Button
                  type="button"
                  variant="contained"
                  disabled={selected.length === 0}
                  onClick={() => setStep(3)}
                  sx={{ ...actionSx, flex: '1 1 auto' }}
                >
                  {teachPageContent.flowContinue}
                </Button>
              )}
              {step === 3 && (
                <Button
                  type="submit"
                  form="request-details"
                  variant="contained"
                  disabled={loading}
                  aria-busy={loading}
                  sx={{ ...actionSx, flex: '1 1 auto' }}
                >
                  {loading ? teachPageContent.flowSending : teachPageContent.submitInterest}
                </Button>
              )}
            </>
          )}
        </div>
      </footer>
    </Dialog>
  );
};
