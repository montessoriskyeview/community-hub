/**
 * Subset of the WebMCP imperative API this site uses.
 * `webmcp-types` is installed for the published definitions, and this file
 * stays because that package uses TypeScript syntax newer than this project.
 */
interface WebMcpToolAnnotations {
  readOnlyHint?: boolean;
  untrustedContentHint?: boolean;
  consequentialHint?: boolean;
  debugging?: boolean;
}

interface WebMcpExecuteOptions {
  signal: AbortSignal;
}

interface WebMcpModelContextTool {
  name: string;
  title?: string;
  description: string;
  inputSchema?: object;
  outputSchema?: object;
  execute: (
    input: Record<string, unknown>,
    options: WebMcpExecuteOptions
  ) => unknown;
  annotations?: WebMcpToolAnnotations;
}

interface WebMcpRegisterOptions {
  signal?: AbortSignal;
  exposedTo?: string[];
}

interface WebMcpModelContext {
  registerTool(
    tool: WebMcpModelContextTool,
    options?: WebMcpRegisterOptions
  ): Promise<void>;
  waitForToolsUntil?(promise: Promise<unknown>): void;
}

interface Document {
  readonly modelContext?: WebMcpModelContext;
}

declare namespace WebMCP {
  type MaybePromise<T> = T | Promise<T>;
  type ToolAnnotations = WebMcpToolAnnotations;
  type ToolExecuteCallbackOptions = WebMcpExecuteOptions;
  type ModelContextTool = WebMcpModelContextTool;
  type ModelContext = WebMcpModelContext;
}
