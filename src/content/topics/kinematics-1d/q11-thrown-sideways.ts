import type { PhysicsQuestion } from '../../schema';

/**
 * Q11: Horizontal and vertical motion are independent. First half of the
 * thrown-stone-to-orbit story; Q12 (Newton's cannon) continues it.
 * Verified by sideways-throw.test.ts.
 */
export const thrownSideways: PhysicsQuestion = {
  id: 'thrown-sideways',
  title: { en: 'Thrown Sideways', he: 'זריקה אופקית' },
  scenarioDescription: {
    en: 'You stand at the edge of a 19.6 m cliff, with no air resistance. At the same instant you throw two stones straight out horizontally, A and B, each at its own speed. A stone simply dropped from this height takes 2 s to reach the ground.',
    he: 'אתם עומדים בקצה של צוק בגובה 19.6 m, בלי התנגדות אוויר. באותו רגע אתם זורקים שתי אבנים, A ו-B, אופקית ישר קדימה, כל אחת במהירות משלה. אבן שפשוט מפילים מהגובה הזה מגיעה לקרקע אחרי 2 s.',
  },
  simulationTemplate: 'sideways-throw',
  parameters: [
    {
      id: 'speedA',
      label: { en: 'Stone A sideways speed', he: 'המהירות האופקית של אבן A' },
      unit: 'm/s',
      min: 0,
      max: 15,
      step: 1,
      defaultValue: 4,
      lockedDuringPrediction: true,
      qualitativeLabels: [
        { en: 'just dropped', he: 'רק מפילים' },
        { en: 'hard throw', he: 'זריקה חזקה' },
      ],
    },
    {
      id: 'speedB',
      label: { en: 'Stone B sideways speed', he: 'המהירות האופקית של אבן B' },
      unit: 'm/s',
      min: 0,
      max: 15,
      step: 1,
      defaultValue: 12,
      lockedDuringPrediction: true,
      qualitativeLabels: [
        { en: 'just dropped', he: 'רק מפילים' },
        { en: 'hard throw', he: 'זריקה חזקה' },
      ],
    },
  ],
  visualOverlays: { showVelocityVector: true, showStrobeDots: true },
  subQuestions: [
    {
      id: 'a',
      prompt: {
        en: 'A is thrown gently and B is thrown hard. Which stone hits the ground first?',
        he: 'את A זורקים בעדינות ואת B בחוזקה. איזו אבן פוגעת בקרקע ראשונה?',
      },
      visualFocusCue: 'same_height',
      presetOverrides: { speedA: 4, speedB: 12 },
      options: [
        {
          id: 'together',
          text: { en: 'They land at the same time', he: 'הן נוחתות באותו רגע' },
          isCorrect: true,
          feedback: {
            en: 'Right. Gravity only pulls down, so it changes only the vertical speed, and both stones start with zero vertical speed. They drop exactly like a dropped stone and land together after 2 s. The purple rungs join the two stones at the same moments: they are always level. The dots on the cliff face track each stone’s height, and they move as one.',
            he: 'נכון. הכבידה מושכת רק כלפי מטה, ולכן היא משנה רק את המהירות האנכית, ולשתי האבנים אין מהירות אנכית בהתחלה. הן נופלות בדיוק כמו אבן שמפילים ונוחתות יחד אחרי 2 s. השלבים הסגולים מחברים את שתי האבנים באותם רגעים: הם תמיד אופקיים. הנקודות על דופן הצוק עוקבות אחרי הגובה של כל אבן, והן נעות כאחת.',
          },
        },
        {
          id: 'b-first',
          text: { en: 'B, because it’s moving faster', he: 'B, כי היא נעה מהר יותר' },
          isCorrect: false,
          feedback: {
            en: 'B’s extra speed is all sideways. It carries B farther, not down faster. Watch the purple rungs: at every moment both stones are at the same height.',
            he: 'כל המהירות הנוספת של B היא הצידה. היא לוקחת את B רחוק יותר, לא מורידה אותה מהר יותר. הסתכלו על השלבים הסגולים: בכל רגע שתי האבנים באותו גובה.',
          },
        },
        {
          id: 'a-first',
          text: {
            en: 'A, because the fast stone “rides” the air longer',
            he: 'A, כי האבן המהירה “מחזיקה” באוויר יותר זמן',
          },
          isCorrect: false,
          feedback: {
            en: 'A fast sideways throw doesn’t hold a stone up. Nothing pushes it upward, and here there isn’t even air. Both stones start falling at the same moment, at the same rate. The dots on the cliff face stay side by side all the way down.',
            he: 'זריקה מהירה הצידה לא מחזיקה את האבן למעלה. שום דבר לא דוחף אותה כלפי מעלה, וכאן אפילו אין אוויר. שתי האבנים מתחילות ליפול באותו רגע ובאותו קצב. הנקודות על דופן הצוק נשארות זו לצד זו לאורך כל הנפילה.',
          },
        },
      ],
    },
    {
      id: 'b',
      prompt: {
        en: 'Focus on stone A: it leaves your hand at 5 m/s sideways and falls for 2 s (B is just dropped, for comparison). How far from the foot of the cliff does A land?',
        he: 'התמקדו באבן A: היא עוזבת את היד במהירות 5 m/s הצידה ונופלת במשך 2 s (את B רק מפילים, להשוואה). באיזה מרחק מבסיס הצוק A נוחתת?',
      },
      visualFocusCue: 'show_components',
      presetOverrides: { speedA: 5, speedB: 0 },
      options: [
        {
          id: 'ten',
          text: {
            en: '10 m: its sideways speed stays 5 m/s the whole way',
            he: '10 m: המהירות האופקית שלה נשארת 5 m/s כל הדרך',
          },
          isCorrect: true,
          feedback: {
            en: 'Yes. Nothing pushes A sideways or holds it back, so its horizontal arrow vx stays 5 m/s while only the vertical arrow vy grows. Sideways distance = sideways speed × fall time = 5 m/s × 2 s = 10 m. The fall time is the same 2 s as the dropped stone B.',
            he: 'כן. שום דבר לא דוחף את A הצידה או מאט אותה, ולכן החץ האופקי vx נשאר 5 m/s, ורק החץ האנכי vy גדל. מרחק אופקי = מהירות אופקית × זמן נפילה = 5 m/s × 2 s = 10 m. זמן הנפילה הוא אותן 2 s כמו של האבן B שהופלה.',
          },
        },
        {
          id: 'less',
          text: {
            en: 'Less than 10 m: its sideways speed fades as it falls',
            he: 'פחות מ-10 m: המהירות האופקית דועכת בזמן הנפילה',
          },
          isCorrect: false,
          feedback: {
            en: 'With no air, nothing slows the stone sideways. Gravity pulls straight down, so it can’t eat into the horizontal speed. Watch the vx label: it reads 5.0 the whole way down.',
            he: 'בלי אוויר, שום דבר לא מאט את האבן בכיוון האופקי. הכבידה מושכת ישר למטה, ולכן היא לא יכולה להקטין את המהירות האופקית. הסתכלו על התווית vx: היא מראה 5.0 לאורך כל הנפילה.',
          },
        },
        {
          id: 'more',
          text: {
            en: 'More than 10 m: gravity speeds it up along its path',
            he: 'יותר מ-10 m: הכבידה מאיצה אותה לאורך המסלול',
          },
          isCorrect: false,
          feedback: {
            en: 'Gravity does speed the stone up, but only downward: the vertical arrow vy grows while the horizontal arrow vx stays 5 m/s. Only the horizontal speed carries the stone away from the cliff.',
            he: 'הכבידה אכן מאיצה את האבן, אבל רק כלפי מטה: החץ האנכי vy גדל, בעוד החץ האופקי vx נשאר 5 m/s. רק המהירות האופקית מרחיקה את האבן מהצוק.',
          },
        },
        {
          id: 'five',
          text: { en: '5 m', he: '5 m' },
          isCorrect: false,
          feedback: {
            en: '5 m is how far A goes sideways in one second. It keeps going at 5 m/s for the whole 2 s fall, so it covers 5 m every second: 10 m in total.',
            he: '5 m זה המרחק ש-A עוברת הצידה בשנייה אחת. היא ממשיכה לנוע ב-5 m/s לאורך כל 2 השניות של הנפילה, ולכן עוברת 5 m בכל שנייה: 10 m בסך הכול.',
          },
        },
      ],
    },
    {
      id: 'c',
      prompt: {
        en: 'Now B is thrown twice as fast as A: 10 m/s against 5 m/s. Where does B land?',
        he: 'עכשיו זורקים את B מהר פי שניים מ-A: 10 m/s לעומת 5 m/s. איפה B נוחתת?',
      },
      visualFocusCue: 'show_range',
      presetOverrides: { speedA: 5, speedB: 10 },
      options: [
        {
          id: 'twice',
          text: { en: 'Twice as far: 20 m', he: 'רחוק פי שניים: 20 m' },
          isCorrect: true,
          feedback: {
            en: 'Exactly. Both fall for the same 2 s, so twice the sideways speed means twice the distance: 20 m against 10 m. Double the speed and you double the distance. Now keep going: what if a throw were fast enough to carry the stone a distance as big as the Earth? That’s the next question.',
            he: 'בדיוק. שתיהן נופלות אותן 2 s, ולכן מהירות אופקית כפולה פירושה מרחק כפול: 20 m לעומת 10 m. מכפילים את המהירות ומכפילים את המרחק. עכשיו המשיכו: מה אם זריקה הייתה מהירה מספיק כדי לשאת את האבן למרחק בגודל כדור הארץ? זו השאלה הבאה.',
          },
        },
        {
          id: 'more-than-twice',
          text: {
            en: 'More than twice as far, since a faster stone stays up longer',
            he: 'יותר מפי שניים, כי אבן מהירה נשארת באוויר יותר זמן',
          },
          isCorrect: false,
          feedback: {
            en: 'The fall time doesn’t depend on the sideways speed. Both stones land after 2 s, as you saw in part (a). With the same time in the air, twice the speed gives exactly twice the distance: compare the two range labels.',
            he: 'זמן הנפילה לא תלוי במהירות האופקית. שתי האבנים נוחתות אחרי 2 s, כמו שראיתם בסעיף (א). עם אותו זמן באוויר, מהירות כפולה נותנת בדיוק מרחק כפול: השוו את שתי תוויות המרחק.',
          },
        },
        {
          id: 'less-than-twice',
          text: {
            en: 'Less than twice as far, since the faster stone falls sooner',
            he: 'פחות מפי שניים, כי האבן המהירה נופלת מוקדם יותר',
          },
          isCorrect: false,
          feedback: {
            en: 'Neither stone falls sooner: both are in the air for exactly 2 s. Twice the speed for the same time gives twice the distance, 20 m against 10 m.',
            he: 'אף אבן לא נופלת מוקדם יותר: שתיהן באוויר בדיוק 2 s. מהירות כפולה לאותו זמן נותנת מרחק כפול, 20 m לעומת 10 m.',
          },
        },
        {
          id: 'same',
          text: {
            en: 'At the same spot, since gravity is the same for both',
            he: 'באותה נקודה, כי הכבידה זהה לשתיהן',
          },
          isCorrect: false,
          feedback: {
            en: 'The same gravity gives both the same fall time, not the same landing spot. During those 2 s, B moves sideways twice as fast, so it lands twice as far out.',
            he: 'כבידה זהה נותנת לשתיהן אותו זמן נפילה, לא אותה נקודת נחיתה. במהלך 2 השניות האלה B נעה הצידה מהר פי שניים, ולכן נוחתת רחוק פי שניים.',
          },
        },
      ],
    },
  ],
};
