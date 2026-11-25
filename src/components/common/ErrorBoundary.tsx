import { Component, type ErrorInfo, type PropsWithChildren } from 'react';

interface ErrorBoundaryState {
  error?: Error;
}

/**
 * 演示场景兜底：任一子树渲染抛错时展示可恢复的错误卡片，
 * 而不是整页白屏。「重置」通过更换 key 触发子树重建。
 */
export class ErrorBoundary extends Component<PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = {};

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // 演示工程没有上报通道；保留 console 以便本地排查。
    console.error('界面渲染异常', error, info.componentStack);
  }

  private reset = (): void => {
    this.setState({ error: undefined });
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <section className="state-notice state-notice--error" role="alert">
        <h3>界面渲染出现异常</h3>
        <p>{error.message}</p>
        <button type="button" onClick={this.reset}>
          重置界面
        </button>
      </section>
    );
  }
}
