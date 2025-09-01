'use client';
import { useState, useCallback } from 'react';

import { Orientation } from 'react-d3-tree';

interface Translate {
  x: number;
  y: number;
}

interface Dimensions {
  width: number;
  height: number;
}

export const useCenteredTree = (
  config?: { defaultTranslate?: Translate; orientation?: Orientation; nodeSize?: Translate }
  // eslint-disable-next-line
): [Dimensions | undefined, Translate, (element: HTMLDivElement | null) => void] => {
  const [translate, setTranslate] = useState<Translate>(config?.defaultTranslate || { x: 0, y: 0 });
  const [dimensions, setDimensions] = useState<Dimensions | undefined>();

  const containerRef = useCallback((containerElem: HTMLDivElement | null) => {
    if (containerElem !== null) {
      const { width, height } = containerElem.getBoundingClientRect();
      setDimensions({ width: width - (config?.nodeSize?.x || 0) / 2, height: height - (config?.nodeSize?.y || 0) / 2 });
      setTranslate({ x: config?.orientation === 'horizontal' ? 50 : width / 2.5, y: height / 2 });
    }

    // eslint-disable-next-line
  }, []);

  return [dimensions, translate, containerRef];
};
