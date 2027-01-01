import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import EmailAddress from '../../components/shared/EmailAddress';
import { PrivacyNotice } from '../../components/shared/PrivacyNotice';
import TourContactConfirm from './TourContactConfirm';
import {
  area,
  email,
  organizationName,
  phone,
  privacySentence,
} from '../../config/publicCopy';
import {
  trackPhoneConversion,
  trackTourFormStart,
  trackTourLeadConversion,
  trackTypedEvent,
} from '../../utils/analytics';
import { TOUR_SUBMIT_EVENT, tourSubmitParams } from '../../tour/analytics';
import { TourSubmitError, submitTourRequest } from '../../tour/api';
import {
  TOUR_CONFIRMATION_SENTENCE,
  TOUR_CONSENT,
  TOUR_PAPERWORK,
  TOUR_REPLY,
  TOUR_SMTP_FAILURE_LEAD,
} from '../../tour/copy';
import {
  TOUR_CHILD_COUNTS,
  TOUR_PROGRAMS,
  TourFieldErrors,
  TourFormValues,
  TourSubmission,
} from '../../tour/types';
import { emptyTourForm, parseTourSubmission } from '../../tour/validate';
import { createTourTools, tourReviewResult, TourSendResult } from '../../webmcp/tourTools';
import { useWebMcpTools } from '../../webmcp/useWebMcpTools';
import styles from './tour-page.module.css';

const FIELD_IDS: Record<keyof TourFieldErrors, string> = {
  parentName: 'tour-parent-name',
  phone: 'tour-phone',
  email: 'tour-email',
  childCount: 'tour-child-count',
  childAges: 'tour-child-ages',
  programInterest: 'tour-program',
  preferredTimes: 'tour-preferred-times',
  heardAbout: 'tour-heard-about',
  message: 'tour-message',
};

const focusField = (fields: TourFieldErrors) => {
  const key = (Object.keys(FIELD_IDS) as Array<keyof TourFieldErrors>).find(
    item => Boolean(fields[item])
  );
  if (!key) {
    return;
  }
  document.getElementById(FIELD_IDS[key])?.focus();
};

const telHref = (value: string): string => `tel:${value.replace(/\D/g, '')}`;

