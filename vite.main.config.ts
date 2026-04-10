import { builtinModules } from 'node:module';
import { defineConfig } from 'vite';

const external = builtinModules.flatMap((moduleName) => [moduleName, `node:${moduleName}`]);

export default defineConfig({
  build: {
    rollupOptions: {
      external: ['electron', ...external],
    },
  },
});