import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import dns from 'dns';
import path from 'path';
import { fileURLToPath } from 'url';

dns.setDefaultResultOrder('verbatim');

export default defineConfig(({ mode }) => {
  const isDevBuild = mode === 'development';
  return {
    plugins: [
      vue({
        template: {
          compilerOptions: {
            isCustomElement: (tag) => tag === 'lottie-player',
          },
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(path.dirname(fileURLToPath(import.meta.url)), './src'),
      },
      extensions: ['.js', '.json', '.vue', '.ts'],
    },
    build: {
      sourcemap: isDevBuild ? true : 'hidden',
      outDir: 'dist',
      assetsDir: 'assets',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/vue-i18n') || id.includes('node_modules/vue-router')) {
              return 'vue-vendor';
            }
            if (id.includes('node_modules/vue/')) {
              return 'vue-vendor';
            }
            if (id.includes('node_modules/element-plus')) {
              return 'element-plus';
            }
            if (id.includes('node_modules/echarts') || id.includes('node_modules/vue-echarts')) {
              return 'echarts';
            }
            return undefined;
          },
        },
      },
    },
    optimizeDeps: {
      exclude: ['fsevents'],
    },
    server: {
      port: 8080,
    },
    preview: {
      port: 8080,
    },
    esbuild: {
      keepNames: true,
    },
    test: {
      globals: true,
      isolate: true,
      environment: 'jsdom',
      setupFiles: ['./vitest.setup.ts'],
      reporters: ['default'],
      coverage: {
        provider: 'v8',
        reporter: ['text', 'lcov'],
        include: ['src/lib/**/*.ts', 'src/libs/utils/**/*.ts', 'src/modules/ui/**/*.{ts,vue}'],
        exclude: ['**/__tests__/**', '**/*.spec.ts', 'src/modules/ui/icons/Icon*.vue'],
      },
    },
  };
});
