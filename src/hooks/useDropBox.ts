import { useScreenBox } from '@/hooks/useScreenBox';

/** How far outside its edge a drop still counts, for small fingers. */
const SLACK = 12;

/** A button on screen that dragged things can be let go on: give it `ref` and `onLayout`, then ask `hit`. */
export function useDropBox() {
  const { ref, box, measure } = useScreenBox();
  const hit = (pageX: number, pageY: number): boolean => {
    const b = box.current;
    return b.w > 0 && pageX >= b.x - SLACK && pageX <= b.x + b.w + SLACK && pageY >= b.y - SLACK && pageY <= b.y + b.h + SLACK;
  };
  return { ref, onLayout: measure, hit };
}
