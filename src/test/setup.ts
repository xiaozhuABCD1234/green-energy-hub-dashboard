import '@testing-library/jest-dom/vitest';
// 让单测环境与运行时一致地加载 Tailwind utilities（jsdom 计算样式断言依赖它）。
import '../styles/index.css';

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }),
});

class ResizeObserverStub implements ResizeObserver {
  disconnect(): void {}
  observe(): void {}
  unobserve(): void {}
}

window.ResizeObserver = ResizeObserverStub;
