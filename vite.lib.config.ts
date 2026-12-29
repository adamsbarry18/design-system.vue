import { defineConfig, type PluginOption } from 'vite';
import vue from '@vitejs/plugin-vue';
import dts from 'vite-plugin-dts';
import { visualizer } from 'rollup-plugin-visualizer';
import path from 'path';
import { fileURLToPath } from 'url';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

const externalDeps = [
  'vue',
  'element-plus',
  'echarts',
  'vue-echarts',
  'vue-i18n',
  'vue-router',
  'dayjs',
  'sortablejs',
  'tinycolor2',
  '@codemirror/autocomplete',
  '@codemirror/commands',
  '@codemirror/lang-css',
  '@codemirror/lang-html',
  '@codemirror/lang-json',
  '@codemirror/language',
  '@codemirror/lint',
  '@codemirror/search',
  '@codemirror/state',
  '@codemirror/theme-one-dark',
  '@codemirror/view',
];

function isExternal(id: string): boolean {
  return externalDeps.some((dep) => id === dep || id.startsWith(`${dep}/`));
}

const shouldAnalyze = process.env.ANALYZE === 'true';

const plugins: PluginOption[] = [
  vue({
    template: {
      compilerOptions: {
        isCustomElement: (tag) => tag === 'lottie-player',
      },
    },
  }),
  dts({
    tsconfigPath: path.resolve(rootDir, 'tsconfig.lib.json'),
    entryRoot: 'src',
    outDir: 'dist',
    cleanVueFileName: false,
    exclude: ['**/__tests__/**', '**/*.spec.ts', '**/*.test.ts'],
  }),
];

if (shouldAnalyze) {
  plugins.push(
    visualizer({
      filename: path.resolve(rootDir, 'dist/bundle-report.html'),
      gzipSize: true,
      brotliSize: true,
      open: false,
    })
  );
}

export default defineConfig({
  plugins,
  resolve: {
    alias: {
      '@': path.resolve(rootDir, './src'),
    },
    extensions: ['.js', '.json', '.vue', '.ts'],
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    copyPublicDir: false,
    sourcemap: true,
    cssCodeSplit: true,
    lib: {
      entry: {
        'lib/index': path.resolve(rootDir, 'src/lib/index.ts'),
        'lib/editor': path.resolve(rootDir, 'src/lib/editor.ts'),
        'lib/utils': path.resolve(rootDir, 'src/lib/utils.ts'),
        'modules/ui/basic/index': path.resolve(rootDir, 'src/modules/ui/basic/index.ts'),
        'modules/ui/charts/index': path.resolve(rootDir, 'src/modules/ui/charts/index.ts'),
        'modules/ui/data/index': path.resolve(rootDir, 'src/modules/ui/data/index.ts'),
        'modules/ui/filter/index': path.resolve(rootDir, 'src/modules/ui/filter/index.ts'),
        'modules/ui/forms/index': path.resolve(rootDir, 'src/modules/ui/forms/index.ts'),
        'modules/ui/icons/index': path.resolve(rootDir, 'src/modules/ui/icons/index.ts'),
        'modules/ui/layout/index': path.resolve(rootDir, 'src/modules/ui/layout/index.ts'),
        'modules/ui/navigation/index': path.resolve(rootDir, 'src/modules/ui/navigation/index.ts'),
        'modules/ui/notice/index': path.resolve(rootDir, 'src/modules/ui/notice/index.ts'),
        'modules/ui/others/index': path.resolve(rootDir, 'src/modules/ui/others/index.ts'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: isExternal,
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
        exports: 'named',
      },
    },
  },
});
