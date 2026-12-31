import { render, screen } from '@testing-library/react';
import { Description } from '@mui/icons-material';
import { MemoryRouter } from 'react-router-dom';
import { ResourceListItem } from './ResourceListItem';

const renderItem = (link: string) =>
  render(
    <ResourceListItem
      resource={{ title: 'Handbook', description: 'For families', link, Icon: Description }}
      category="Forms"
      categoryColor="#514C43"
      index={0}
    />,
    { wrapper: MemoryRouter }
  );

describe('ResourceListItem', () => {
  it('links to a page on this site in the same tab', () => {
    renderItem('/schedule');
    const link = screen.getByRole('link', { name: /Handbook/ });
    expect(link).toHaveAttribute('href', '/schedule');
    expect(link).not.toHaveAttribute('target');
  });

  it.each(['/handbook.pdf', 'https://example.com/form'])('opens %s in a new tab', href => {
    renderItem(href);
    const link = screen.getByRole('link', { name: /Handbook/ });
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });
});
