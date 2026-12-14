import type { ReactNode } from "react";
import type { SlotLabels } from "@/games/memeler/lib/line/timeline";
import type { Locale } from "@/shared/i18n/config";

/**
 * All UI text, per language. Values can be strings, functions (for numbers and
 * names), or small bits of JSX where a sentence has bold/italic parts.
 *
 * Meme titles come from `memes.json`. Wrap them in <bdi> when they appear inside a
 * sentence so they don't scramble right-to-left text.
 */
export type Messages = {
  meta: {
    title: string;
    description: string;
    dailyTitle: string;
    marathonTitle: string;
  };
  common: {
    languageLabel: string;
    /** The link back to Timelinedel's home page, with every game. */
    allGames: string;
    loadingGame: string;
    /** Steps the picture one gap toward older / newer memes. */
    earlier: string;
    later: string;
    /** Name of the swipeable line of cards. */
    lineLabel: string;
    /** The picture being placed: its button opens it full screen. */
    pictureLabel: string;
    pictureFailed: string;
    differentMeme: string;
    /** Read to screen readers after links that open in a new tab. */
    newTab: string;
    startingYear: string;
    shareResult: string;
    copied: string;
    copyFailed: string;
    /** Accessible name of the place button, e.g. "Place it: Between 1992 and 1997". */
    placeIt: (label: string) => string;
    /** The place button while the picture is still loading. */
    waitForPicture: string;
    /** The "1/2" button on a stack of same-year cards, which brings the next one to the front. */
    stackNext: (shown: number, total: number, year: number) => string;
    /** The keyboard hints under the place button (pointer devices only). */
    keys: { space: string; enter: string; move: string; zoom: string; place: string };
    /** Read after a placed meme's card (its year and title): it opens the meme's details. */
    cardDetails: string;
    memes: (n: number) => string;
  };
  /** The full-screen picture and the meme's details after it was placed. */
  info: {
    close: string;
    pictureAlt: string;
    memePictureAlt: (title: string) => string;
    released: (year: number) => string;
    /** Says the summary comes from Know Your Meme (and, on Hebrew pages, that it's in English). */
    source: string;
    kym: string;
    more: string;
  };
  slots: SlotLabels;
  /** What the place button says: where today's meme goes, as a phrase. */
  placeAt: SlotLabels;
  home: {
    headline: string;
    tagline: string;
    modesLabel: string;
    dailyTag: string;
    dailyDesc: string;
    marathonTag: string;
    marathonDesc: string;
    weekHeading: string;
    weekCount: (n: number) => string;
    weekDay: (day: string, played: boolean) => string;
    howTo: string;
    rules: ReactNode[];
    footer: string;
    github: string;
  };
  daily: {
    name: string;
    intro: (year: number) => ReactNode;
    progress: (n: number, total: number) => string;
    deckLabel: (n: number, total: number) => string;
    correct: string;
    wrong: string;
    reveal: (title: string, year: number) => ReactNode;
    perfect: string;
    score: (hits: number, total: number) => string;
    stats: { played: string; perfect: string; streak: string; bestStreak: string };
    tomorrow: string;
    shareHead: (hits: number, total: number) => string;
  };
  marathon: {
    name: string;
    intro: (year: number) => ReactNode;
    hearts: (left: number, total: number) => string;
    score: (hits: number) => string;
    deckLabel: (n: number) => string;
    lostHeart: string;
    over: string;
    ranOut: string;
    final: (hits: number) => string;
    stats: { today: string; best: string; played: string; average: string; run: string };
    tomorrow: string;
    shareHead: (hits: number) => string;
    /** Free play: another run after the daily one, with its own memes and no stats. */
    playAgain: string;
    freeIntro: (year: number) => ReactNode;
    freeNote: string;
    shareFree: string;
    freeShareHead: (hits: number) => string;
    /** The dare under a free-play share; its link opens the same memes. */
    shareDare: (hits: number) => string;
    /** A run opened from a friend's link. */
    challengeIntro: (year: number) => ReactNode;
    playDaily: string;
  };
};

const enMemes = (n: number) => `${n} meme${n === 1 ? "" : "s"}`;

