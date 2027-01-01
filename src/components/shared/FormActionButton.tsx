import { Button, type ButtonProps } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { trackTourCtaClick } from '../../utils/analytics';
import { formActionState } from './formAction';

interface IFormActionButtonProps {
  to: string;
  children: React.ReactNode;
  variant?: ButtonProps['variant'];
  sx?: ButtonProps['sx'];
  /** Page or control that offered Book a Tour. */
  ctaLocation?: string;
}

/**
 * Call-to-action that opens an on-site form at the top of the page.
 * Use this for every button that leads to a form, including future ones.
 */
const isTourDestination = (to: string) => {
  const path = to.split('?')[0].split('#')[0];
  return path === '/tour';
};

export const FormActionButton = ({
  to,
  children,
  variant = 'contained',
  sx,
  ctaLocation = 'site',
}: IFormActionButtonProps) => (
  <Button
    component={RouterLink}
    to={to}
    state={formActionState}
    variant={variant}
    onClick={() => {
      if (isTourDestination(to)) {
        trackTourCtaClick(ctaLocation);
      }
    }}
    sx={
      (sx
        ? [{ minHeight: 44, fontFamily: 'var(--font-primary)' }, sx]
        : { minHeight: 44, fontFamily: 'var(--font-primary)' }) as ButtonProps['sx']
    }
  >
    {children}
  </Button>
);
