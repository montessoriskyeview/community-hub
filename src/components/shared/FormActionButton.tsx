import { Button, type ButtonProps } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { formActionState } from './formAction';

interface IFormActionButtonProps {
  to: string;
  children: React.ReactNode;
  variant?: ButtonProps['variant'];
  sx?: ButtonProps['sx'];
}

/**
 * Call-to-action that opens an on-site form at the top of the page.
 * Use this for every button that leads to a form, including future ones.
 */
export const FormActionButton = ({
  to,
  children,
  variant = 'contained',
  sx,
}: IFormActionButtonProps) => (
  <Button
    component={RouterLink}
    to={to}
    state={formActionState}
    variant={variant}
    sx={
      (sx
        ? [{ minHeight: 44 }, sx]
        : { minHeight: 44 }) as ButtonProps['sx']
    }
  >
    {children}
  </Button>
);