const en: Messages = {
  meta: {
    title: "Memeler — the daily meme timeline game",
    description:
      "See a meme, guess the year it was born, and place it on a timeline. A new puzzle every day.",
    dailyTitle: "Daily Five · Memeler",
    marathonTitle: "Marathon · Memeler",
  },
  common: {
    languageLabel: "Language",
    allGames: "All Timelinedel games",
    loadingGame: "Warming up the memes…",
    earlier: "Earlier",
    later: "Later",
    lineLabel: "Your timeline. Swipe to move the meme between two others.",
    pictureLabel: "The meme to place. Open it full screen",
    pictureFailed: "This meme couldn't load.",
    differentMeme: "Give me a different meme",
    newTab: "(opens in a new tab)",
    startingYear: "Starting year",
    shareResult: "Share result",
    copied: "Copied!",
    copyFailed: "Couldn't copy",
    placeIt: (l) => `Place it: ${l}`,
    waitForPicture: "Loading the meme…",
    stackNext: (shown, total, year) => `${shown}/${total} from ${year}: show the next meme`,
    keys: { space: "Space", enter: "Enter", move: "move", zoom: "full screen", place: "place it" },
    cardDetails: "(details)",
    memes: enMemes,
  },
  info: {
    close: "Close",
    pictureAlt: "The meme to place",
    memePictureAlt: (title) => `The ${title} meme`,
    released: (y) => `Born in ${y}`,
    source: "From Know Your Meme",
    kym: "Read more on Know Your Meme",
    more: "More about this meme",
  },
  slots: {
    anywhere: "Anywhere",
    before: (y) => `Before ${y}`,
    after: (y) => `After ${y}`,
    in: (y) => `In ${y}`,
    between: (a, b) => `${a} – ${b}`,
  },
  placeAt: {
    anywhere: "Anywhere",
    before: (y) => `Before ${y}`,
    after: (y) => `After ${y}`,
    in: (y) => `In ${y}`,
    between: (a, b) => `Between ${a} and ${b}`,
  },
  home: {
    headline: "When was this meme born?",
    tagline:
      "A daily meme game. Look at a meme, guess its year, and slide it into place on a timeline.",
    modesLabel: "Games",
    dailyTag: "5 memes",
    dailyDesc: "Place five memes on one line. Same memes for everyone.",
    marathonTag: "3 hearts",
    marathonDesc: "As many memes as you can. Three wrong and you're out.",
    weekHeading: "This week",
    weekCount: (n) => `${n} of 7 days played`,
    weekDay: (day, played) => `${day}: ${played ? "played" : "not played"}`,
    howTo: "How to play",
    rules: [
      <>
        <b className="text-ink">Daily Five:</b> your line starts with a single year (say 2010). Look
        at the first meme and swipe it <i>before 2010</i> or <i>after 2010</i>. It joins the line,
        and the next meme has one more gap to choose from. Five memes, one at a time — each right
        placement is a 🟩.
      </>,
      <>
        <b className="text-ink">Marathon:</b> the same idea, without the limit. Keep placing memes
        on one growing line for as long as you can. Each wrong placement costs a ❤️ — after three,
        your score for the day is how many you got right.
      </>,
      "Tap the meme to see it full screen. Once it's placed, tap any card for the meme's story.",
      "Memes from the same year count either way. The year is when the meme first appeared, as Know Your Meme records it.",
      "Everything is saved in your browser. A new day starts at your local midnight.",
    ],
    footer:
      "Memes, years and summaries come from Know Your Meme; the images belong to their rights holders.",
    github: "Open source on GitHub",
  },
  daily: {
    name: "Daily Five",
    intro: (year) => (
      <>
        Your line starts at <b className="text-ink">{year}</b>. Swipe each meme to where it belongs
        — one meme at a time.
      </>
    ),
    progress: (n, total) => `Meme ${n} of ${total}`,
    deckLabel: (n, total) => `Meme ${n} of ${total}`,
    correct: "✅ Correct!",
    wrong: "❌ Not quite.",
    reveal: (title, year) => (
      <>
        “<bdi>{title}</bdi>” was born in <b>{year}</b>.
      </>
    ),
    perfect: "Perfect! 🎉",
    score: (hits, total) => `${hits} / ${total} placed right`,
    stats: { played: "Played", perfect: "Perfect", streak: "Streak", bestStreak: "Best streak" },
    tomorrow: "New memes tomorrow.",
    shareHead: (hits, total) => `Memeler Daily Five ${hits}/${total}`,
  },
  marathon: {
    name: "Marathon",
    intro: (year) => (
      <>
        Your line starts at <b className="text-ink">{year}</b>. Place as many memes as you can —
        three wrong and the run is over.
      </>
    ),
    hearts: (left, total) => `${left} of ${total} hearts left`,
    score: (hits) => `Score: ${hits}`,
    deckLabel: (n) => `Meme ${n}`,
    lostHeart: "You lost a heart.",
    over: "Out of hearts!",
    ranOut: "You placed every meme we have!",
    final: (hits) => `${enMemes(hits)} placed right`,
    stats: { today: "Today", best: "Best", played: "Played", average: "Average", run: "This run" },
    tomorrow: "A new marathon tomorrow.",
    shareHead: (hits) => `Memeler Marathon · ${hits} 🐸`,
    playAgain: "Play again",
    freeIntro: (year) => (
      <>
        <b className="text-ink">Free play</b>, just for fun: it isn&apos;t the daily marathon and
        doesn&apos;t count toward your stats. Your line starts at <b className="text-ink">{year}</b>
        .
      </>
    ),
    freeNote: "Free play doesn't count toward your stats. A new daily marathon tomorrow.",
    shareFree: "Challenge a friend",
    freeShareHead: (hits) => `Memeler Marathon · Free play · ${hits} 🐸`,
    shareDare: (hits) => `Same memes. Can you beat my ${hits}? 🎯`,
    challengeIntro: (year) => (
      <>
        <b className="text-ink">Challenge:</b> a friend sent you the memes they played. How many can
        you place right? Free play, so it doesn&apos;t count toward your stats. Your line starts at{" "}
        <b className="text-ink">{year}</b>.
      </>
    ),
    playDaily: "Play today's marathon",
  },
};

