import { FormEvent, ReactNode, useCallback, useState } from 'react';
import { Button, TextField } from '@mui/material';
import { CanvasView } from '../../components/shared/Canvas/CanvasView';
import { ContentContainer } from '../../components/shared/ContentContainer';
import { Typography } from '../../components/shared/Typography';
import { loadAdminSecret, saveAdminSecret } from '../../teach/browser';

interface AdminGateProps {
  title: string;
  intro: string;
  children: (secret: string, reject: () => void) => ReactNode;
}

export const AdminGate = ({ title, intro, children }: AdminGateProps) => {
  const stored = loadAdminSecret();
  const [secret, setSecret] = useState(stored);
  const [draft, setDraft] = useState('');
  const [unlocked, setUnlocked] = useState(Boolean(stored));

  const reject = useCallback(() => {
    saveAdminSecret('');
    setSecret('');
    setUnlocked(false);
  }, []);

  const unlock = (event: FormEvent) => {
    event.preventDefault();
    const next = draft.trim();
    if (!next) {
      return;
    }
    saveAdminSecret(next);
    setSecret(next);
    setUnlocked(true);
  };

  if (!unlocked) {
    return (
      <CanvasView>
        <ContentContainer
          variant="card"
          spacing="lg"
          style={{ textAlign: 'left', border: '3px solid var(--primary-blue)' }}
        >
          <Typography variant="h1" sx={{ fontSize: 'var(--text-3xl)', fontWeight: 700 }}>
            {title}
          </Typography>
          <Typography variant="body1" sx={{ marginY: 'var(--spacing-md)' }}>
            {intro}
          </Typography>
          <form onSubmit={unlock}>
            <TextField
              label="Director password"
              type="password"
              value={draft}
              onChange={event => setDraft(event.target.value)}
              fullWidth
              required
              autoComplete="current-password"
            />
            <Button type="submit" variant="contained" sx={{ marginTop: 2 }}>
              Continue
            </Button>
          </form>
        </ContentContainer>
      </CanvasView>
    );
  }

  return <>{children(secret, reject)}</>;
};
