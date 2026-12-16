import { email as publicEmail } from '../../config/publicCopy';
import { EMAIL, createEmailLink } from './contactUtils';
import './email-address.css';

interface IEmailAddressProps {
  /** Address to link. Defaults to the public school email. */
  address?: string;
  className?: string;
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
const EmailAddress = ({ address = publicEmail, className }: IEmailAddressProps) => {
  const classes = ['email-address', className].filter(Boolean).join(' ');

  return (
    <a className={classes} href={mailHref(address)}>
      {address}
    </a>
  );
};

export default EmailAddress;