const heMemes = (n: number) => (n === 1 ? "מם אחד" : `${n} ממים`);

const he: Messages = {
  meta: {
    title: "Memeler — משחק ציר הזמן היומי של הממים",
    description: "ראו מם, נחשו באיזו שנה הוא נולד ושבצו אותו על ציר הזמן. חידה חדשה בכל יום.",
    dailyTitle: "החמישייה היומית · Memeler",
    marathonTitle: "מרתון · Memeler",
  },
  common: {
    languageLabel: "שפה",
    allGames: "כל המשחקים של Timelinedel",
    loadingGame: "מחממים את הממים…",
    earlier: "מוקדם יותר",
    later: "מאוחר יותר",
    lineLabel: "ציר הזמן שלכם. החליקו כדי להזיז את המם בין שני ממים.",
    pictureLabel: "המם לשיבוץ. לפתיחה במסך מלא",
    pictureFailed: "המם הזה לא נטען.",
    differentMeme: "תנו לי מם אחר",
    newTab: "(נפתח בכרטיסייה חדשה)",
    startingYear: "שנת ההתחלה",
    shareResult: "שיתוף התוצאה",
    copied: "הועתק!",
    copyFailed: "ההעתקה נכשלה",
    placeIt: (l) => `לשבץ: ${l}`,
    waitForPicture: "טוען את המם…",
    stackNext: (shown, total, year) => `${shown}/${total} משנת ${year}: להצגת המם הבא`,
    keys: { space: "רווח", enter: "Enter", move: "הזזה", zoom: "מסך מלא", place: "שיבוץ" },
    cardDetails: "(פרטים)",
    memes: heMemes,
  },
  info: {
    close: "סגירה",
    pictureAlt: "המם לשיבוץ",
    memePictureAlt: (title) => `המם ${title}`,
    released: (y) => `נולד ב־${y}`,
    source: "מתוך Know Your Meme (באנגלית)",
    kym: "להמשך קריאה ב־Know Your Meme",
    more: "עוד על המם",
  },
  slots: {
    anywhere: "בכל מקום",
    before: (y) => `לפני ${y}`,
    after: (y) => `אחרי ${y}`,
    in: (y) => `ב־${y}`,
    between: (a, b) => `${a} – ${b}`,
  },
  placeAt: {
    anywhere: "בכל מקום",
    before: (y) => `לפני ${y}`,
    after: (y) => `אחרי ${y}`,
    in: (y) => `ב־${y}`,
    between: (a, b) => `בין ${a} ל־${b}`,
  },
  home: {
    headline: "מתי המם הזה נולד?",
    tagline: "משחק ממים יומי. הסתכלו על המם, נחשו את השנה והחליקו אותו למקום על ציר הזמן.",
    modesLabel: "משחקים",
    dailyTag: "5 ממים",
    dailyDesc: "משבצים חמישה ממים על ציר אחד. אותם ממים לכולם.",
    marathonTag: "3 לבבות",
    marathonDesc: "כמה שיותר ממים. שלוש טעויות ואתם בחוץ.",
    weekHeading: "השבוע",
    weekCount: (n) => `שיחקתם ${n} מתוך 7 ימים`,
    weekDay: (day, played) => `${day}: ${played ? "שיחקתם" : "לא שיחקתם"}`,
    howTo: "איך משחקים",
    rules: [
      <>
        <b className="text-ink">החמישייה היומית:</b> הציר שלכם מתחיל בשנה אחת (נגיד 2010). הסתכלו על
        המם הראשון והחליקו אותו <i>לפני 2010</i> או <i>אחרי 2010</i>. המם מצטרף לציר, ולמם הבא יש
        עוד רווח אחד לבחור ממנו. חמישה ממים, אחד בכל פעם — כל שיבוץ נכון הוא 🟩.
      </>,
      <>
        <b className="text-ink">מרתון:</b> אותו רעיון, בלי הגבלה. ממשיכים לשבץ ממים על ציר אחד שהולך
        וגדל, כמה שאפשר. כל שיבוץ שגוי עולה ❤️ — אחרי שלוש טעויות, הניקוד היומי שלכם הוא מספר הממים
        ששיבצתם נכון.
      </>,
      "הקישו על המם כדי לראות אותו במסך מלא. אחרי השיבוץ, הקישו על כל קלף כדי לקרוא את הסיפור של המם.",
      "ממים מאותה שנה נחשבים נכונים בשני הצדדים. השנה היא השנה שבה המם הופיע לראשונה, לפי Know Your Meme.",
      "הכול נשמר בדפדפן שלכם. יום חדש מתחיל בחצות לפי השעה המקומית שלכם.",
    ],
    footer: "הממים, השנים והתקצירים מגיעים מ־Know Your Meme, והזכויות בתמונות שמורות לבעליהן.",
    github: "קוד פתוח ב־GitHub",
  },
  daily: {
    name: "החמישייה היומית",
    intro: (year) => (
      <>
        הציר שלכם מתחיל ב־<b className="text-ink">{year}</b>. החליקו כל מם למקום שלו — מם אחד בכל
        פעם.
      </>
    ),
    progress: (n, total) => `מם ${n} מתוך ${total}`,
    deckLabel: (n, total) => `מם ${n} מתוך ${total}`,
    correct: "✅ נכון!",
    wrong: "❌ לא בדיוק.",
    reveal: (title, year) => (
      <>
        ״<bdi>{title}</bdi>״ נולד ב־<b>{year}</b>.
      </>
    ),
    perfect: "מושלם! 🎉",
    score: (hits, total) => `${hits} / ${total} במקום הנכון`,
    stats: { played: "משחקים", perfect: "מושלמים", streak: "רצף", bestStreak: "רצף שיא" },
    tomorrow: "ממים חדשים מחר.",
    shareHead: (hits, total) => `Memeler החמישייה היומית ${hits}/${total}`,
  },
  marathon: {
    name: "מרתון",
    intro: (year) => (
      <>
        הציר שלכם מתחיל ב־<b className="text-ink">{year}</b>. שבצו כמה שיותר ממים — שלוש טעויות
        והמרתון נגמר.
      </>
    ),
    hearts: (left, total) => `נשארו ${left} מתוך ${total} לבבות`,
    score: (hits) => `ניקוד: ${hits}`,
    deckLabel: (n) => `מם ${n}`,
    lostHeart: "איבדתם לב.",
    over: "נגמרו הלבבות!",
    ranOut: "שיבצתם את כל הממים שיש לנו!",
    final: (hits) => `${heMemes(hits)} במקום הנכון`,
    stats: { today: "היום", best: "שיא", played: "משחקים", average: "ממוצע", run: "הסבב הזה" },
    tomorrow: "מרתון חדש מחר.",
    shareHead: (hits) => `Memeler מרתון · ${hits} 🐸`,
    playAgain: "שחקו שוב",
    freeIntro: (year) => (
      <>
        <b className="text-ink">משחק חופשי</b>, סתם בשביל הכיף: זה לא המרתון היומי והוא לא נספר
        בסטטיסטיקה. הציר שלכם מתחיל ב־<b className="text-ink">{year}</b>.
      </>
    ),
    freeNote: "משחק חופשי לא נספר בסטטיסטיקה. מרתון יומי חדש מחר.",
    shareFree: "אתגרו חברים",
    freeShareHead: (hits) => `Memeler מרתון · משחק חופשי · ${hits} 🐸`,
    shareDare: (hits) => `אותם ממים. תצליחו לעבור את ה־${hits} שלי? 🎯`,
    challengeIntro: (year) => (
      <>
        <b className="text-ink">אתגר:</b> חבר או חברה שלחו לכם את הממים ששיחקו. כמה מהם תשבצו נכון?
        זה משחק חופשי, והוא לא נספר בסטטיסטיקה. הציר שלכם מתחיל ב־
        <b className="text-ink">{year}</b>.
      </>
    ),
    playDaily: "למרתון של היום",
  },
};

export const MESSAGES: Record<Locale, Messages> = { en, he };
