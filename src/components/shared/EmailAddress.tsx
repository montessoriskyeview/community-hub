import { email as publicEmail } from '../../config/publicCopy';
import { trackEmailConversion } from '../../utils/analytics';
import { EMAIL, createEmailLink } from './contactUtils';
import './email-address.css';

interface IEmailAddressProps {
  /** Address to link. Defaults to the public school email. */
  address?: string;
  className?: string;
  /** Where the link sits. The address is not sent. */
  ctaLocation?: string;
}

/** Mailto target. The public address keeps the shared subject line. */
const mailHref = (address: string): string => {
  if (address.toLowerCase() === EMAIL) {
    return createEmailLink();
  }

  return `mailto:${address}`;
};

/**
 * Renders an email address as a link that opens the device email app.
 */
const EmailAddress = ({
  address = publicEmail,
  className,
  ctaLocation,
}: IEmailAddressProps) => {
  const classes = ['email-address', className].filter(Boolean).join(' ');

  return (
    <a
      className={classes}
      href={mailHref(address)}
      onClick={() => trackEmailConversion(ctaLocation)}
    >
      {address}
    </a>
  );
};

export default EmailAddress;
