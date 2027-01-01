import InstagramIcon from '@mui/icons-material/Instagram';
import { IconButton, Link } from '@mui/material';
import { instagramUrl, organizationName } from '../../config/publicCopy';

interface InstagramLinkProps {
  /** Icon-only for the header. Labeled for the footer. */
  variant?: 'icon' | 'labeled';
}

const instagramLabel = `${organizationName} on Instagram`;

/** Shared Instagram profile link with the Instagram logo. */
const InstagramLink = ({ variant = 'icon' }: InstagramLinkProps) => {
  const shared = {
    href: instagramUrl,
    target: '_blank' as const,
    rel: 'me noopener noreferrer',
    'aria-label': `${instagramLabel} (opens in a new tab)`,
  };

  if (variant === 'labeled') {
    return (
      <Link
        {...shared}
        underline="hover"
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 1,
          minHeight: 44,
          color: 'var(--color-text)',
          fontFamily: 'var(--font-primary)',
          fontWeight: 700,
        }}
      >
        <InstagramIcon aria-hidden="true" />
        Instagram
      </Link>
    );
  }

  return (
    <IconButton
      component="a"
      {...shared}
      sx={{
        minWidth: 44,
        minHeight: 44,
        flexShrink: 0,
        color: 'var(--text-dark)',
        '&:hover': {
          backgroundColor: 'var(--light-gray)',
        },
      }}
    >
      <InstagramIcon />
    </IconButton>
  );
};

export default InstagramLink;
