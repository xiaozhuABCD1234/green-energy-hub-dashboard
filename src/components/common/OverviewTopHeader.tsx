import { NavLink } from 'react-router-dom';
import { navigationEntries } from '../../config/navigation';
import { AppHeaderTools } from './AppHeaderTools';

export function OverviewTopHeader() {
  return (
    <header className="overview-top-header">
      <NavLink className="overview-top-header__brand" to="/overview" aria-label="绿电芯枢首页">
        <span className="overview-top-header__brand-mark">能</span>
        <strong>绿电芯枢</strong>
      </NavLink>
      <nav className="overview-top-header__navigation" aria-label="总览主导航">
        {navigationEntries.map(({ to, overviewLabel, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'is-active' : undefined)}>
            <Icon size={16} aria-hidden="true" />
            <span>{overviewLabel}</span>
          </NavLink>
        ))}
      </nav>
      <AppHeaderTools compact />
    </header>
  );
}
