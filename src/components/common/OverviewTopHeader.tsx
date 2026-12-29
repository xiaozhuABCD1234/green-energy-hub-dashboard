import { NavLink } from 'react-router-dom';
import { navigationEntries } from '../../config/navigation';
import { cn } from '../../utils/cn';
import { AppHeaderTools } from './AppHeaderTools';
import { BrandLogo } from './BrandLogo';

/**
 * 总览顶栏：品牌 | 主导航 | 工具。≥1366px 单行；更窄时品牌与工具同占一行，导航独占下一行横向滚动。
 * 17px 导航字的实测容量：文字版导航约 660px、带图标约 830px，工具区约 340px——
 * 因此图标 ≥1440px、品牌副标题 ≥1728px、时钟与版本徽标 ≥1920px 才出现，其余宽度一律收起。
 */
export function OverviewTopHeader() {
  return (
    <header
      className={cn(
        // 毛玻璃吸顶底与底缘发丝线见 index.css 的 .app-bar / .overview-top-header 规则。
        'overview-top-header app-bar z-30 grid min-h-[var(--app-bar-h)] items-center gap-5 border-b border-border px-6',
        'grid-cols-[auto_minmax(0,1fr)_auto]',
        'max-[1500px]:gap-3 max-[1500px]:px-[18px]',
        'max-[1365px]:flex max-[1365px]:flex-wrap max-[1365px]:gap-x-3 max-[1365px]:pt-2',
        'max-md:px-3',
      )}
    >
      <NavLink className="app-brand max-[1365px]:order-1" to="/overview" aria-label="绿电芯枢首页">
        <BrandLogo />
        <span className="app-brand__copy">
          <strong className="app-brand__name">绿电芯枢</strong>
          {/* 副标题只在放得下的宽度出现，避免挤占导航 */}
          <small className="app-brand__tagline hidden min-[1728px]:block">多智能体光储协同调控平台</small>
        </span>
      </NavLink>
      <nav
        aria-label="总览主导航"
        className={cn(
          // 单行布局下不裁切，页签底部的光晕才能溢出到发丝线上；多行布局下横向滚动。
          'app-nav overflow-x-auto min-[1366px]:overflow-visible',
          'max-[1365px]:order-3 max-[1365px]:w-full max-[1365px]:min-h-[42px] max-[1365px]:justify-start',
        )}
      >
        {navigationEntries.map(({ to, overviewLabel, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => cn('app-nav__link', isActive && 'is-active')}>
            {/* 图标只在导航列放得下时出现（1536px 起），更窄时仅留文字给工具区让位 */}
            <Icon size={17} aria-hidden="true" className="app-nav__icon hidden min-[1536px]:block" />
            <span>{overviewLabel}</span>
          </NavLink>
        ))}
      </nav>
      <div className="app-bar__tools max-[1365px]:order-2 max-[1365px]:ml-auto">
        <AppHeaderTools compact />
      </div>
    </header>
  );
}
