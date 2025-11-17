import type { Plugin } from 'vite';

export const pluginExposeRenderer = (name: string): Plugin => {
  return {
    name: `@electron-forge/plugin-vite:expose-renderer:${name}`,
    configureServer(server) {
      const proc = process as any;
      proc.viteDevServers ??= {};
      // Expose server for preload scripts hot reload.
      proc.viteDevServers[name] = server;
    },
  };
};
