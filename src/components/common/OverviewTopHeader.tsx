import { NavLink } from 'react-router-dom';
import { navigationEntries } from '../../config/navigation';
import { cn } from '../../utils/cn';
import { AppHeaderTools } from './AppHeaderTools';

export function OverviewTopHeader() {
  return (
    <header
      className={cn(
        'overview-top-header relative z-30 grid min-h-[70px] items-center gap-[22px] border-b border-border bg-surface px-6',
        'grid-cols-[auto_minmax(560px,1fr)_auto]',
        'max-[1500px]:grid-cols-[auto_minmax(500px,1fr)_auto] max-[1500px]:gap-[14px] max-[1500px]:px-[18px]',
        'max-[1199px]:grid-cols-[auto_minmax(0,1fr)] max-[1199px]:flex max-[1199px]:flex-wrap max-[1199px]:gap-x-3 max-[1199px]:pt-2',
        'max-md:px-3 max-md:pt-2',
      )}
    >
      <NavLink
        className="overview-top-header__brand flex items-center gap-2.5 whitespace-nowrap text-inherit no-underline max-[1199px]:order-1"
        to="/overview"
        aria-label="绿电芯枢首页"
      >
        <span className="grid size-[34px] place-items-center rounded-[9px] bg-primary-strong font-bold text-white">
          能
        </span>
        <strong className="text-[18px] max-md:text-[16px]">绿电芯枢</strong>
      </NavLink>
      <nav
        aria-label="总览主导航"
        className={cn(
          'overview-top-header__navigation flex items-stretch',
          'max-[1500px]:gap-[5px] max-[1199px]:order-3 max-[1199px]:w-full max-[1199px]:min-h-[42px] max-[1199px]:min-w-0 max-[1199px]:justify-start max-[1199px]:overflow-x-auto',
        )}
      >
        {navigationEntries.map(({ to, overviewLabel, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'overview-top-header__link relative inline-flex items-center gap-[5px] px-1 text-[13px] font-[550] whitespace-nowrap no-underline',
                'after:absolute after:inset-x-1 after:bottom-0 after:h-0.5 after:bg-transparent',
                isActive ? 'is-active text-primary after:bg-primary' : 'text-text-secondary hover:text-primary',
              )
            }
          >
            <Icon size={16} aria-hidden="true" className="max-[1500px]:hidden" />
            <span>{overviewLabel}</span>
          </NavLink>
        ))}
      </nav>
      <div className="max-[1199px]:order-2 max-[1199px]:ml-auto">
        <AppHeaderTools compact />
      </div>
    </header>
  );
}
