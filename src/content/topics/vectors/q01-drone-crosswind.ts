import type { PhysicsQuestion } from '../../schema';

export const droneCrosswind: PhysicsQuestion = {
  id: 'drone-crosswind',
  title: { en: 'Drone Pushed by Crosswind', he: 'רחפן שנדחף ברוח צדית' },
  scenarioDescription: {
    en: 'A drone has a forward thrust and a wind push. Change the wind angle and strength.',
    he: 'לרחפן יש דחף קדימה ודחף רוח. שנו את זווית הרוח ואת עוצמתה.',
  },
  simulationTemplate: 'vector-arrows',
  fixedParams: { scene: 1, magnitudeA: 10, angleA: 0 },
  parameters: [
    {
      id: 'magnitudeB',
      label: { en: 'Wind strength', he: 'עוצמת הרוח' },
      unit: 'N',
      min: 0,
      max: 10,
      step: 1,
      defaultValue: 10,
      lockedDuringPrediction: true,
    },
    {
      id: 'angleB',
      label: { en: 'Wind angle', he: 'זווית הרוח' },
      unit: '°',
      min: 0,
      max: 180,
      step: 15,
      defaultValue: 90,
      lockedDuringPrediction: true,
    },
  ],
  visualOverlays: {},
  subQuestions: [
    {
      id: 'angle-change',
      prompt: {
        en: 'Two equal pushes start aligned. As the wind turns sideways toward 90°, what happens to the combined push?',
        he: 'שני דחפים שווים מתחילים בכיוון אחד. כשהרוח מתהפכת הצידה לכיוון 90°, מה קורה לדחף הכולל?',
      },
      visualFocusCue: 'sum_length',
      presetOverrides: { magnitudeB: 10, angleB: 90 },
      options: [
        {
          id: 'shorter',
          text: {
            en: 'It becomes shorter than twice the length',
            he: 'הוא נהיה קצר יותר מפי שניים מהאורך',
          },
          isCorrect: true,
          feedback: {
            en: 'The arrows no longer point in exactly the same direction, so their result is the diagonal of a parallelogram. At 90° it is √2 times one push, not twice the length.',
            he: 'החצים כבר אינם מצביעים בדיוק לאותו כיוון, ולכן התוצאה היא האלכסון של מקבילית. בזווית 90° היא √2 פי דחף אחד, ולא פי שניים.',
          },
        },
        {
          id: 'twice',
          text: { en: 'It stays twice as long', he: 'האורך נשאר פי שניים' },
          isCorrect: false,
          feedback: {
            en: 'A sideways component does not add fully to the forward direction. Watch the combined purple arrow shrink from the head-to-tail aligned case.',
            he: 'רכיב צדדי אינו מתווסף במלואו לכיוון הקדמי. צפו כיצד החץ הסגול של הכוח השקול מתקצר כשהדחפים כבר אינם בכיוון אחד.',
          },
        },
        {
          id: 'longer',
          text: { en: 'It becomes longer than twice', he: 'הוא נהיה ארוך יותר מפי שניים' },
          isCorrect: false,
          feedback: {
            en: 'Two equal fixed vectors cannot produce a resultant longer than their sum when the angle is 90° or more of the way around.',
            he: 'שני וקטורים קבועים ושווים לא יכולים לתת תוצאה ארוכה יותר מסכום אורכיהם כאשר הזווית היא 90° או יותר.',
          },
        },
      ],
    },
    {
      id: 'cancel',
      prompt: {
        en: 'At what angle do two equal-strength pushes cancel to zero?',
        he: 'באיזו זווית שני דחפים שווים בעוצמתם מבטלים זה את זה לאפס?',
      },
      visualFocusCue: 'cancel_pair',
      presetOverrides: { magnitudeB: 10, angleB: 180 },
      options: [
        {
          id: '180',
          text: { en: '180°', he: '180°' },
          isCorrect: true,
          feedback: {
            en: 'Equal opposite arrows cancel completely; the net push is zero.',
            he: 'חצים שווים ומנוגדים מבטלים זה את זה לחלוטין; הדחיפה נטו היא אפס.',
          },
        },
        {
          id: '90',
          text: { en: '90°', he: '90°' },
          isCorrect: false,
          feedback: {
            en: 'At 90° the two pushes are perpendicular and produce a nonzero result. Opposite means 180°.',
            he: 'ב־90° הכוחות מאונכים זה לזה וסכומם שונה מאפס. כיוונים מנוגדים יוצרים זווית של 180°.',
          },
        },
        {
          id: '360',
          text: { en: '360°', he: '360°' },
          isCorrect: false,
          feedback: {
            en: 'At 360° the arrows point together again, like 0°.',
            he: 'ב־360° החצים שוב מצביעים יחד, כמו ב־0°.',
          },
        },
      ],
    },
  ],
};
