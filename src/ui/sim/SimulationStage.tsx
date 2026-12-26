import { useLayoutEffect, useState, useSyncExternalStore, type Ref } from 'react';
import type { PhysicsQuestion } from '@/content/schema';
import { explanations, type Diagram, type Item } from '@/render/diagram';
import { useI18n } from '../i18n/useI18n';

interface Props {
  canvasRef: Ref<HTMLCanvasElement>;
  label: string;
  question: PhysicsQuestion;
  diagram: Diagram;
  redraw: () => void;
}

export function SimulationStage({ canvasRef, label, question, diagram, redraw }: Props) {
  const { locale } = useI18n();
  const he = locale === 'he';
  const items = useSyncExternalStore(diagram.subscribe, diagram.snapshot);
  const [selection, select] = useState<Item | null>(null);
  const [help, setHelp] = useState(false);
  const current = items.find((t) => t.key === selection);
  const active = current?.key ?? null;
  useLayoutEffect(() => {
    diagram.highlight(active);
    redraw();
  }, [diagram, redraw, active]);
  const o = question.visualOverlays;
  const title = he ? 'איך לקרוא את התרשים' : 'How to read the diagram';
  const explain = (key: Item) => explanations[key][he ? 1 : 0];
  return (
    <div
      data-testid="sim-stage"
      className="relative shrink-0 border-b border-slate-800 bg-stage"
      dir="ltr"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setHelp(false);
          select(null);
        }
      }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="block h-[clamp(224px,42dvh,660px)] w-full touch-manipulation select-none"
        onClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          setHelp(false);
          select(diagram.pick(e.clientX - box.left, e.clientY - box.top));
        }}
      />
      <div className="flex items-center border-t border-slate-700 bg-slate-900">
        <div className="flex min-w-0 flex-1 overflow-x-auto">
          {items.length === 0 && (
            <span className="text-xs">
              {o.showVelocityVector && '→ velocity '}
              {o.showAccelerationVector && '→ acceleration'}
            </span>
          )}
          {items.map(({ key, color }) => (
            <button
              key={key}
              className="min-h-11 min-w-11 grow whitespace-nowrap rounded-lg px-1 text-xs font-bold aria-pressed:bg-slate-700 aria-pressed:underline"
              style={{ color: key === 'object' ? '#e2e8f0' : color }}
              aria-pressed={key === active}
              onClick={() => {
                setHelp(false);
                select(key === active ? null : key);
              }}
            >
              {items.length > 3 ? '' : key === 'object' ? '● ' : key === 'graph' ? '↗ ' : '→ '}
              {key}
            </button>
          ))}
        </div>
        <button
          aria-label={title}
          aria-expanded={help}
          aria-controls="diagram-help"
          onClick={() => {
            setHelp(!help);
            select(null);
          }}
          className="size-11 shrink-0 text-lg font-bold text-sky-300"
        >
          <span className="inline-block size-7 rounded-full border border-sky-700">?</span>
        </button>
      </div>
      <div dir={he ? 'rtl' : 'ltr'} aria-live="polite" className="bg-slate-800 text-sm">
        {current && (
          <div className="flex items-center gap-2 ps-3">
            <p className="flex-1 py-1">{explain(current.key)}</p>
            <button
              className="size-11"
              aria-label={he ? 'סגירה' : 'Close'}
              onClick={() => select(null)}
            >
              ×
            </button>
          </div>
        )}
      </div>
      <section
        id="diagram-help"
        dir={he ? 'rtl' : 'ltr'}
        hidden={!help}
        className="absolute inset-x-0 top-0 bottom-[45px] z-10 overflow-y-auto bg-slate-900 px-4 pb-3 text-sm"
      >
        <div className="sticky top-0 flex items-center justify-between bg-slate-900">
          <h2 className="font-bold">{title}</h2>
          <button
            className="size-11"
            aria-label={he ? 'סגירה' : 'Close'}
            onClick={() => setHelp(false)}
          >
            ×
          </button>
        </div>
        <div className="mx-auto max-w-xl space-y-2">
          <p className="text-slate-300">
            {he
              ? 'לחצו על פריט בתרשים או במקרא כדי להדגיש אותו. לחיצה חוזרת באזור חפיפה עוברת בין הפריטים.'
              : 'Tap the diagram or legend to highlight an item. Tap again where items overlap to cycle through them.'}
          </p>
          {items.map(({ key, color }) => (
            <p key={key}>
              <bdi className="font-bold" style={{ color }}>
                {key}
              </bdi>{' '}
              {explain(key)}
            </p>
          ))}
          {o.showStrobeDots && (
            <p>
              {he
                ? 'הנקודות לאורך המסלול מסמנות מיקומים במרווחי זמן שווים.'
                : 'Dots along the path mark positions at equal time intervals.'}
            </p>
          )}
          {o.showGhostComparison && (
            <p>
              {he
                ? 'הגוף הבהיר מציג תנועה להשוואה בתנאים אחרים.'
                : 'The faded object shows a comparison run under different conditions.'}
            </p>
          )}
          <p>
            {he
              ? 'קווי עזר מקווקווים מחברים חצים שהוזזו כדי למנוע חפיפה. טבעת קטנה מסמנת חץ קצר מאוד או אפסי.'
              : 'Dashed guides link offset arrows to their endpoints. A small ring marks a very short or zero vector.'}
          </p>
          <p>
            {he
              ? 'כיוון x החיובי ימינה וכיוון y החיובי למעלה.'
              : 'Positive x points right and positive y points up.'}
          </p>
        </div>
      </section>
    </div>
  );
}
