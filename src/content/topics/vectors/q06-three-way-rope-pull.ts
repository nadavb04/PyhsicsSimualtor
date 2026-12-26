import type { PhysicsQuestion } from '../../schema';

export const threeWayRopePull: PhysicsQuestion = {
  id: 'three-way-rope-pull',
  title: { en: 'Three-Way Rope Pull', he: 'משיכת חבל בשלושה כיוונים' },
  scenarioDescription: {
    en: 'Three teams pull a tire. Compare the forces and their net result.',
    he: 'שלוש קבוצות מושכות צמיג. השוו את הכוחות ואת התוצאה נטו שלהם.',
  },
  simulationTemplate: 'vector-arrows',
  fixedParams: { scene: 6 },
  parameters: [
    {
      id: 'teamAPull',
      label: { en: 'Team A pull', he: 'משיכת קבוצה A' },
      unit: 'N',
      min: 0,
      max: 20,
      step: 1,
      defaultValue: 10,
      lockedDuringPrediction: true,
    },
    {
      id: 'teamBPull',
      label: { en: 'Team B pull', he: 'משיכת קבוצה B' },
      unit: 'N',
      min: 0,
      max: 20,
      step: 1,
      defaultValue: 10,
      lockedDuringPrediction: true,
    },
    {
      id: 'teamCPull',
      label: { en: 'Team C pull', he: 'משיכת קבוצה C' },
      unit: 'N',
      min: 0,
      max: 20,
      step: 1,
      defaultValue: 10,
      lockedDuringPrediction: true,
    },
    {
      id: 'teamCAngle',
      label: { en: 'Team C angle', he: 'זווית קבוצה C' },
      unit: '°',
      min: 0,
      max: 360,
      step: 15,
      defaultValue: 240,
      lockedDuringPrediction: true,
    },
  ],
  visualOverlays: {},
  subQuestions: [
    {
      id: 'balanced',
      prompt: {
        en: 'Three teams pull hard but the tire stays still. Does nobody pull, or do the pull arrows cancel?',
        he: 'שלוש קבוצות מושכות בחוזקה אך הצמיג נשאר במקומו. האם אף אחד אינו מושך, או שהחצים מבטלים זה את זה?',
      },
      visualFocusCue: 'rope_balance',
      presetOverrides: { teamAPull: 10, teamBPull: 10, teamCPull: 10, teamCAngle: 240 },
      options: [
        {
          id: 'cancel',
          text: {
            en: 'The forces cancel to a zero net pull',
            he: 'הכוחות מבטלים זה את זה לתוצאה נטו אפס',
          },
          isCorrect: true,
          feedback: {
            en: 'Balance means zero net force, not zero force from each team. The three arrows add to zero.',
            he: 'שיווי משקל פירושו כוח נטו אפס, לא אפס כוח מכל קבוצה. שלושת החצים מסתכמים לאפס.',
          },
        },
        {
          id: 'nobody',
          text: { en: 'Nobody is pulling hard', he: 'אף אחד אינו מושך בחוזקה' },
          isCorrect: false,
          feedback: {
            en: 'The team pulls can be strong while the vector sum remains zero.',
            he: 'משיכות הקבוצות יכולות להיות חזקות בעוד שסכום הוקטורים נשאר אפס.',
          },
        },
        {
          id: 'one',
          text: { en: 'Only Team C pulls', he: 'רק קבוצה C מושכת' },
          isCorrect: false,
          feedback: {
            en: 'In a balanced three-force diagram all teams contribute; their combined direction cancels.',
            he: 'בדיאגרמת שלושה כוחות מאוזנת כל הקבוצות תורמות; הכיוון המשותף שלהם מבטל.',
          },
        },
      ],
    },
    {
      id: 'team-c-drops',
      prompt: {
        en: 'Team C drops the rope while Teams A and B keep pulling. What happens at that instant?',
        he: 'קבוצה C מרפה מהחבל בעוד קבוצות A ו־B ממשיכות למשוך. מה קורה באותו רגע?',
      },
      visualFocusCue: 'rope_removal',
      presetOverrides: { teamAPull: 10, teamBPull: 10, teamCPull: 0, teamCAngle: 240 },
      options: [
        {
          id: 'resultant-ab',
          text: {
            en: 'The tire gains the net pull of A and B',
            he: 'הצמיג מקבל את המשיכה נטו של A ו־B',
          },
          isCorrect: true,
          feedback: {
            en: 'Removing C removes its balancing force, so A and B are no longer cancelled and the tire accelerates in their sum direction.',
            he: 'הסרת C מסירה את הכוח המאזן, ולכן A ו־B כבר אינם מבוטלים והצמיג מאיץ בכיוון סכומם.',
          },
        },
        {
          id: 'no-change',
          text: { en: 'Nothing changes', he: 'שום דבר לא משתנה' },
          isCorrect: false,
          feedback: {
            en: 'C was part of the zero net force. Removing it leaves A plus B as a nonzero result.',
            he: 'C היה חלק מהכוח נטו אפס. הסרתו משאירה את A פלוס B כתוצאה שאינה אפס.',
          },
        },
        {
          id: 'toward-a',
          text: {
            en: 'The tire accelerates straight toward Team A',
            he: 'הצמיג מאיץ ישר לכיוון קבוצה A',
          },
          isCorrect: false,
          feedback: {
            en: 'Team B still pulls, so its force tilts the net pull away from Team A’s direction.',
            he: 'קבוצה B עדיין מושכת, ולכן הכוח שלה מטה את הכוח השקול מכיוון המשיכה של קבוצה A.',
          },
        },
      ],
    },
  ],
};
