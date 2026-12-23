import { useRef } from 'react';
import { Dimensions, type HostInstance, type LayoutChangeEvent } from 'react-native';

import { unzoom, type ScreenBox } from '@/utils/unzoom';

/**
 * Where a view is on the screen, to turn a finger's spot into a spot inside it. Give the view `ref`,
 * call `measure` from its onLayout, and again as a finger lands (Android answers right away).
 */
export function useScreenBox() {
  const ref = useRef<HostInstance>(null);
  const box = useRef<ScreenBox>({ x: 0, y: 0, w: 0, h: 0 });
  const width = useRef(0);
  const measure = (e?: LayoutChangeEvent) => {
    if (e) width.current = e.nativeEvent.layout.width;
    ref.current?.measure((_x, _y, w, h, pageX, pageY) => {
      box.current = unzoom({ x: pageX ?? 0, y: pageY ?? 0, w: w ?? 0, h: h ?? 0 }, width.current, Dimensions.get('window'));
    });
  };
  return { ref, box, measure };
}
