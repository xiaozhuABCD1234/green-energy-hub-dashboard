import { cn } from '../../utils/cn';

interface StateNoticeProps {
  type: 'empty' | 'error';
  title?: string;
  description?: string;
  action?: () => void;
}

export function StateNotice({ type, title, description, action }: StateNoticeProps) {
  const fallbackTitle = type === 'empty' ? '暂无数据' : '数据加载失败';
  return (
    <section
      className={cn(
        'state-notice p-6 text-center',
        type === 'error' ? 'state-notice--error text-danger' : 'text-text-secondary',
      )}
      role={type === 'error' ? 'alert' : 'status'}
    >
      <h3 className="m-0 text-[16px] font-[650]">{title ?? fallbackTitle}</h3>
      {description && <p className="mt-2 text-[13px]">{description}</p>}
      {action && (
        <button
          type="button"
          className="mt-3 inline-flex min-h-[36px] items-center rounded-sm border border-border bg-surface px-3 text-[13px] text-text-secondary"
          onClick={action}
        >
          重试
        </button>
      )}
    </section>
  );
}
