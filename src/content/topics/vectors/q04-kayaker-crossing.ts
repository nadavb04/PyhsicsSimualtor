import type { PhysicsQuestion } from '../../schema';

export const kayakerCrossing: PhysicsQuestion = {
  id: 'kayaker-crossing',
  title: { en: 'Kayaker Crossing a River', he: 'קיאק חוצה נהר' },
  scenarioDescription: {
    en: 'The kayak points north while the river current points east.',
    he: 'הקיאק פונה צפונה בעוד הזרם פונה מזרחה.',
  },
  simulationTemplate: 'vector-arrows',
  fixedParams: { scene: 4 },
  parameters: [
    {
      id: 'crossingSpeed',
      label: { en: 'Paddling speed across', he: 'מהירות חתירה לרוחב' },
      unit: 'm/s',
      min: 1,
      max: 8,
      step: 1,
      defaultValue: 5,
      lockedDuringPrediction: true,
    },
    {
      id: 'currentSpeed',
      label: { en: 'River current', he: 'זרם הנהר' },
      unit: 'm/s',
      min: 0,
      max: 8,
      step: 1,
      defaultValue: 3,
      lockedDuringPrediction: true,
    },
  ],
  visualOverlays: {},
  subQuestions: [
    {
      id: 'crossing-time',
      prompt: {
        en: 'The kayak points straight north. Does a stronger river current change the time to reach the far shore?',
        he: 'הקיאק פונה ישר צפונה. האם זרם נהר חזק יותר משנה את הזמן להגיע לגדה הרחוקה?',
      },
      visualFocusCue: 'crossing_time',
      presetOverrides: { crossingSpeed: 5, currentSpeed: 7 },
      options: [
        {
          id: 'same',
          text: { en: 'The time stays the same', he: 'הזמן נשאר זהה' },
          isCorrect: true,
          feedback: {
            en: 'The northward paddling component determines crossing time. The eastward current only moves the landing point downstream.',
            he: 'הרכיב הצפוני של החתירה קובע את זמן החצייה. הזרם מזרחה רק מזיז את נקודת הנחיתה במורד הנהר.',
          },
        },
        {
          id: 'more',
          text: { en: 'It takes more time', he: 'זה לוקח יותר זמן' },
          isCorrect: false,
          feedback: {
            en: 'The current does not oppose the northward component; it changes horizontal position.',
            he: 'הזרם אינו מתנגד לרכיב הצפוני; הוא משנה מיקום אופקי.',
          },
        },
        {
          id: 'less',
          text: { en: 'It takes less time', he: 'זה לוקח פחות זמן' },
          isCorrect: false,
          feedback: {
            en: 'The extra current cannot increase the northward paddling speed if the kayak still aims straight across.',
            he: 'הזרם הנוסף אינו יכול להגדיל את מהירות החתירה הצפונית אם הקיאק עדיין מכוון ישר לרוחב.',
          },
        },
      ],
    },
    {
      id: 'wake-change',
      prompt: {
        en: 'How does turning up the current change the wake trail?',
        he: 'כיצד התחזקות הזרם משנה את השובל של הקיאק?',
      },
      visualFocusCue: 'wake_angle',
      presetOverrides: { crossingSpeed: 5, currentSpeed: 8 },
      options: [
        {
          id: 'more-east',
          text: {
            en: 'The trail shifts farther east and becomes more sideways',
            he: 'הנתיב זז יותר מזרחה והופך אופקי יותר',
          },
          isCorrect: true,
          feedback: {
            en: 'The resultant velocity combines northward paddling with stronger eastward current, so the trail is steeper toward east.',
            he: 'מהירות התוצאה משלבת חתירה צפונה עם זרם מזרחי חזק יותר, ולכן הנתיב יותר לכיוון מזרח.',
          },
        },
        {
          id: 'north-only',
          text: { en: 'The trail stays perfectly north', he: 'הנתיב נשאר בדיוק צפונה' },
          isCorrect: false,
          feedback: {
            en: 'The current is an additional eastward velocity, so it changes the actual path.',
            he: 'הזרם הוא מהירות מזרחית נוספת, ולכן הוא משנה את המסלול האמיתי.',
          },
        },
        {
          id: 'backward',
          text: { en: 'The trail points west', he: 'הנתיב מצביע מערבה' },
          isCorrect: false,
          feedback: {
            en: 'The river current moves east; it does not reverse the kayak’s east-west direction unless it is stronger than any westward motion.',
            he: 'זרם הנהר נמשך מזרחה; הוא אינו הופך את הכיוון מזרח־מערב אלא אם קיים רכיב מערבי מנוגד גדול ממנו.',
          },
        },
      ],
    },
  ],
};
