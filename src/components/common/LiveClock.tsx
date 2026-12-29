import { useEffect, useState } from 'react';
import { formatClock, formatDate, formatDateTime } from '../../utils/format';
import { cn } from '../../utils/cn';

interface LiveClockProps {
  now?: Date;
  className?: string;
  /** 分两行展示（顶栏用）：日期小字在上、带秒时间在下；默认单行「YYYY-MM-DD HH:mm:ss」。 */
  stacked?: boolean;
}

export function LiveClock({ now: suppliedNow, className, stacked = false }: LiveClockProps) {
  const [now, setNow] = useState(() => suppliedNow ?? new Date());
  useEffect(() => {
    if (suppliedNow) {
      setNow(suppliedNow);
      return;
    }
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [suppliedNow]);
  return (
    <time
      className={cn(
        'live-clock whitespace-nowrap text-[16px] text-text-muted',
        stacked && 'flex flex-col items-end leading-none',
        className,
      )}
      dateTime={now.toISOString()}
      aria-label="当前时间"
    >
      {stacked ? (
        <>
          <span className="live-clock__date">{formatDate(now)}</span>
          <span className="live-clock__time">{formatClock(now)}</span>
        </>
      ) : (
        formatDateTime(now, { seconds: true })
      )}
    </time>
  );
}
