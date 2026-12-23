import { Typography as MuiTypography, TypographyProps } from '@mui/material';
import { styled } from '@mui/material/styles';

interface CustomTypographyProps extends TypographyProps {
  variant?:
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6'
    | 'subtitle1'
    | 'subtitle2'
    | 'body1'
    | 'body2';
  color?: 'primary' | 'secondary' | 'text' | 'light' | 'white';
  component?: React.ElementType;
}

const StyledTypography = styled(MuiTypography)<CustomTypographyProps>`
  font-family: ${props =>
    props.variant?.startsWith('h')
      ? 'var(--font-primary)'
      : 'var(--font-body)'};
  font-size: ${props => {
    switch (props.variant) {
      case 'h1':
        return 'var(--text-title)';
      case 'h2':
        return 'var(--text-section)';
      case 'h3':
      case 'h4':
      case 'h5':
      case 'h6':
      case 'subtitle1':
        return 'var(--text-subheading)';
      case 'subtitle2':
        return 'var(--text-practical)';
      case 'body1':
      case 'body2':
        return 'var(--text-body)';
      default:
        return 'var(--text-base)';
    }
  }};
  color: var(--color-text);
  line-height: ${props =>
    props.variant?.startsWith('h')
      ? 'var(--leading-tight)'
      : 'var(--leading-normal)'};
  margin-bottom: ${props => {
    if (props.variant?.startsWith('h')) {
      switch (props.variant) {
        case 'h1':
        case 'h2':
          return 'var(--spacing-xl)';
        default:
          return 'var(--spacing-lg)';
      }
    }
    return 'var(--spacing-lg)';
  }};
  text-shadow: none;
  font-weight: ${props => (props.variant?.startsWith('h') ? '700' : '400')};
`;

export const Typography = (props: CustomTypographyProps) => {
  return <StyledTypography {...props} />;
};
