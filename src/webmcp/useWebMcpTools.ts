import { useEffect, useRef } from 'react';
import { WebMcpTool, modelContext, registerWebMcpTools } from './modelContext';

/**
 * Register tools for the current page and drop them when the set of names
 * changes or the component unmounts. `execute` always calls the latest handler.
 */
export const useWebMcpTools = (tools: readonly WebMcpTool[]): void => {
  const toolsRef = useRef(tools);
  toolsRef.current = tools;
  const signature = tools.map(tool => tool.name).join('\n');

  useEffect(() => {
    if (!modelContext()) {
      return;
    }
    const controller = new AbortController();
    const snapshot = toolsRef.current.map(tool => ({
      name: tool.name,
      description: tool.description,
      inputSchema: tool.inputSchema,
      outputSchema: tool.outputSchema,
      annotations: tool.annotations,
      execute: (
        input: Record<string, unknown>,
        options: WebMCP.ToolExecuteCallbackOptions
      ) => {
        const current = toolsRef.current.find(item => item.name === tool.name);
        if (!current) {
          return { error: 'This tool is no longer on this page.' };
        }
        return current.execute(input, options);
      },
    }));
    void registerWebMcpTools(snapshot, controller.signal);
    return () => controller.abort();
  }, [signature]);
};
