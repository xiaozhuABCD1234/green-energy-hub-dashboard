import { useEffect, useState } from 'react';
import { formatDateTime } from '../../utils/format';
import { cn } from '../../utils/cn';

interface LiveClockProps {
  now?: Date;
  className?: string;
}

export function LiveClock({ now: suppliedNow, className }: LiveClockProps) {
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
      className={cn('live-clock whitespace-nowrap text-[12px] text-text-muted', className)}
      dateTime={now.toISOString()}
      aria-label="当前时间"
    >
      {formatDateTime(now, { seconds: true })}
    </time>
  );
}
