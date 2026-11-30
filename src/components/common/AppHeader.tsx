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
        'app-header min-h-[68px] border-b border-border bg-surface px-6 py-[14px]',
        'max-lg:min-h-[60px] max-lg:px-4 max-lg:py-3',
        'max-md:flex-wrap max-md:items-start',
      )}
      actions={<AppHeaderTools />}
    />
  );
}
