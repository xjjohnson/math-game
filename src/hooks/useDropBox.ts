import { useRef } from 'react';
import type { HostInstance } from 'react-native';

/** How far outside its edge a drop still counts, for small fingers. */
const SLACK = 12;

/** A button on screen that dragged things can be let go on: give it `ref` and `onLayout`, then ask `hit`. */
export function useDropBox() {
  const ref = useRef<HostInstance>(null);
  const box = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const onLayout = () =>
    ref.current?.measureInWindow((x, y, w, h) => {
      box.current = { x, y, w, h };
    });
  const hit = (pageX: number, pageY: number): boolean => {
    const b = box.current;
    return !!b && pageX >= b.x - SLACK && pageX <= b.x + b.w + SLACK && pageY >= b.y - SLACK && pageY <= b.y + b.h + SLACK;
  };
  return { ref, onLayout, hit };
}
