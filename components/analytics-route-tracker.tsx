'use client';

import {usePathname} from 'next/navigation';
import {useEffect, useRef} from 'react';

declare global {
  interface Window {
    va?: (event: 'pageview', data: {path: string; route: string}) => void;
  }
}

export function AnalyticsRouteTracker() {
  const pathname = usePathname();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    if (previousPath.current && previousPath.current !== pathname) {
      window.va?.('pageview', {path: pathname, route: pathname});
    }
    previousPath.current = pathname;
  }, [pathname]);

  return null;
}
