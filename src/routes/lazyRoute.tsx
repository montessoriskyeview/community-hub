import React from 'react';

export interface IRouteComponent {
  (): JSX.Element;
  /** Webpack chunk that holds this page. The pre-renderer links its CSS and JS. */
  chunkName: string;
  /** Load the page's code ahead of rendering it. */
  preload: () => Promise<void>;
}

/**
 * A code-split page that can also render synchronously once it is loaded.
 *
 * React.lazy always suspends on its first render, even when the chunk is
 * already in memory. That is a problem on both sides of pre-rendering:
 * renderToString would emit the spinner, and hydration would leave the page
 * inert until the chunk arrived. Calling `preload` first avoids both.
 */
export const lazyRoute = (
  chunkName: string,
  load: () => Promise<React.ComponentType>
): IRouteComponent => {
  let loaded: React.ComponentType | null = null;

  const request = async () => {
    const component = await load();
    loaded = component;
    return { default: component };
  };

  const LazyPage = React.lazy(request);

  const Route = () => {
    // Chosen once per mount, so a chunk that finishes loading later does not
    // swap the component type and remount the page.
    const [Page] = React.useState<React.ComponentType>(() => loaded ?? LazyPage);
    return <Page />;
  };

  return Object.assign(Route, {
    chunkName,
    preload: async () => {
      if (!loaded) {
        await request();
      }
    },
  });
};
