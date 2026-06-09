import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, 'src/index.ts'),
        'controllers/index': resolve(__dirname, 'src/controllers/index.ts'),
        'animation/index': resolve(__dirname, 'src/animation/index.ts'),
        'data/index': resolve(__dirname, 'src/data/index.ts'),
        'ui/index': resolve(__dirname, 'src/ui/index.ts'),
        'types/index': resolve(__dirname, 'src/types/index.ts'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: ['three', 'react', 'react/jsx-runtime', 'react-dom', /^three\//],
    },
    outDir: 'dist',
    sourcemap: true,
    minify: false,
  },
});
