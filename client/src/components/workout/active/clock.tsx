import { useEffect, useState } from 'react';

import { formatClock } from '@/lib/format';

export function ElapsedTime({ startedAt }: { startedAt: number }) {
  const now = useTick(startedAt);
  return formatClock(Math.max(0, Math.floor((now - startedAt) / 1000)));
}

export function Countdown({ endsAt }: { endsAt: number }) {
  const now = useTick(endsAt);
  return formatClock(Math.max(0, Math.ceil((endsAt - now) / 1000)));
}

function useTick(anchor: number) {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    const tick = () => {
      const t = Date.now();
      setNow(t);
      const msIntoSecond = (((t - anchor) % 1000) + 1000) % 1000;
      timeout = setTimeout(tick, 1000 - msIntoSecond);
    };

    tick();
    return () => clearTimeout(timeout);
  }, [anchor]);

  return now;
}
