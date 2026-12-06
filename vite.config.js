import { defineConfig }           from 'vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel                      from '@rolldown/plugin-babel';
import path                       from 'path';

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
  ],

  server: {
    host: true,
    allowedHosts: true,
  },

  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
});
