import type { PhysicsQuestion } from '../../schema';

export const vectorComponents: PhysicsQuestion = {
  id: 'vector-components',
  title: { en: 'Tilting a Push Arrow', he: 'הטיית חץ דחיפה' },
  scenarioDescription: {
    en: 'Keep the force-arrow length fixed while tilting it between horizontal and vertical.',
    he: 'שמרו על אורך חץ הכוח קבוע בזמן המטילים אותו מאופקי לאנכי.',
  },
  simulationTemplate: 'vector-arrows',
  fixedParams: { scene: 3 },
  parameters: [
    {
      id: 'fixedLength',
      label: { en: 'Arrow length', he: 'אורך החץ' },
      unit: 'N',
      min: 1,
      max: 10,
      step: 1,
      defaultValue: 10,
      lockedDuringPrediction: true,
    },
    {
      id: 'tiltAngle',
      label: { en: 'Tilt angle', he: 'זווית הטיה' },
      unit: '°',
      min: 0,
      max: 90,
      step: 5,
      defaultValue: 45,
      lockedDuringPrediction: true,
    },
  ],
  visualOverlays: {},
  subQuestions: [
    {
      id: 'components-change',
      prompt: {
        en: 'With full-arrow length fixed, what happens as the arrow tilts more upward?',
        he: 'כאשר אורך החץ כולו קבוע, מה קורה כשהחץ מוטה יותר למעלה?',
      },
      visualFocusCue: 'horizontal_component',
      presetOverrides: { fixedLength: 10, tiltAngle: 75 },
      options: [
        {
          id: 'tradeoff',
          text: {
            en: 'The horizontal shadow shrinks and the vertical shadow grows',
            he: 'הצל האופקי מתקצר והצל האנכי גדל',
          },
          isCorrect: true,
          feedback: {
            en: 'The components trade size as the angle changes: horizontal is L cos θ and vertical is L sin θ.',
            he: 'הרכיבים מחליפים גודל כשהזווית משתנה: אופקי הוא L cos θ ואנכי הוא L sin θ.',
          },
        },
        {
          id: 'both-grow',
          text: { en: 'Both shadows grow', he: 'שני הצללים גדלים' },
          isCorrect: false,
          feedback: {
            en: 'The full vector is fixed, so at least one component decreases as the other increases.',
            he: 'הוקטור כולו קבוע, ולכן לפחות רכיב אחד קטן כשאחר גדל.',
          },
        },
        {
          id: 'no-change',
          text: { en: 'Neither shadow changes', he: 'אף צל אינו משתנה' },
          isCorrect: false,
          feedback: {
            en: 'Projection shadows depend on tilt angle, so tilting changes the component lengths.',
            he: 'צללים של השלכה תלויים בזווית ההטיה, ולכן הטיה משנה את אורכי הרכיבים.',
          },
        },
      ],
    },
    {
      id: 'longer-than-full',
      prompt: {
        en: 'Can a horizontal or vertical component be longer than the full arrow?',
        he: 'האם רכיב אופקי או אנכי יכול להיות ארוך יותר מהחץ כולו?',
      },
      visualFocusCue: 'vertical_component',
      presetOverrides: { fixedLength: 10, tiltAngle: 60 },
      options: [
        {
          id: 'no',
          text: { en: 'No', he: 'לא' },
          isCorrect: true,
          feedback: {
            en: 'Cosine and sine are never greater than 1, so either component is at most the full length.',
            he: 'קוסינוס וסינוס לעולם אינם גדולים מ־1, ולכן כל רכיב לכל היותר שווה לאורך החץ כולו.',
          },
        },
        {
          id: 'yes',
          text: { en: 'Yes, when the arrow is steep', he: 'כן, כשהחץ תלול' },
          isCorrect: false,
          feedback: {
            en: 'A steep arrow makes the vertical component nearly as long as the full arrow, but never longer.',
            he: 'חץ תלול גורם לרכיב האנכי כמעט לגודל החץ כולו, אך לעולם לא ארוך ממנו.',
          },
        },
        {
          id: 'only-horizontal',
          text: { en: 'Yes, but only for the horizontal component', he: 'כן, אבל רק לרכיב האופקי' },
          isCorrect: false,
          feedback: {
            en: 'Both components are projections of the full vector and cannot exceed it.',
            he: 'שני הרכיבים הם השלכות של הוקטור כולו ואינם יכולים לחרוג ממנו.',
          },
        },
      ],
    },
  ],
};
