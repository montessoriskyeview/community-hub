export interface WebMcpObjectSchema {
  type: 'object';
  properties: Record<string, object>;
  additionalProperties: false;
  required?: readonly string[];
}

export interface WebMcpTool {
  name: string;
  description: string;
  inputSchema: WebMcpObjectSchema;
  outputSchema: object;
  annotations?: WebMCP.ToolAnnotations;
  execute: (
    input: Record<string, unknown>,
    options: WebMCP.ToolExecuteCallbackOptions
  ) => WebMCP.MaybePromise<unknown>;
}

export const emptyInputSchema = {
  type: 'object',
  properties: {},
  additionalProperties: false,
} as const satisfies WebMcpObjectSchema;

/** ChatGPT's support check. Missing API means the page keeps its normal behavior. */
export const modelContext = (): WebMCP.ModelContext | null => {
  if (typeof document === 'undefined') {
    return null;
  }
  const context = document.modelContext;
  if (typeof context?.registerTool !== 'function') {
    return null;
  }
  return context;
};

/**
 * Register tools until `signal` aborts. Agents are asked to wait while a
 * lazy route is still registering. `exposedTo` stays unset.
 */
export const registerWebMcpTools = (
  tools: readonly WebMcpTool[],
  signal: AbortSignal
): Promise<void> => {
  const context = modelContext();
  if (!context || tools.length === 0) {
    return Promise.resolve();
  }

  const registered = Promise.allSettled(
    tools.map(tool => {
      const definition: WebMCP.ModelContextTool = {
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
        outputSchema: tool.outputSchema,
        annotations: tool.annotations,
        execute: (input, options) => tool.execute(input, options),
      };
      try {
        return context.registerTool(definition, { signal });
      } catch (error) {
        return Promise.reject(error);
      }
    })
  ).then(() => undefined);

  context.waitForToolsUntil?.(registered);
  return registered;
};
