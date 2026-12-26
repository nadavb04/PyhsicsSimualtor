import { useLayoutEffect, useState, useMemo } from 'react';
import { changeInVelocity as question } from '@/content/topics/vectors/q05-change-in-velocity';
import type { Params } from '@/engine/types';
import { ParamSlider } from '../controls/ParamSlider';
import { PlaybackControls } from '../controls/PlaybackControls';
import { useSimulation } from '../sim/useSimulation';
import { useI18n } from '../i18n/useI18n';
import { createDiagram, colors, keys, type Key } from './velocityDiagram';

const examples = [
  {
    name: { en: 'Speed up', he: 'האצה' },
    params: { scene: 5, beforeSpeed: 20, beforeAngle: 0, afterSpeed: 40, afterAngle: 0 },
  },
  {
    name: { en: 'Turn 90°', he: 'פנייה של 90°' },
    params: { scene: 5, beforeSpeed: 30, beforeAngle: 0, afterSpeed: 30, afterAngle: 90 },
  },
  {
    name: { en: 'Reverse', he: 'היפוך כיוון' },
    params: { scene: 5, beforeSpeed: 30, beforeAngle: 0, afterSpeed: 30, afterAngle: 180 },
  },
];
const descriptions = {
  Before: {
    en: 'The blue arrow shows the car’s starting speed and direction.',
    he: 'החץ הכחול מציג את גודל המהירות ואת כיוון התנועה של המכונית בתחילת הניסוי.',
  },
  After: {
    en: 'The orange arrow shows the new velocity. A longer arrow means a higher speed.',
    he: 'החץ הכתום מציג את המהירות החדשה. ככל שהחץ ארוך יותר, המהירות גדולה יותר.',
  },
  Change: {
    en: 'The purple arrow (Δv) points from the tip of Before to the tip of After when both start together. A ring marks zero change.',
    he: 'החץ הסגול (Δv) מציג את השינוי במהירות. כששני החצים מתחילים באותה נקודה, הוא מצביע מקצה החץ הכחול לקצה החץ הכתום. טבעת מסמנת שינוי אפסי.',
  },
};
const tab =
  'min-h-11 flex-1 rounded-xl px-1 text-sm font-semibold text-slate-300 aria-pressed:bg-sky-300 aria-pressed:text-slate-950 hover:bg-slate-700';

export function Component() {
  const { locale, tr, t } = useI18n();
  const he = locale === 'he';
  const [diagram] = useState(createDiagram);
  const [params, setParams] = useState<Params>(examples[0]!.params);
  const [improved, setImproved] = useState(true);
  const [help, setHelp] = useState(false);
  const [selected, select] = useState<Key | null>(null);
  // Take the shorter turn, including across the 0°/360° boundary.
  const playbackParams = useMemo(() => {
    const turn = params.afterAngle! - params.beforeAngle!;
    return {
      ...params,
      afterAngle: params.afterAngle! + (turn > 180 ? -360 : turn < -180 ? 360 : 0),
    };
  }, [params]);
  const { controls, canvasRef, status } = useSimulation({
    template: diagram.template,
    params: playbackParams,
    overlays: question.visualOverlays,
    previewResult: true,
    focusCue: 'preview_turn',
  });
  useLayoutEffect(() => {
    diagram.configure(improved, selected);
    controls.redraw();
  }, [diagram, controls, improved, selected]);
  const helpTitle = he ? 'איך לקרוא את התרשים' : 'How to read the diagram';
  return (
    <section className="mx-auto max-w-2xl space-y-3 px-3 pt-3 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-sky-300">
            {he ? 'תצוגה מקדימה' : 'Visualization preview'}
          </p>
          <h1 className="text-xl font-bold">{tr(question.title)}</h1>
        </div>
        {improved && (
          <button
            className="size-11 rounded-full border border-slate-600 text-xl font-semibold text-sky-200"
            aria-label={helpTitle}
            aria-expanded={help}
            aria-controls="diagram-help"
            onClick={() => setHelp(!help)}
          >
            ?
          </button>
        )}
      </div>
      <div className="flex rounded-2xl bg-slate-800 p-1">
        {[false, true].map((active) => (
          <button
            key={String(active)}
            className={tab}
            aria-pressed={active === improved}
            onClick={() => setImproved(active)}
          >
            {active ? (he ? 'משופר' : 'Improved') : he ? 'קיים' : 'Current'}
          </button>
        ))}
      </div>
      <div className="flex gap-1">
        {examples.map(({ name, params: p }) => (
          <button
            key={name.en}
            className={tab + ' bg-slate-900'}
            aria-pressed={Object.entries(p).every(([k, v]) => params[k] === v)}
            onClick={() => {
              controls.reset();
              setParams(p);
              select(null);
            }}
          >
            {tr(name)}
          </button>
        ))}
      </div>
      <div dir="ltr" className="overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={t.simulationAria(tr(question.title))}
          className="block h-[clamp(264px,39dvh,400px)] w-full touch-manipulation select-none"
          onClick={(e) => {
            if (!improved) return;
            const rect = e.currentTarget.getBoundingClientRect();
            select(diagram.pick(e.clientX - rect.left, e.clientY - rect.top));
          }}
        />
        {improved && (
          <div className="flex border-t border-slate-700">
            {keys.map((k) => (
              <button
                key={k}
                aria-pressed={selected === k}
                className="min-h-11 flex-1 text-sm font-bold aria-pressed:bg-slate-700 aria-pressed:underline"
                style={{ color: colors[k] }}
                onClick={() => select(selected === k ? null : k)}
              >
                → {k}
              </button>
            ))}
          </div>
        )}
      </div>
      {improved && (
        <>
          <p aria-live="polite" className="text-sm text-slate-300">
            {selected
              ? tr(descriptions[selected])
              : he
                ? 'לחצו על חץ או על שמו לקבלת הסבר.'
                : 'Tap an arrow or its name to learn what it means.'}
          </p>
          <div
            id="diagram-help"
            hidden={!help}
            className="space-y-2 rounded-2xl border border-slate-700 bg-slate-900 p-4 text-sm"
          >
            <h2 className="font-bold">{helpTitle}</h2>
            {keys.map((k) => (
              <p key={k}>
                <bdi style={{ color: colors[k] }} className="font-bold">
                  {k}
                </bdi>{' '}
                {tr(descriptions[k])}
              </p>
            ))}
            <p>
              {he
                ? 'קווים מקווקווים מחברים נקודות תואמות כשהחצים מופרדים כדי למנוע חפיפה. ציר x פונה ימינה וציר y פונה למעלה.'
                : 'Dashed guides connect matching points when arrows are moved apart for clarity. The x-axis points right and the y-axis points up.'}
            </p>
          </div>
        </>
      )}
      <PlaybackControls
        status={status}
        disabled={false}
        onPlay={controls.play}
        onPause={controls.pause}
        onStep={controls.step}
        onReset={controls.reset}
      />
      <section className="space-y-3 rounded-2xl bg-slate-900 p-4">
        <h2 className="text-sm font-bold text-slate-300">{t.experimentSettings}</h2>
        {question.parameters.map((p) => (
          <ParamSlider
            key={p.id}
            param={p}
            value={params[p.id]!}
            disabled={false}
            onChange={(value) => setParams({ ...params, [p.id]: value })}
          />
        ))}
      </section>
    </section>
  );
}
