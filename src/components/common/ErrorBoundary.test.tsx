import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function Bomb({ trigger }: { trigger: boolean }): never {
  if (trigger) throw new Error('演示渲染错误');
  return null as never;
}

describe('ErrorBoundary', () => {
  it('renders children when nothing throws', () => {
    render(
      <ErrorBoundary>
        <p data-testid="content">正常内容</p>
      </ErrorBoundary>,
    );
    expect(screen.getByTestId('content')).toBeVisible();
  });

  it('shows a recoverable error card instead of a blank page and can reset', async () => {
    const user = userEvent.setup();
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    let shouldThrow = true;
    const { rerender } = render(
      <ErrorBoundary>
        <Bomb trigger={shouldThrow} />
      </ErrorBoundary>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('界面渲染出现异常');
    expect(alert).toHaveTextContent('演示渲染错误');

    // 先换成不会抛错的子内容，再点击重置，模拟「问题已修复后恢复」。
    shouldThrow = false;
    rerender(
      <ErrorBoundary>
        <Bomb trigger={shouldThrow} />
        <p data-testid="content">恢复后的内容</p>
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toBeVisible();
    await user.click(screen.getByRole('button', { name: '重置界面' }));
    expect(screen.getByTestId('content')).toBeVisible();
    expect(spy).toHaveBeenCalled();
  });
});
