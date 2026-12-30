import { render, screen } from '@testing-library/react';
import {
  Body,
  Button,
  Description,
  Label,
  Select,
  Textarea,
  TextField,
  Title,
} from './index';

describe('component library fonts', () => {
  it('renders titles, body, and descriptions in the secondary font', () => {
    render(
      <>
        <Title level={1}>School title</Title>
        <Body>Body copy for families.</Body>
        <Description>A short description of the program.</Description>
      </>
    );

    expect(screen.getByRole('heading', { name: 'School title' })).toHaveAttribute(
      'data-font',
      'secondary'
    );
    expect(screen.getByText('Body copy for families.')).toHaveAttribute(
      'data-font',
      'secondary'
    );
    expect(
      screen.getByText('A short description of the program.')
    ).toHaveAttribute('data-font', 'secondary');
  });

  it('renders buttons, labels, and form fields in the primary font', () => {
    render(
      <>
        <Label htmlFor="library-name">Name</Label>
        <TextField id="library-name" defaultValue="Sample name" />
        <Select aria-label="Program" defaultValue="part-time">
          <option value="part-time">Part-time</option>
        </Select>
        <Textarea aria-label="Message" defaultValue="Sample message" />
        <Button>Send</Button>
      </>
    );

    expect(screen.getByText('Name')).toHaveAttribute('data-font', 'primary');
    expect(screen.getByLabelText('Name')).toHaveAttribute('data-font', 'primary');
    expect(screen.getByLabelText('Program')).toHaveAttribute(
      'data-font',
      'primary'
    );
    expect(screen.getByLabelText('Message')).toHaveAttribute(
      'data-font',
      'primary'
    );
    expect(screen.getByRole('button', { name: 'Send' })).toHaveAttribute(
      'data-font',
      'primary'
    );
  });
});
