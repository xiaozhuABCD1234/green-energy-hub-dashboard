import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // ECharts 是唯一超过默认阈值的重依赖，单独成 chunk 供图表路由共享懒加载。
        manualChunks: { echarts: ['echarts'] },
      },
    },
    // echarts 按需 chunk 约 600kB，属预期值。
    chunkSizeWarningLimit: 650,
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
    css: true,
  },
});
