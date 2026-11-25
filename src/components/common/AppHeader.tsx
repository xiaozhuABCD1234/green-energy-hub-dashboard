import { useLocation } from 'react-router-dom';
import { pageTitleByPath } from '../../config/navigation';
import { AppHeaderTools } from './AppHeaderTools';
import { PageHeader } from './PageHeader';

export function AppHeader() {
  const { pathname } = useLocation();
  const title =
    (pathname.startsWith('/analytics/') ? pageTitleByPath['/analytics'] : pageTitleByPath[pathname]) ?? '页面未找到';

  return <PageHeader title={title} className="app-header" actions={<AppHeaderTools />} />;
}
