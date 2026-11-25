import { useEffect, useState } from "react";

interface LiveClockProps {
  now?: Date;
}

const formatClock = (date: Date): string => {
  const pad = (value: number): string => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};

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
    <time
      className="live-clock"
      dateTime={now.toISOString()}
      aria-label="当前时间"
    >
      {formatClock(now)}
    </time>
  );
}
