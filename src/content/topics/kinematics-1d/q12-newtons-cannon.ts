import type { PhysicsQuestion } from '../../schema';

/**
 * Q12: An orbit is a fall that never reaches the ground. Continues Q11 (thrown sideways)
 * on a round Earth. Verified by newtons-cannon.test.ts.
 */
export const whyTheMoonFalls: PhysicsQuestion = {
  id: 'newtons-cannon',
  title: { en: 'Newton’s Cannon: Why the Moon Falls', he: 'התותח של ניוטון: למה הירח נופל' },
  scenarioDescription: {
    en: 'A faster sideways throw lands farther. But the Earth is round: its circumference is 40,000 km, and its surface curves down about 5 m for every 8 km you travel. Imagine a cannon on a mountain top so high it’s above the air, firing horizontally. Time is sped up 1000×.',
    he: 'זריקה מהירה יותר הצידה נוחתת רחוק יותר. אבל כדור הארץ עגול: ההיקף שלו 40,000 ק״מ, ופני השטח שלו מתעקלים כלפי מטה בכ-5 m על כל 8 ק״מ של התקדמות. דמיינו תותח על פסגת הר גבוה כל כך שהיא מעל האוויר, שיורה אופקית. הזמן מואץ פי 1000.',
  },
  simulationTemplate: 'newtons-cannon',
  parameters: [
    {
      id: 'launchSpeed',
      label: { en: 'Cannonball launch speed', he: 'מהירות היציאה של כדור התותח' },
      unit: 'km/s',
      min: 1,
      max: 9.5,
      step: 0.1,
      defaultValue: 7.9,
      lockedDuringPrediction: true,
      qualitativeLabels: [
        { en: 'gentle', he: 'חלשה' },
        { en: 'enormous', he: 'עצומה' },
      ],
    },
  ],
  visualOverlays: {
    showVelocityVector: true,
    showAccelerationVector: true,
    showGhostComparison: true,
  },
  subQuestions: [
    {
      id: 'a',
      prompt: {
        en: 'Fire at 7.9 km/s. In each second the ball falls about 5 m, and in that same second it travels 8 km, where the ground has also curved down by 5 m. What happens?',
        he: 'יורים ב-7.9 km/s. בכל שנייה הכדור נופל בערך 5 m, ובאותה שנייה הוא מתקדם 8 ק״מ, ושם גם הקרקע התעקלה כלפי מטה ב-5 m. מה קורה?',
      },
      visualFocusCue: 'show_lap_distance',
      presetOverrides: { launchSpeed: 7.9 },
      options: [
        {
          id: 'circles',
          text: {
            en: 'It flies all 40,000 km round the Earth, comes back to the cannon, and keeps circling',
            he: 'הוא עובר את כל 40,000 הק״מ סביב כדור הארץ, חוזר לתותח וממשיך להקיף',
          },
          isCorrect: true,
          feedback: {
            en: 'Yes! The ball falls toward the ground, but the ground curves away from it just as fast, so it never gets closer. It passes over all 40,000 km (the yellow arc) and arrives back at the cannon about an hour and a half later, still moving at 7.9 km/s. Nothing stops it, so it goes round again and again. That is an orbit.',
            he: 'כן! הכדור נופל לעבר הקרקע, אבל הקרקע מתעקלת ממנו באותו קצב, ולכן הוא אף פעם לא מתקרב אליה. הוא עובר מעל כל 40,000 הק״מ (הקשת הצהובה) וחוזר לתותח אחרי כשעה וחצי, עדיין במהירות 7.9 km/s. שום דבר לא עוצר אותו, ולכן הוא מקיף שוב ושוב. זה מסלול סביב כדור הארץ.',
          },
        },
        {
          id: 'lands-far',
          text: {
            en: 'It still lands, just very far away',
            he: 'הוא עדיין נוחת, רק רחוק מאוד',
          },
          isCorrect: false,
          feedback: {
            en: 'On flat ground it would. Here, every 8 km the ball travels, the ground drops 5 m, the same 5 m the ball falls in that second. The gap to the ground never shrinks, so the ball never reaches it. After this run, try 7.5 km/s: it curves down and lands, because then it falls faster than the ground curves away.',
            he: 'על קרקע שטוחה זה היה קורה. כאן, בכל 8 ק״מ שהכדור עובר, הקרקע יורדת 5 m, אותם 5 m שהכדור נופל באותה שנייה. המרחק לקרקע אף פעם לא קטן, ולכן הכדור לא מגיע אליה. אחרי הריצה הזאת נסו 7.5 km/s: הכדור מתעקל למטה ונוחת, כי אז הוא נופל מהר יותר ממה שהקרקע מתעקלת.',
          },
        },
        {
          id: 'straight-out',
          text: {
            en: 'It flies off into space in a straight line',
            he: 'הוא עף לחלל בקו ישר',
          },
          isCorrect: false,
          feedback: {
            en: 'It would only go straight if gravity stopped pulling. Gravity keeps bending its path toward Earth’s centre (the orange arrow), so it curves round the planet instead of leaving it.',
            he: 'הוא היה ממשיך ישר רק אם הכבידה הייתה מפסיקה למשוך. הכבידה ממשיכה לכופף את המסלול שלו לעבר מרכז כדור הארץ (החץ הכתום), ולכן הוא מתעקל סביב כדור הארץ במקום לעזוב אותו.',
          },
        },
        {
          id: 'level-no-gravity',
          text: {
            en: 'It flies level because at that speed gravity stops acting',
            he: 'הוא טס במישור כי במהירות כזו הכבידה מפסיקה לפעול',
          },
          isCorrect: false,
          feedback: {
            en: 'Gravity doesn’t depend on speed. The orange arrow keeps pointing at Earth’s centre the whole way round. The ball keeps falling, and the ground keeps curving away beneath it.',
            he: 'הכבידה לא תלויה במהירות. החץ הכתום ממשיך להצביע אל מרכז כדור הארץ לאורך כל ההקפה. הכדור ממשיך ליפול, והקרקע ממשיכה להתעקל מתחתיו.',
          },
        },
      ],
    },
    {
      id: 'b',
      prompt: {
        en: 'While it circles the Earth, is the cannonball still falling?',
        he: 'בזמן שהוא מקיף את כדור הארץ, האם כדור התותח עדיין נופל?',
      },
      visualFocusCue: 'show_fall_line',
      presetOverrides: { launchSpeed: 7.9 },
      options: [
        {
          id: 'yes-falling',
          text: {
            en: 'Yes: gravity pulls it toward Earth’s centre all the time, and every second it falls below the straight line it would otherwise follow',
            he: 'כן: הכבידה מושכת אותו כל הזמן לעבר מרכז כדור הארץ, ובכל שנייה הוא נופל מתחת לקו הישר שהיה ממשיך בו אחרת',
          },
          isCorrect: true,
          feedback: {
            en: 'Exactly. Without gravity it would fly off along the purple no-gravity line. Instead it falls below that line every second, at almost full strength (about 9 m/s² at this height). It never stops falling; it just keeps missing the ground. The Moon does the same thing much farther out. It moves about 1 km sideways each second and falls about 1.4 mm toward us in that second, just enough to follow the curve. The Space Station does it at 7.7 km/s, once every 92 minutes. Astronauts float because they are falling together with their station.',
            he: 'בדיוק. בלי כבידה הוא היה עף לאורך הקו הסגול, המסלול ללא כבידה. במקום זה הוא נופל מתחת לקו הזה בכל שנייה, בעוצמה כמעט מלאה (בערך 9 m/s² בגובה הזה). הוא אף פעם לא מפסיק ליפול, הוא פשוט ממשיך להחטיא את הקרקע. הירח עושה בדיוק את אותו הדבר, הרבה יותר רחוק. הוא מתקדם כ-1 ק״מ הצידה בכל שנייה ונופל לעברנו כ-1.4 מ״מ באותה שנייה, בדיוק מספיק כדי לעקוב אחרי העיקול. תחנת החלל עושה זאת ב-7.7 km/s, פעם ב-92 דקות. האסטרונאוטים מרחפים כי הם נופלים יחד עם התחנה.',
          },
        },
        {
          id: 'no-gravity',
          text: {
            en: 'No: up there it is beyond gravity',
            he: 'לא: שם למעלה הוא מחוץ לטווח הכבידה',
          },
          isCorrect: false,
          feedback: {
            en: 'Gravity reaches far into space: it holds the Moon, 384,000 km away. At the cannonball’s height it’s still about 9 m/s², almost as strong as on the ground. Read the orange arrow’s label.',
            he: 'הכבידה מגיעה רחוק אל החלל: היא מחזיקה את הירח, במרחק 384,000 ק״מ. בגובה של כדור התותח היא עדיין בערך 9 m/s², כמעט חזקה כמו על הקרקע. קראו את התווית של החץ הכתום.',
          },
        },
        {
          id: 'balanced',
          text: {
            en: 'No: its speed balances gravity, so nothing pulls it',
            he: 'לא: המהירות שלו מאזנת את הכבידה, ולכן שום דבר לא מושך אותו',
          },
          isCorrect: false,
          feedback: {
            en: 'Speed isn’t a force, so it can’t cancel gravity. Only one force acts here, gravity, pointing at Earth’s centre. That unbalanced pull is exactly what keeps bending the path away from the purple straight line.',
            he: 'מהירות היא לא כוח, ולכן היא לא יכולה לבטל את הכבידה. פועל כאן רק כוח אחד, הכבידה, שמצביע אל מרכז כדור הארץ. המשיכה הלא מאוזנת הזאת היא בדיוק מה שממשיך לכופף את המסלול הרחק מהקו הסגול הישר.',
          },
        },
        {
          id: 'only-when-slow',
          text: {
            en: 'Only if it slows down',
            he: 'רק אם הוא מאט',
          },
          isCorrect: false,
          feedback: {
            en: 'It falls at every speed. In Q11 the fast stone fell just as fast as the dropped one. Here the speed stays 7.9 km/s and the ball still falls below its straight line every second. Speed only decides whether the ground curves away fast enough to be missed.',
            he: 'הוא נופל בכל מהירות. בשאלה הקודמת האבן המהירה נפלה בדיוק כמו האבן שהופלה. כאן המהירות נשארת 7.9 km/s והכדור עדיין נופל מתחת לקו הישר שלו בכל שנייה. המהירות רק קובעת אם הקרקע מתעקלת מהר מספיק כדי שהכדור יחטיא אותה.',
          },
        },
      ],
    },
    {
      id: 'c',
      prompt: {
        en: 'Now fire faster than 7.9 km/s: at 9 km/s. What happens?',
        he: 'עכשיו יורים מהר יותר מ-7.9 km/s: ב-9 km/s. מה קורה?',
      },
      visualFocusCue: 'show_orbit_shape',
      presetOverrides: { launchSpeed: 9 },
      ghost: { label: '7.9 km/s', paramOverrides: { launchSpeed: 7.9 } },
      options: [
        {
          id: 'ellipse',
          text: {
            en: 'It still comes back round, on a stretched loop that swings far out on the opposite side',
            he: 'הוא עדיין חוזר מסביב, במסלול מתוח שמתרחק מאוד בצד השני',
          },
          isCorrect: true,
          feedback: {
            en: 'Right. Now the ground curves away faster than the ball falls, so it climbs. As it climbs, gravity slows it down, until it turns back at the far side (the yellow ring, thousands of km up) and falls back down to the cannon. This stretched loop is an ellipse, like the orbits of planets and comets. It would only escape for good above about 11.2 km/s.',
            he: 'נכון. עכשיו הקרקע מתעקלת מהר יותר ממה שהכדור נופל, ולכן הוא מטפס. בזמן הטיפוס הכבידה מאטה אותו, עד שבצד הרחוק (הטבעת הצהובה, אלפי ק״מ למעלה) הוא מסתובב ונופל בחזרה אל התותח. המסלול המתוח הזה הוא אליפסה, כמו המסלולים של כוכבי לכת ושביטים. הוא היה בורח לתמיד רק מעל כ-11.2 km/s.',
          },
        },
        {
          id: 'escapes',
          text: {
            en: 'It escapes into space and never returns',
            he: 'הוא בורח לחלל ולא חוזר',
          },
          isCorrect: false,
          feedback: {
            en: 'Not at 9 km/s. Gravity slows the ball as it climbs, and it isn’t fast enough to get away: it turns back and returns to the cannon. Escape needs about 11.2 km/s, which is √2 times 7.9 km/s.',
            he: 'לא ב-9 km/s. הכבידה מאטה את הכדור בזמן שהוא מטפס, והוא לא מהיר מספיק כדי להימלט: הוא מסתובב וחוזר אל התותח. כדי לברוח צריך כ-11.2 km/s, שזה פי √2 מ-7.9 km/s.',
          },
        },
        {
          id: 'bigger-circle',
          text: {
            en: 'It circles in a bigger circle, higher up all the way round',
            he: 'הוא מקיף במעגל גדול יותר, גבוה יותר לאורך כל הדרך',
          },
          isCorrect: false,
          feedback: {
            en: 'The ball starts at the cannon’s height, so every loop has to pass through the cannon again. It can’t be a bigger circle. It climbs on the way out and comes back down: compare its path with the 7.9 km/s ghost.',
            he: 'הכדור יוצא מגובה התותח, ולכן כל הקפה חייבת לעבור שוב דרך התותח. זה לא יכול להיות מעגל גדול יותר. הוא מטפס בדרך החוצה וחוזר למטה: השוו את המסלול שלו למסלול הרפאים הכחול של 7.9 km/s.',
          },
        },
        {
          id: 'same-circle-faster',
          text: {
            en: 'The same circle, just faster',
            he: 'אותו מעגל, רק מהר יותר',
          },
          isCorrect: false,
          feedback: {
            en: 'At 9 km/s the ground curves away faster than the ball falls, so it can’t stay at the same height. It rises well above the 7.9 km/s ghost circle. Watch the speed readout too: it drops as the ball climbs and picks up again on the way back.',
            he: 'ב-9 km/s הקרקע מתעקלת מהר יותר ממה שהכדור נופל, ולכן הוא לא יכול להישאר באותו גובה. הוא עולה הרבה מעל מעגל הרפאים הכחול של 7.9 km/s. הסתכלו גם על מד המהירות: היא יורדת כשהכדור מטפס ועולה שוב בדרך חזרה.',
          },
        },
      ],
    },
  ],
};
