import swc from 'unplugin-swc';
import { defineConfig } from 'vitest/config';

// Vitest mặc định biên dịch TypeScript bằng esbuild, vốn không sinh decorator metadata
// mà Dependency Injection của NestJS cần. Plugin SWC đảm nhận việc biên dịch thay cho esbuild.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'test/**/*.test.ts'],
    fileParallelism: false,
  },
  plugins: [swc.vite({ module: { type: 'es6' } })],
});
