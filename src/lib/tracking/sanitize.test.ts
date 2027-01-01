import { sanitizeEventParams } from './sanitize';

describe('sanitizeEventParams', () => {
  it('keeps catalog parameters and drops blocked keys', () => {
    expect(
      sanitizeEventParams({
        method: 'email',
        cta_location: 'footer',
        email: 'ada@example.com',
        phone: '7025550100',
        parentName: 'Ada Lovelace',
        message: 'Please call me',
      })
    ).toEqual({
      method: 'email',
      cta_location: 'footer',
    });
  });

  it('drops values that look like an email address or phone number', () => {
    expect(
      sanitizeEventParams({
        cta_location: 'ada@example.com',
        extra: '(702) 555-0100',
        send_to: 'AW-16665018583/Z8tpCOHniPQaENeBwIo-',
        page_location: 'https://montessoriskyeview.com/tour',
      })
    ).toEqual({
      send_to: 'AW-16665018583/Z8tpCOHniPQaENeBwIo-',
      page_location: 'https://montessoriskyeview.com/tour',
    });
  });

  it('returns undefined when there are no parameters', () => {
    expect(sanitizeEventParams()).toBeUndefined();
  });
});