const TourPage = () => {
  const [values, setValues] = useState<TourFormValues>(emptyTourForm);
  const [errors, setErrors] = useState<TourFieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState<TourSubmission | null>(null);
  const [smtpFailure, setSmtpFailure] = useState<{ phone: string; email: string } | null>(
    null
  );
  const successRef = useRef<HTMLHeadingElement>(null);
  const failureRef = useRef<HTMLDivElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);
  const returnToSubmit = useRef(false);
  const fieldFocusRequest = useRef<TourFieldErrors | null>(null);
  const formStarted = useRef(false);
  const tourLeadSent = useRef(false);

  const onFormFocus = () => {
    if (formStarted.current) {
      return;
    }
    formStarted.current = true;
    trackTourFormStart();
  };

  useEffect(() => {
    if (submitted) {
      successRef.current?.focus();
    }
  }, [submitted]);

  useEffect(() => {
    if (smtpFailure) {
      failureRef.current?.focus();
    }
  }, [smtpFailure]);

  useEffect(() => {
    if (pending || !fieldFocusRequest.current) {
      return;
    }
    focusField(fieldFocusRequest.current);
    fieldFocusRequest.current = null;
  }, [pending, errors]);

  useEffect(() => {
    if (pending || !returnToSubmit.current) {
      return;
    }
    returnToSubmit.current = false;
    submitButtonRef.current?.focus();
  }, [pending]);

  const onChange =
    (key: keyof TourFormValues) =>
    (
      event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
      const nextValue = event.target.value;
      setValues(current => ({ ...current, [key]: nextValue }));
      if (key in errors) {
        setErrors(current => {
          const next = { ...current };
          delete next[key as keyof TourFieldErrors];
          return next;
        });
      }
    };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || pending) {
      return;
    }
    const parsed = parseTourSubmission(values);
    if (!parsed.ok) {
      setErrors(parsed.fields);
      setSmtpFailure(null);
      focusField(parsed.fields);
      return;
    }

    setErrors({});
    setSmtpFailure(null);
    setPending(parsed.value);
  };

  const editContact = () => {
    if (submitting) {
      return;
    }
    returnToSubmit.current = true;
    setPending(null);
  };

  const textValue = (input: Record<string, unknown>, key: keyof TourFormValues): string => {
    const value = input[key];
    return typeof value === 'string' ? value : '';
  };

  const applyTourRequest = (input: Record<string, unknown>) => {
    const nextValues: TourFormValues = {
      parentName: textValue(input, 'parentName'),
      phone: textValue(input, 'phone'),
      email: textValue(input, 'email'),
      childCount: textValue(input, 'childCount'),
      childAges: textValue(input, 'childAges'),
      programInterest: textValue(input, 'programInterest'),
      preferredTimes: textValue(input, 'preferredTimes'),
      heardAbout: textValue(input, 'heardAbout'),
      message: textValue(input, 'message'),
    };
    const parsed = parseTourSubmission(nextValues);
    if (!parsed.ok) {
      setValues(nextValues);
      setErrors(parsed.fields);
      setPending(null);
      setSmtpFailure(null);
      const fields = Object.fromEntries(
        Object.entries(parsed.fields).filter((entry): entry is [string, string] =>
          typeof entry[1] === 'string' && entry[1].length > 0
        )
      );
      return { status: 'invalid' as const, fields };
    }
    setValues(parsed.value);
    setErrors({});
    setSmtpFailure(null);
    setPending(parsed.value);
    return tourReviewResult(parsed.value);
  };

  const sendPending = (): Promise<TourSendResult> => {
    if (!pending || submitting) {
      return Promise.resolve({
        sent: false,
        error: pending
          ? 'A tour request is already being sent.'
          : 'Review the tour request before sending it.',
      });
    }
    const request = pending;
    setSubmitting(true);
    return submitTourRequest(request)
      .then(() => {
        trackTypedEvent(TOUR_SUBMIT_EVENT, tourSubmitParams(request));
        if (!tourLeadSent.current) {
          tourLeadSent.current = true;
          trackTourLeadConversion();
        }
        setSubmitted(true);
        setPending(null);
        return { sent: true as const };
      })
      .catch((reason: unknown) => {
        if (reason instanceof TourSubmitError && !reason.smtpFailed) {
          fieldFocusRequest.current = reason.fields;
          setErrors(reason.fields);
          setPending(null);
          const message = Object.values(reason.fields).find(
            (item): item is string => typeof item === 'string' && item.length > 0
          );
          return {
            sent: false as const,
            error: message || 'Please fix the highlighted fields before booking your tour.',
          };
        }
        const phoneNumber = reason instanceof TourSubmitError ? reason.phone : phone;
        const emailAddress = reason instanceof TourSubmitError ? reason.email : email;
        setSmtpFailure({ phone: phoneNumber, email: emailAddress });
        setPending(null);
        return { sent: false as const, error: TOUR_SMTP_FAILURE_LEAD };
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  useWebMcpTools(
    createTourTools({
      apply: applyTourRequest,
      send: sendPending,
      reviewVisible: Boolean(pending) && !submitted,
    })
  );

  const errorMessages = Object.values(errors).filter((item): item is string => Boolean(item));
  const inputClass = (invalid: boolean) =>
    [styles['tour-input'], invalid ? styles['tour-input-invalid'] : '']
      .filter(Boolean)
      .join(' ');

  return (
    <CanvasView>
      <section className={styles['tour-page']} aria-labelledby="tour-heading" data-testid="tour-page">
        <div className={styles['tour-card']}>
          <p className={styles['tour-kicker']}>{organizationName}</p>
          <h1 id="tour-heading" className={styles['tour-heading']}>
            Book a tour
          </h1>
          <p className={styles['tour-reply']}>{TOUR_REPLY}</p>
          <p className={styles['tour-copy']}>{TOUR_PAPERWORK}</p>
          <p className={styles['tour-copy']}>
            Families can join midyear. Openings are preschool-aged through 8th grade. A tour is how a family sees the campus.
          </p>
          <div className={styles['tour-location']} data-testid="tour-location">
            <p className={styles['tour-copy']}>{area}</p>
            <p className={styles['tour-copy']}>{privacySentence}</p>
          </div>

          {submitted ? (
            <div className={styles['tour-success']} data-testid="tour-confirmation">
              <h2
                ref={successRef}
                tabIndex={-1}
                className={styles['tour-subheading']}
              >
                Tour request received
              </h2>
              <p className={styles['tour-copy']}>{TOUR_CONFIRMATION_SENTENCE}</p>
              <p className={styles['tour-copy']}>
                Hannah can also be reached at{' '}
                <a
                  className={styles['tour-contact-link']}
                  href={telHref(phone)}
                  onClick={() => trackPhoneConversion('tour')}
                >
                  {phone}
                </a>{' '}
                or <EmailAddress ctaLocation="tour" />.
              </p>
            </div>
          ) : (
            <form
              className={styles['tour-form']}
              noValidate
              onSubmit={onSubmit}
              onFocusCapture={onFormFocus}
              aria-describedby={errorMessages.length > 0 ? 'tour-errors' : undefined}
            >
              <h2 className={styles['tour-subheading']}>Request a tour</h2>
              {errorMessages.length > 0 && (
                <div id="tour-errors" role="alert" className={styles['tour-alert']}>
                  <p className={styles['tour-copy']}>
                    Please fix the highlighted fields before booking your tour.
                  </p>
                </div>
              )}
              {smtpFailure && (
                <div
                  ref={failureRef}
                  tabIndex={-1}
                  role="alert"
                  data-testid="tour-smtp-failure"
                  className={styles['tour-alert']}
                >
                  <p className={styles['tour-copy']}>
                    {TOUR_SMTP_FAILURE_LEAD} Please call or text Hannah at{' '}
                    <a
                      className={styles['tour-contact-link']}
                      href={telHref(smtpFailure.phone)}
                      onClick={() => trackPhoneConversion('tour')}
                    >
                      {smtpFailure.phone}
                    </a>{' '}
                    or email <EmailAddress address={smtpFailure.email} ctaLocation="tour" />.
                  </p>
                </div>
              )}

              <div className={styles['tour-field']}>
                <label className={styles['tour-label']} htmlFor="tour-parent-name">
                  Your name (required)
                </label>
                <input
                  id="tour-parent-name"
                  className={inputClass(Boolean(errors.parentName))}
                  name="parentName"
                  type="text"
                  autoComplete="name"
                  required
                  value={values.parentName}
                  aria-invalid={errors.parentName ? true : undefined}
                  aria-describedby={errors.parentName ? 'tour-parent-name-error' : undefined}
                  onChange={onChange('parentName')}
                />
                {errors.parentName && (
                  <p id="tour-parent-name-error" className={styles['tour-field-error']}>
                    {errors.parentName}
                  </p>
                )}
              </div>

              <div className={styles['tour-field']}>
                <label className={styles['tour-label']} htmlFor="tour-phone">
                  Phone (required)
                </label>
                <input
                  id="tour-phone"
                  className={inputClass(Boolean(errors.phone))}
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={values.phone}
                  aria-invalid={errors.phone ? true : undefined}
                  aria-describedby={errors.phone ? 'tour-phone-error' : undefined}
                  onChange={onChange('phone')}
                />
                {errors.phone && (
                  <p id="tour-phone-error" className={styles['tour-field-error']}>
                    {errors.phone}
                  </p>
                )}
              </div>

              <div className={styles['tour-field']}>
                <label className={styles['tour-label']} htmlFor="tour-email">
                  Email (required)
                </label>
                <input
                  id="tour-email"
                  className={inputClass(Boolean(errors.email))}
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  value={values.email}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? 'tour-email-error' : undefined}
                  onChange={onChange('email')}
                />
                {errors.email && (
                  <p id="tour-email-error" className={styles['tour-field-error']}>
                    {errors.email}
                  </p>
                )}
              </div>

              <div className={styles['tour-field']}>
                <label className={styles['tour-label']} htmlFor="tour-child-count">
                  How many children do you want to enroll? (required)
                </label>
                <select
                  id="tour-child-count"
                  className={[
                    styles['tour-select'],
                    errors.childCount ? styles['tour-input-invalid'] : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  name="childCount"
                  required
                  value={values.childCount}
                  aria-invalid={errors.childCount ? true : undefined}
                  aria-describedby={errors.childCount ? 'tour-child-count-error' : undefined}
                  onChange={onChange('childCount')}
                >
                  <option value="">Choose one</option>
                  {TOUR_CHILD_COUNTS.map(count => (
                    <option key={count} value={count}>
                      {count}
                    </option>
                  ))}
                </select>
                {errors.childCount && (
                  <p id="tour-child-count-error" className={styles['tour-field-error']}>
                    {errors.childCount}
                  </p>
                )}
              </div>

              <div className={styles['tour-field']}>
                <label className={styles['tour-label']} htmlFor="tour-child-ages">
                  Child ages or grades (optional)
                </label>
                <input
                  id="tour-child-ages"
                  className={styles['tour-input']}
                  name="childAges"
                  type="text"
                  value={values.childAges}
                  aria-invalid={errors.childAges ? true : undefined}
                  aria-describedby={errors.childAges ? 'tour-child-ages-error' : undefined}
                  onChange={onChange('childAges')}
                />
                {errors.childAges && (
                  <p id="tour-child-ages-error" className={styles['tour-field-error']}>
                    {errors.childAges}
                  </p>
                )}
              </div>

              <fieldset
                id="tour-program"
                className={styles['tour-field']}
                tabIndex={-1}
                aria-invalid={errors.programInterest ? true : undefined}
                aria-describedby={
                  errors.programInterest ? 'tour-program-error' : undefined
                }
              >
                <legend className={styles['tour-label']}>
                  Program interest (optional)
                </legend>
                <div className={styles['tour-choices']}>
                  {TOUR_PROGRAMS.map(program => (
                    <label key={program} className={styles['tour-choice']}>
                      <input
                        type="radio"
                        name="programInterest"
                        value={program}
                        checked={values.programInterest === program}
                        onChange={onChange('programInterest')}
                      />
                      {program}
                    </label>
                  ))}
                </div>
                {errors.programInterest && (
                  <p id="tour-program-error" className={styles['tour-field-error']}>
                    {errors.programInterest}
                  </p>
                )}
              </fieldset>

              <div className={styles['tour-field']}>
                <label className={styles['tour-label']} htmlFor="tour-preferred-times">
                  Preferred days or times (optional)
                </label>
                <input
                  id="tour-preferred-times"
                  className={styles['tour-input']}
                  name="preferredTimes"
                  type="text"
                  value={values.preferredTimes}
                  onChange={onChange('preferredTimes')}
                />
              </div>

              <div className={styles['tour-field']}>
                <label className={styles['tour-label']} htmlFor="tour-heard-about">
                  How did you hear about us? (optional)
                </label>
                <input
                  id="tour-heard-about"
                  className={styles['tour-input']}
                  name="heardAbout"
                  type="text"
                  value={values.heardAbout}
                  onChange={onChange('heardAbout')}
                />
              </div>

              <div className={styles['tour-field']}>
                <label className={styles['tour-label']} htmlFor="tour-message">
                  Message (optional)
                </label>
                <textarea
                  id="tour-message"
                  className={styles['tour-textarea']}
                  name="message"
                  rows={5}
                  value={values.message}
                  onChange={onChange('message')}
                />
              </div>

              <p className={styles['tour-consent']}>{TOUR_CONSENT}</p>
              <PrivacyNotice />
              <button
                ref={submitButtonRef}
                className={styles['tour-button']}
                type="submit"
                disabled={submitting || Boolean(pending)}
              >
                Send tour request
              </button>
            </form>
          )}
          {pending && !submitted && (
            <TourContactConfirm
              phone={pending.phone}
              email={pending.email}
              sending={submitting}
              onConfirm={sendPending}
              onEdit={editContact}
            />
          )}
          <noscript>
            <p>
              Call or text Hannah at {phone} or email <EmailAddress ctaLocation="tour" />.
            </p>
          </noscript>
        </div>
      </section>
    </CanvasView>
  );
};

export default TourPage;
