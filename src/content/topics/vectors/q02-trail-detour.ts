import type { PhysicsQuestion } from '../../schema';

export const trailDetour: PhysicsQuestion = {
  id: 'trail-detour',
  title: { en: 'Park Trail Detour', he: 'סטיית שביל בפארק' },
  scenarioDescription: {
    en: 'Compare walking east then north with walking north then east.',
    he: 'השוו הליכה מזרחה ואז צפונה עם הליכה צפונה ואז מזרחה.',
  },
  simulationTemplate: 'vector-arrows',
  fixedParams: { scene: 2 },
  parameters: [
    {
      id: 'eastLength',
      label: { en: 'East path length', he: 'אורך הדרך מזרחה' },
      unit: 'blocks',
      min: 1,
      max: 10,
      step: 1,
      defaultValue: 6,
      lockedDuringPrediction: true,
    },
    {
      id: 'northLength',
      label: { en: 'North path length', he: 'אורך הדרך צפונה' },
      unit: 'blocks',
      min: 1,
      max: 10,
      step: 1,
      defaultValue: 4,
      lockedDuringPrediction: true,
    },
    {
      id: 'routeOrder',
      label: { en: 'North first', he: 'ראשית צפונה' },
      unit: '',
      kind: 'toggle',
      min: 0,
      max: 1,
      step: 1,
      defaultValue: 0,
      lockedDuringPrediction: true,
      valueLabels: [
        { en: 'East first', he: 'מזרח תחילה' },
        { en: 'North first', he: 'צפון תחילה' },
      ],
    },
  ],
  visualOverlays: {},
  subQuestions: [
    {
      id: 'route-order',
      prompt: {
        en: 'If you reverse the route order but keep both path lengths, what happens to the straight-line displacement?',
        he: 'אם הופכים את סדר הדרך אך משאירים את שני אורכי המסלול, מה קורה לתזוזה בקו ישר?',
      },
      visualFocusCue: 'route_displacement',
      presetOverrides: { eastLength: 6, northLength: 4, routeOrder: 1 },
      options: [
        {
          id: 'identical',
          text: { en: 'It stays identical', he: 'היא נשארת זהה' },
          isCorrect: true,
          feedback: {
            en: 'Displacement depends only on start and finish. Swapping vector order does not change the straight vector from bench to pavilion.',
            he: 'הזזת מקום תלויה רק בנקודת ההתחלה והסיום. החלפת סדר הוקטורים אינה משנה את הווקטור הישר מהספסל לגזיבו.',
          },
        },
        {
          id: 'longer',
          text: { en: 'It becomes longer', he: 'היא נהיית ארוכה יותר' },
          isCorrect: false,
          feedback: {
            en: 'The route order changes which segment comes first, not the start-to-finish positions.',
            he: 'סדר המסלול משנה איזה קטע מגיע קודם, לא את מיקומי ההתחלה והסיום.',
          },
        },
        {
          id: 'direction',
          text: { en: 'It reverses direction', he: 'הכיוון מתהפך' },
          isCorrect: false,
          feedback: {
            en: 'The finish is still northeast of the start, so the displacement points northeast in both routes.',
            he: 'הסיום עדיין בצפון־מזרח מההתחלה, ולכן התזוזה מצביעה לצפון־מזרח בשני המסלולים.',
          },
        },
      ],
    },
    {
      id: 'loop',
      prompt: {
        en: 'If the hiker walks around a loop and returns to the bench, what is the straight-line displacement?',
        he: 'אם המטייל הולך במסלול סגור וחוזר לספסל, מהו ההעתק בקו ישר?',
      },
      visualFocusCue: 'closed_loop',
      presetOverrides: { eastLength: 6, northLength: 4, routeOrder: 0 },
      options: [
        {
          id: 'zero',
          text: { en: 'Zero', he: 'אפס' },
          isCorrect: true,
          feedback: {
            en: 'Start and finish coincide, so the displacement vector has zero length.',
            he: 'נקודת ההתחלה והסיום מתלכדות, ולכן לווקטור התזוזה אין אורך.',
          },
        },
        {
          id: 'loop-length',
          text: { en: 'Equal to the loop length', he: 'שווה לאורך הלולאה' },
          isCorrect: false,
          feedback: {
            en: 'Loop length is distance traveled along the path. It is not the straight displacement.',
            he: 'אורך הלולאה הוא המרחק שעברו לאורך המסלול. זה אינו תזוזה ישרה.',
          },
        },
        {
          id: 'one-way',
          text: { en: 'Equal to the east or north leg', he: 'שווה לקטע המזרחי או הצפוני' },
          isCorrect: false,
          feedback: {
            en: 'The individual legs cancel only when summed from start to finish; they do not leave a residual leg.',
            he: 'הקטעים הבודדים מבטלים זה את זה רק כאשר מסכמים מההתחלה לסיום; הם אינם משאירים קטע שיורי.',
          },
        },
      ],
    },
  ],
};
