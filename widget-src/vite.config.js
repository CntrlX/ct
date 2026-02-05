import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { resolve } from 'path';

export default defineConfig({
    plugins: [preact()],
    build: {
        outDir: resolve(__dirname, '../extensions/countdown-widget/assets'),
        lib: {
            entry: resolve(__dirname, 'src/index.jsx'),
            name: 'CountdownWidget',
            fileName: 'widget',
            formats: ['iife'], // Compile to immediate invoked function execution for browser
        },
        rollupOptions: {
            output: {
                entryFileNames: 'widget.js',
                extend: true,
            },
            // Ensure we don't bundle react if we were using it, but we are using preact bundled in.
        },
        emptyOutDir: false, // Don't delete other assets
    },
});
