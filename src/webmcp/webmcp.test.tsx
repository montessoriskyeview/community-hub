import { act, render, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { TOUR_ENDPOINT } from '../tour/copy';
import { TeachScreeningForm } from '../views/Teach/TeachScreeningForm';
import TourPage from '../views/Tour/TourPage';
import { createSiteTools } from './siteTools';
import { schemaProblems } from './schemas';
import { createTeachTools } from './teachTools';
import { createTourTools } from './tourTools';
import WebMcpSiteTools from './WebMcpSiteTools';
import { WebMcpTool } from './modelContext';

const bannedCopy = /\b(tuition|payments?|fees?|billing|pricing|prices?|refunds?)\b/i;

const sampleTools = (): WebMcpTool[] => [
  ...createSiteTools({ pathname: '/', hash: '', navigate: jest.fn() }),
  ...createTourTools({
    apply: () => ({ status: 'invalid', fields: {} }),
    send: async () => ({ sent: false, error: 'Not sent.' }),
    reviewVisible: true,
  }),
  ...createTeachTools({
    apply: () => ({ status: 'invalid', error: 'Add your name.' }),
    send: async () => ({ sent: false, error: 'Not sent.' }),
    reviewVisible: true,
  }),
];

interface RegisteredTool {
  name: string;
  description: string;
  inputSchema: { additionalProperties?: boolean };
  outputSchema: object;
  execute: (
    input: Record<string, unknown>,
    options: { signal: AbortSignal }
  ) => unknown;
}

const installContext = () => {
  const signals: AbortSignal[] = [];
  const registerTool = jest.fn(async (tool: RegisteredTool, options: { signal: AbortSignal }) => {
    signals.push(options.signal);
    return undefined;
  });
  const waitForToolsUntil = jest.fn();
  Object.defineProperty(document, 'modelContext', {
    configurable: true,
    writable: true,
    value: { registerTool, waitForToolsUntil },
  });
  return { registerTool, signals };
};

const clearContext = () => {
  delete (document as { modelContext?: unknown }).modelContext;
};

const latestTool = (
  registerTool: jest.Mock,
  name: string
): RegisteredTool | undefined => {
  const matches = registerTool.mock.calls
    .map(call => call[0] as RegisteredTool)
    .filter(tool => tool.name === name);
  return matches[matches.length - 1];
};

const callTool = async (tool: RegisteredTool, input: Record<string, unknown> = {}) => {
  let result: unknown;
  await act(async () => {
    result = await tool.execute(input, { signal: new AbortController().signal });
  });
  return result as Record<string, unknown>;
};

describe('WebMCP tools', () => {
  afterEach(() => {
    clearContext();
  });

  it('does nothing when the browser has no model context', () => {
    expect(() =>
      render(
        <MemoryRouter>
          <WebMcpSiteTools />
        </MemoryRouter>
      )
    ).not.toThrow();
  });

  it('drops tools when the page unmounts', async () => {
    const { registerTool, signals } = installContext();
    const view = render(
      <MemoryRouter>
        <WebMcpSiteTools />
      </MemoryRouter>
    );
    await waitFor(() => expect(registerTool).toHaveBeenCalled());
    view.unmount();
    expect(signals.length).toBeGreaterThan(0);
    expect(signals.every(signal => signal.aborted)).toBe(true);
  });

  it('registers closed input and output schemas and refuses private pages', async () => {
    sampleTools().forEach(tool => {
      expect(schemaProblems(tool.inputSchema, `${tool.name} input`)).toEqual([]);
      expect(schemaProblems(tool.outputSchema, `${tool.name} output`)).toEqual([]);
      expect(tool.inputSchema.additionalProperties).toBe(false);
      expect(tool.description).not.toMatch(bannedCopy);
    });

    const { registerTool } = installContext();
    render(
      <MemoryRouter initialEntries={['/parents']}>
        <WebMcpSiteTools />
      </MemoryRouter>
    );
    await act(async () => undefined);
    expect(registerTool).not.toHaveBeenCalled();
  });

  it('refuses private and admin paths', async () => {
    const { registerTool } = installContext();
    render(
      <MemoryRouter initialEntries={['/']}>
        <WebMcpSiteTools />
      </MemoryRouter>
    );
    await waitFor(() => expect(latestTool(registerTool, 'navigate_to_page')).toBeDefined());
    const navigate = latestTool(registerTool, 'navigate_to_page');
    expect(navigate).toBeDefined();
    const parents = await callTool(navigate as RegisteredTool, { path: '/parents' });
    const admin = await callTool(navigate as RegisteredTool, { path: '/teach/review' });
    expect(parents).toMatchObject({
      path: '/',
      error: 'That page is not available from here.',
    });
    expect(admin).toMatchObject({
      path: '/',
      error: 'That page is not available from here.',
    });
    const faq = await callTool(navigate as RegisteredTool, { path: '/faq' });
    expect(faq).toEqual({ path: '/faq' });
  });

  it('prepares a tour without sending, then sends only from the review', async () => {
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    const { registerTool } = installContext();
    render(
      <MemoryRouter>
        <TourPage />
      </MemoryRouter>
    );
    await waitFor(() => expect(latestTool(registerTool, 'prepare_tour_request')).toBeDefined());
    expect(latestTool(registerTool, 'send_tour_request')).toBeUndefined();

    const prepare = latestTool(registerTool, 'prepare_tour_request') as RegisteredTool;
    const invalid = await callTool(prepare, { parentName: '' });
    expect(invalid.status).toBe('invalid');
    expect(invalid.fields).toEqual(
      expect.objectContaining({
        parentName: expect.any(String),
        phone: expect.any(String),
        email: expect.any(String),
        childCount: expect.any(String),
      })
    );
    expect(fetchMock).not.toHaveBeenCalled();
    expect(latestTool(registerTool, 'send_tour_request')).toBeUndefined();

    const ready = await callTool(prepare, {
      parentName: 'Ada Lovelace',
      phone: '7025550100',
      email: 'ada@example.com',
      childCount: '2',
    });
    expect(ready).toMatchObject({
      status: 'reviewing',
      parentName: 'Ada Lovelace',
      phone: '7025550100',
      email: 'ada@example.com',
      childCount: '2',
    });
    await waitFor(() => expect(latestTool(registerTool, 'send_tour_request')).toBeDefined());
    expect(fetchMock).not.toHaveBeenCalled();

    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    const send = latestTool(registerTool, 'send_tour_request') as RegisteredTool;
    const sent = await callTool(send);
    expect(sent).toEqual({ sent: true });
    expect(fetchMock).toHaveBeenCalledWith(
      TOUR_ENDPOINT,
      expect.objectContaining({
        method: 'POST',
        body: expect.stringContaining('"parentName":"Ada Lovelace"'),
      })
    );
  });

  it('keeps teaching interest unsent until the review is showing', async () => {
    class Observer {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    window.ResizeObserver = Observer as unknown as typeof ResizeObserver;
    const fetchMock = jest.fn();
    global.fetch = fetchMock as unknown as typeof fetch;
    const { registerTool } = installContext();
    render(
      <MemoryRouter>
        <TeachScreeningForm />
      </MemoryRouter>
    );
    await waitFor(() => expect(latestTool(registerTool, 'prepare_teach_interest')).toBeDefined());
    expect(latestTool(registerTool, 'send_teach_interest')).toBeUndefined();

    const prepare = latestTool(registerTool, 'prepare_teach_interest') as RegisteredTool;
    const invalid = await callTool(prepare, { name: '' });
    expect(invalid).toMatchObject({ status: 'invalid', error: expect.any(String) });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(latestTool(registerTool, 'send_teach_interest')).toBeUndefined();
  });
});
