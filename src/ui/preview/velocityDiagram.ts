import { renderVelocity, type Key } from '@/templates/vector-arrows/velocity';
export { colors, keys, type Key } from '@/templates/vector-arrows/velocity';
import type { AnySimTemplate } from '@/templates/types';
import { vectorArrows } from '@/templates/vector-arrows';
import { hitTest } from '@/templates/vector-arrows/velocity';
export function createDiagram() {
  let lines: ReturnType<typeof renderVelocity> = [];
  let selected: Key | null = null;
  let improved = true;
  const template: AnySimTemplate = {
    ...vectorArrows,
    render(rc, frame) {
      if (!improved) return vectorArrows.render({ ...rc, diagram: undefined }, frame);
      lines = renderVelocity(rc, frame, selected);
    },
  };
  return {
    template,
    configure(active: boolean, key: Key | null) {
      improved = active;
      selected = key;
    },
    pick(x: number, y: number) {
      return hitTest(lines, x, y, selected);
    },
  };
}
