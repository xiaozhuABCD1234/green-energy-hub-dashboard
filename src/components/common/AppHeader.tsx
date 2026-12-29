import { useLocation } from 'react-router-dom';
import { pageTitleByPath } from '../../config/navigation';
import { cn } from '../../utils/cn';
import { AppHeaderTools } from './AppHeaderTools';
import { PageHeader } from './PageHeader';

export function AppHeader() {
  const { pathname } = useLocation();
  const title =
    (pathname.startsWith('/analytics/') ? pageTitleByPath['/analytics'] : pageTitleByPath[pathname]) ?? '页面未找到';

  return (
    <PageHeader
      title={title}
      className={cn(
        // 顶栏样式（毛玻璃吸顶底、标题栏目牌、底缘发丝线）见 index.css 的 .app-header 规则。
        'app-header app-bar z-30 min-h-[var(--app-bar-h)] border-b border-border px-6 py-[14px]',
        'max-lg:min-h-[60px] max-lg:px-4 max-lg:py-3',
      )}
      actions={<AppHeaderTools />}
    />
  );
}
