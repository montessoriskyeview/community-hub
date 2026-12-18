import { act, fireEvent, render, screen } from '@testing-library/react';
import { PLATFORM_LIMITS } from '../../teach/config';
import { fetchStorage } from '../../teach/api';
import { saveAdminSecret } from '../../teach/browser';
import { StorageReport } from '../../teach/types';
import { TeachStorage } from './TeachStorage';

jest.mock('../../teach/api', () => ({
  fetchStorage: jest.fn(),
}));

const fetchStorageMock = fetchStorage as jest.MockedFunction<typeof fetchStorage>;
const SECRET = 'director-secret';

const deferred = <T,>() => {
  let resolve: (value: T) => void = () => undefined;
  let reject: (reason: unknown) => void = () => undefined;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

const report = (overrides: Partial<StorageReport> = {}): StorageReport => ({
  bytes: 512,
  objects: 3,
  largest: 2.5 * 1024 * 1024,
  budgetBytes: 1536,
  percent: 12,
  measuredAt: '2026-12-18T18:00:00.000Z',
  limits: PLATFORM_LIMITS,
  ...overrides,
});

const sessionStore = new Map<string, string>();

const installSession = () => {
  sessionStore.clear();
  const storage = window.sessionStorage;
  (storage.getItem as jest.Mock).mockImplementation((key: string) =>
    sessionStore.has(key) ? sessionStore.get(key) ?? null : null
  );
  (storage.setItem as jest.Mock).mockImplementation((key: string, value: string) => {
    sessionStore.set(key, String(value));
  });
  (storage.removeItem as jest.Mock).mockImplementation((key: string) => {
    sessionStore.delete(key);
  });
  (storage.clear as jest.Mock).mockImplementation(() => {
    sessionStore.clear();
  });
};

const renderUnlocked = () => {
  saveAdminSecret(SECRET);
  return render(<TeachStorage />);
};

describe.skip('signup storage', () => {
  beforeEach(() => {
    installSession();
    saveAdminSecret('');
    fetchStorageMock.mockReset();
  });

  it('asks for the director password, then shows bytes, kilobytes, and megabytes', async () => {
    const current = report();
    fetchStorageMock.mockResolvedValue(current);
    render(<TeachStorage />);

    expect(screen.getByRole('heading', { name: 'Signup storage' })).toBeInTheDocument();
    expect(screen.getByText(/Enter the director password/)).toBeInTheDocument();
    expect(fetchStorageMock).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText(/Director password/), { target: { value: SECRET } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByText('512 B of 1.5 KB')).toBeInTheDocument();
    expect(fetchStorageMock).toHaveBeenCalledWith(SECRET);
    expect(screen.getByText('3 stored objects. Largest is 2.50 MB.')).toBeInTheDocument();
    expect(screen.getByText(`Measured ${new Date(current.measuredAt).toLocaleString()}.`)).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Signup store usage' })).toHaveAttribute('aria-valuenow', '12');
    expect(screen.getByText(PLATFORM_LIMITS.budgetLabel)).toBeInTheDocument();
    expect(screen.getByText(PLATFORM_LIMITS.perObjectLabel)).toBeInTheDocument();
    expect(screen.getByText(PLATFORM_LIMITS.metadataLabel)).toBeInTheDocument();
    expect(screen.getByText(PLATFORM_LIMITS.functionTmpLabel)).toBeInTheDocument();
    expect(screen.getByText(PLATFORM_LIMITS.quotaNote)).toBeInTheDocument();
    expect(screen.getByText(/measures the teaching signup store/)).toBeInTheDocument();
    expect(screen.queryByLabelText(/Director password/)).not.toBeInTheDocument();
  });

  it('formats a gigabyte store and a single object', async () => {
    const current = report({
      bytes: 1.25 * 1024 * 1024 * 1024,
      objects: 1,
      largest: 0,
      budgetBytes: 1024,
      percent: 80,
      measuredAt: '2027-01-04T12:00:00.000Z',
    });
    fetchStorageMock.mockResolvedValue(current);
    renderUnlocked();

    expect(await screen.findByText('1.25 GB of 1.0 KB')).toBeInTheDocument();
    expect(screen.getByText('1 stored object. Largest is 0 B.')).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Signup store usage' })).toHaveAttribute('aria-valuenow', '80');
    expect(screen.getByText(`Measured ${new Date(current.measuredAt).toLocaleString()}.`)).toBeInTheDocument();
  });

  it('locks the page when the stored password is rejected', async () => {
    fetchStorageMock.mockRejectedValue(new Error('Wrong password'));
    renderUnlocked();

    expect(await screen.findByLabelText(/Director password/)).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('shows a load error and keeps the report page open', async () => {
    fetchStorageMock.mockRejectedValue(new Error('The store could not be read.'));
    renderUnlocked();

    expect(await screen.findByRole('alert')).toHaveTextContent('The store could not be read.');
    expect(screen.getByRole('heading', { name: 'Signup storage' })).toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Director password/)).not.toBeInTheDocument();
  });

  it('ignores a storage report that arrives after the page is gone', async () => {
    const late = deferred<StorageReport>();
    fetchStorageMock.mockReturnValueOnce(late.promise);
    const view = renderUnlocked();
    view.unmount();
    await act(async () => {
      late.resolve(report());
    });

    const failed = deferred<StorageReport>();
    fetchStorageMock.mockReturnValueOnce(failed.promise);
    renderUnlocked().unmount();
    await act(async () => {
      failed.reject(new Error('late'));
      await failed.promise.catch(() => undefined);
    });

    expect(fetchStorageMock).toHaveBeenCalledTimes(2);
  });
});
