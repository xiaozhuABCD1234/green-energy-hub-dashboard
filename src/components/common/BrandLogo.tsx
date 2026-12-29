import type { CSSProperties } from 'react';
import logoUrl from '../../assets/logo.png';
import { cn } from '../../utils/cn';

interface BrandLogoProps {
  /** 图标边长（px）。 */
  size?: number;
  className?: string;
}

/**
 * 品牌 Logo（光伏 + 上行箭头 + 芯片的圆角图标，四角透明、自带浅色方框）。图标原样呈现、不随皮肤换色，
 * 顶栏上只补一层冷色投影，样式见 .app-logo。
 * 边长经 --app-logo-size 交给样式表，窄屏媒体查询才能再收紧。
 */
export function BrandLogo({ size = 44, className }: BrandLogoProps) {
  return (
    <span className={cn('app-logo', className)} style={{ '--app-logo-size': `${size}px` } as CSSProperties}>
      <img src={logoUrl} alt="" width={size} height={size} draggable={false} />
    </span>
  );
}
