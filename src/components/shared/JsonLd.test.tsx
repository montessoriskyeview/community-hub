import { render, screen } from '@testing-library/react';
import JsonLd from './JsonLd';

describe('JsonLd', () => {
  it('writes parseable data that cannot close its own script tag', () => {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: '</script><b>Hi</b>',
    };
    render(<JsonLd id="article-data" data={data} />);

    // Script tags are ignored by default text queries.
    const jsonLd = screen.getByText((_content, element) => element?.id === 'article-data', {
      ignore: false,
    });
    const text = jsonLd.textContent ?? '';

    expect(text).not.toContain('<');
    expect(JSON.parse(text)).toEqual(data);
  });
});
