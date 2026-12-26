import type { PhysicsQuestion } from '../../schema';

export const changeInVelocity: PhysicsQuestion = {
  id: 'change-in-velocity',
  title: { en: 'Car Turning a Corner', he: 'מכונית פונה בפינה' },
  scenarioDescription: {
    en: 'Compare velocity before a turn with velocity after the turn; the change is v-after minus v-before.',
    he: 'השוו את המהירות לפני הפניה לזו שאחריה; השינוי הוא מהירות־אחר פחות מהירות־לפני.',
  },
  simulationTemplate: 'vector-arrows',
  fixedParams: { scene: 5 },
  parameters: [
    {
      id: 'beforeSpeed',
      label: { en: 'Before-turn speed', he: 'מהירות לפני הפנייה' },
      unit: 'km/h',
      min: 10,
      max: 50,
      step: 5,
      defaultValue: 30,
      lockedDuringPrediction: true,
    },
    {
      id: 'beforeAngle',
      label: { en: 'Before-turn direction', he: 'כיוון לפני הפנייה' },
      unit: '°',
      min: 0,
      max: 360,
      step: 45,
      defaultValue: 0,
      lockedDuringPrediction: true,
    },
    {
      id: 'afterSpeed',
      label: { en: 'After-turn speed', he: 'מהירות אחרי הפנייה' },
      unit: 'km/h',
      min: 10,
      max: 50,
      step: 5,
      defaultValue: 30,
      lockedDuringPrediction: true,
    },
    {
      id: 'afterAngle',
      label: { en: 'After-turn direction', he: 'כיוון אחרי הפנייה' },
      unit: '°',
      min: 0,
      max: 360,
      step: 45,
      defaultValue: 90,
      lockedDuringPrediction: true,
    },
  ],
  visualOverlays: {},
  subQuestions: [
    {
      id: 'speeding-east',
      prompt: {
        en: 'A car goes east and speeds up while still heading east. Which way does the change arrow point?',
        he: 'מכונית נוסעת מזרחה ומאיצה תוך שהיא ממשיכה לכיוון מזרח. לאיזה כיוון מצביע חץ השינוי?',
      },
      visualFocusCue: 'speed_change',
      presetOverrides: { beforeSpeed: 20, beforeAngle: 0, afterSpeed: 40, afterAngle: 0 },
      options: [
        {
          id: 'east',
          text: { en: 'East', he: 'מזרחה' },
          isCorrect: true,
          feedback: {
            en: 'The after velocity is larger in the same direction, so subtraction leaves an eastward change.',
            he: 'מהירות האחר גדולה יותר באותו כיוון, ולכן החיסור משאיר שינוי מזרחה.',
          },
        },
        {
          id: 'west',
          text: { en: 'West', he: 'מערבה' },
          isCorrect: false,
          feedback: {
            en: 'A larger eastward velocity is not a westward change.',
            he: 'מהירות מזרחית גדולה יותר אינה שינוי מערבה.',
          },
        },
        {
          id: 'zero',
          text: { en: 'Zero', he: 'אפס' },
          isCorrect: false,
          feedback: {
            en: 'Speed changed, so the velocity vectors are different and the change is nonzero.',
            he: 'המהירות השתנתה, ולכן וקטורי המהירות שונים והשינוי אינו אפס.',
          },
        },
      ],
    },
    {
      id: 'turn-east-north',
      prompt: {
        en: 'At the same 30 km/h, the car turns from east to north. Is the change arrow zero or nonzero?',
        he: 'באותן 30 km/h, המכונית פונה ממזרח לצפון. האם חץ השינוי הוא אפס או שאינו אפס?',
      },
      visualFocusCue: 'turn_change',
      presetOverrides: { beforeSpeed: 30, beforeAngle: 0, afterSpeed: 30, afterAngle: 90 },
      options: [
        {
          id: 'nonzero-nw',
          text: { en: 'Nonzero, roughly northwest', he: 'לא אפס, בערך לצפון־מערב' },
          isCorrect: true,
          feedback: {
            en: 'The change is north minus east, giving 30 km/h west and 30 km/h north: northwest. Turning changes velocity even when speed is unchanged.',
            he: 'השינוי הוא צפון פחות מזרח, כלומר 30 קמ״ש מערבה ו־30 קמ״ש צפונה: צפון־מערב. הפנייה משנה מהירות גם כשהמהירות המספרית אינה משתנה.',
          },
        },
        {
          id: 'zero',
          text: { en: 'Zero, because the speed stays 30', he: 'אפס, כי המהירות נשארת 30' },
          isCorrect: false,
          feedback: {
            en: 'Speed is only the magnitude. Velocity includes direction, so east-to-north is a real change.',
            he: 'מהירות מספרית היא רק הגודל. מהירות וקטורית כוללת כיוון, ולכן מזרח־לצפון הוא שינוי אמיתי.',
          },
        },
        {
          id: 'north',
          text: { en: 'Straight north', he: 'ישר צפונה' },
          isCorrect: false,
          feedback: {
            en: 'The change subtracts the old east arrow, leaving a northwest component rather than pure north.',
            he: 'השינוי מחסר את חץ המזרח הישנה, ומשאיר רכיב צפון־מערבי ולא צפונה טהורה.',
          },
        },
      ],
    },
  ],
};
