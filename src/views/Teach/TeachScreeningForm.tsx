import { FormEvent, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  TextField,
} from '@mui/material';
import { PrivacyNotice } from '../../components/shared/PrivacyNotice';
import { Typography } from '../../components/shared/Typography';
import { teachAgeOptions, teachPageContent } from '../../i18n/pages/teach';
import { trackTeachFormSubmit } from '../../teach/analytics';
import { trackFormStart } from '../../utils/analytics';
import { submitScreening } from '../../teach/api';
import { loadTeachEmail, loadTeachName, saveTeachEmail, saveTeachName } from '../../teach/browser';
import { validateScreening } from '../../teach/model';

const fieldSx = {
  '& .MuiInputBase-root': {
    minHeight: 44,
  },
};

export const TeachScreeningForm = () => {
  const [name, setName] = useState(loadTeachName);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(loadTeachEmail);
  const [experience, setExperience] = useState('');
  const [selectedAges, setSelectedAges] = useState<string[]>([]);
  const [availability, setAvailability] = useState('');
  const [error, setError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const formStarted = useRef(false);

  const onFormFocus = () => {
    if (formStarted.current) {
      return;
    }
    formStarted.current = true;
    trackFormStart('screening');
  };

  const toggleAge = (id: string) => {
    setSelectedAges(current =>
      current.includes(id) ? current.filter(item => item !== id) : [...current, id]
    );
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const ages = teachAgeOptions
      .filter(option => selectedAges.includes(option.id))
      .map(option => option.label)
      .join(', ');
    const prepared = validateScreening({
      name,
      phone,
      email,
      experience,
      ages,
      availability,
    });
    if (!prepared.ok) {
      setSent(false);
      setError(prepared.error);
      setEmailError(prepared.error.toLowerCase().includes('email') ? prepared.error : '');
      return;
    }
    saveTeachName(prepared.value.name);
    saveTeachEmail(prepared.value.email);
    setName(prepared.value.name);
    setEmail(prepared.value.email);
    setLoading(true);
    setError('');
    setEmailError('');
    try {
      await submitScreening(prepared.value);
      trackTeachFormSubmit('screening');
      setSent(true);
      setExperience('');
      setSelectedAges([]);
      setAvailability('');
    } catch (reason) {
      setSent(false);
      setError(reason instanceof Error ? reason.message : teachPageContent.serviceDown);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Typography
        id="teach-screening-title"
        variant="h2"
        tabIndex={-1}
        sx={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}
      >
        {teachPageContent.screeningTitle}
      </Typography>
      <Typography
        variant="h3"
        sx={{
          fontSize: 'var(--text-xl)',
          fontWeight: 700,
          lineHeight: 1.5,
          color: 'var(--text-dark)',
        }}
      >
        {teachPageContent.vettingHeading}
      </Typography>
      <Typography variant="body1" sx={{ lineHeight: 1.5, color: 'var(--text-dark)' }}>
        {teachPageContent.vettingParagraph}
      </Typography>
      <Dialog
        open={sent}
        onClose={() => setSent(false)}
        aria-labelledby="teach-interest-sent-title"
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle id="teach-interest-sent-title">{teachPageContent.interestSentTitle}</DialogTitle>
        <DialogContent>
          <Typography variant="body1" sx={{ paddingTop: 'var(--spacing-sm)', lineHeight: 1.5 }}>
            {teachPageContent.interestSentBody}
          </Typography>
        </DialogContent>
        <DialogActions sx={{ padding: 2 }}>
          <Button
            type="button"
            variant="contained"
            onClick={() => setSent(false)}
            sx={{ minHeight: 44, padding: '16px 32px' }}
          >
            {teachPageContent.interestSentClose}
          </Button>
        </DialogActions>
      </Dialog>
      {error && (
        <Alert severity="warning" sx={{ marginTop: 'var(--spacing-md)' }}>
          {error}
        </Alert>
      )}
      <Box
        component="form"
        noValidate
        onSubmit={submit}
        onFocusCapture={onFormFocus}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--spacing-md)',
          marginTop: 'var(--spacing-lg)',
        }}
      >
        <TextField
          label={teachPageContent.nameLabel}
          name="name"
          value={name}
          onChange={event => setName(event.target.value)}
          required
          fullWidth
          autoComplete="name"
          sx={fieldSx}
        />
        <TextField
          label={teachPageContent.phoneLabel}
          name="phone"
          type="tel"
          value={phone}
          onChange={event => setPhone(event.target.value)}
          required
          fullWidth
          autoComplete="tel"
          sx={fieldSx}
        />
        <TextField
          label={teachPageContent.emailLabel}
          name="email"
          type="email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          required
          fullWidth
          autoComplete="email"
          error={Boolean(emailError)}
          helperText={emailError || teachPageContent.emailHelp}
          sx={fieldSx}
        />
        <TextField
          label={teachPageContent.experienceLabel}
          name="experience"
          value={experience}
          onChange={event => setExperience(event.target.value)}
          required
          fullWidth
          multiline
          minRows={3}
          helperText={teachPageContent.heroExperience}
        />
        <fieldset
          style={{
            border: '1px solid var(--primary-blue)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--spacing-md)',
            margin: 0,
          }}
        >
          <legend>
            <Typography variant="body1" component="span" sx={{ fontWeight: 700 }}>
              {teachPageContent.agesLegend}
            </Typography>
          </legend>
          {teachAgeOptions.map(option => (
            <FormControlLabel
              key={option.id}
              control={
                <Checkbox
                  checked={selectedAges.includes(option.id)}
                  onChange={() => toggleAge(option.id)}
                />
              }
              label={option.label}
              sx={{
                display: 'flex',
                minHeight: 44,
                marginLeft: 0,
                marginRight: 0,
              }}
            />
          ))}
        </fieldset>
        <TextField
          label={teachPageContent.availabilityLabel}
          name="availability"
          value={availability}
          onChange={event => setAvailability(event.target.value)}
          required
          fullWidth
          multiline
          minRows={3}
        />
        <PrivacyNotice />
        <Button
          type="submit"
          variant="contained"
          disabled={loading}
          sx={{
            alignSelf: 'flex-start',
            minHeight: 44,
            padding: '16px 32px',
          }}
        >
          {teachPageContent.submitInterest}
        </Button>
      </Box>
    </>
  );
};
