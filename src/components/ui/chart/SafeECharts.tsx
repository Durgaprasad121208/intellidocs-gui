'use client';

import React, { useEffect, useRef, useState } from 'react';
import ReactECharts, { type EChartsReactProps } from 'echarts-for-react';

export interface SafeEChartsProps extends Omit<EChartsReactProps, 'style'> {
  height: number | string;
  width?: number | string;
  style?: React.CSSProperties;
}

/**
 * Delays ECharts initialization until its container has non-zero DOM dimensions,
 * preventing "[ECharts] Can't get DOM width or height" warnings during SSR/hydration.
 */
export const SafeECharts: React.FC<SafeEChartsProps> = ({
  height,
  width = '100%',
  style,
  opts = { renderer: 'svg' },
  ...rest
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const checkSize = () => {
      if (el.clientWidth > 0 && el.clientHeight > 0) {
        setReady(true);
      }
    };

    const rafId = requestAnimationFrame(checkSize);
    const observer = new ResizeObserver(checkSize);
    observer.observe(el);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <div ref={containerRef} style={{ width, height, ...style }}>
      {ready ? (
        <ReactECharts
          {...rest}
          opts={opts}
          style={{ width: '100%', height: '100%' }}
        />
      ) : null}
    </div>
  );
};

export default SafeECharts;
