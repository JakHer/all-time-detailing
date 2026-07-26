import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          const has = (value: string) => id.indexOf(value) !== -1;

          if (!has('node_modules')) {
            return;
          }

          if (
            has('/react/') ||
            has('/react-dom/') ||
            has('/react-router-dom/')
          ) {
            return 'react';
          }

          if (has('/@tanstack/react-query/')) {
            return 'query';
          }

          if (
            has('/react-hook-form/') ||
            has('/@hookform/resolvers/') ||
            has('/zod/')
          ) {
            return 'forms';
          }

          if (
            has('/@radix-ui/react-dialog/') ||
            has('/react-aria-components/') ||
            has('/react-loading-skeleton/') ||
            has('/sonner/')
          ) {
            return 'ui';
          }

          if (has('/lucide-react/')) {
            return 'icons';
          }

          return 'vendor';
        },
      },
    },
  },
});
