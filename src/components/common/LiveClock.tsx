import { useEffect, useState } from 'react';
import { formatDateTime } from '../../utils/format';

interface LiveClockProps {
  now?: Date;
}

export function LiveClock({ now: suppliedNow }: LiveClockProps) {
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
    <time className="live-clock" dateTime={now.toISOString()} aria-label="当前时间">
      {formatDateTime(now, { seconds: true })}
    </time>
  );
}
