import { act, fireEvent, render, screen } from '@testing-library/react';
import { MapInfo } from './Home';

const mapLink = 'https://maps.google.com/?q=36.2893875,-115.311701&z=15';

describe('map info', () => {
  const writeText = jest.fn();
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    writeText.mockReset();
    writeText.mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    errorSpy.mockRestore();
    jest.useRealTimers();
  });

  it('copies the map link and ignores a click away before the note hides', async () => {
    jest.useFakeTimers();
    render(<MapInfo title="Campus" />);

    fireEvent.click(screen.getByRole('button', { name: /copy link/i }));
    await act(async () => {
      await Promise.resolve();
    });

    expect(writeText).toHaveBeenCalledWith(mapLink);
    expect(screen.getByText('Copied!')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(1);
    });
    fireEvent.click(document.body);
    expect(screen.getByText('Copied!')).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(5000);
    });
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.queryByText('Copied!')).not.toBeInTheDocument();
  });

  it('uses a text field when the clipboard is unavailable', async () => {
    const execCommand = jest.fn().mockReturnValue(true);
    document.execCommand = execCommand;
    writeText.mockRejectedValue(new Error('clipboard blocked'));
    render(<MapInfo title="Campus" />);

    fireEvent.click(screen.getByRole('button', { name: /copy link/i }));

    expect(await screen.findByText('Copied!')).toBeInTheDocument();
    expect(execCommand).toHaveBeenCalledWith('copy');
    expect(errorSpy).toHaveBeenCalledWith(
      'Failed to copy to clipboard:',
      expect.any(Error)
    );
  });

  it('reports when both copy attempts fail', async () => {
    document.execCommand = jest.fn(() => {
      throw new Error('copy blocked');
    });
    writeText.mockRejectedValue(new Error('clipboard blocked'));
    render(<MapInfo title="Campus" />);

    fireEvent.click(screen.getByRole('button', { name: /copy link/i }));

    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.queryByText('Copied!')).not.toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalledWith(
      'Fallback copy also failed:',
      expect.any(Error)
    );
  });

  it('reports when the map cannot be opened', () => {
    window.open = jest.fn(() => {
      throw new Error('popup blocked');
    });
    render(<MapInfo title="Campus" />);

    fireEvent.click(screen.getByRole('button', { name: /open in new tab/i }));

    expect(errorSpy).toHaveBeenCalledWith('Failed to open link:', expect.any(Error));
  });
});
