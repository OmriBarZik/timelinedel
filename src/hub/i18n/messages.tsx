import type { Locale } from "@/shared/i18n/config";
import type { GameId } from "@/shared/site/games";

/** The home page's words. Each game keeps its own in src/games/<game>/i18n/messages.tsx. */
export type HubMessages = {
  meta: { title: string; description: string };
  languageLabel: string;
  headline: string;
  tagline: string;
  gamesLabel: string;
  /** One card per game: what you place on the line, and how. */
  games: Record<GameId, { name: string; kind: string; desc: string }>;
  play: (name: string) => string;
  howTo: string;
  rules: string[];
  footer: string;
  github: string;
  /** Read after a link that opens in a new tab. */
  newTab: string;
};

export const HUB_MESSAGES: Record<Locale, HubMessages> = {
  en: {
    meta: {
      title: "Timelinedel: daily timeline games",
      description:
        "Songs, film posters and memes: guess when each one came out and place it on a timeline. New puzzles every day.",
    },
    languageLabel: "Language",
    headline: "When did it come out?",
    tagline:
      "Three daily games with one idea: you get a song, a film poster or a meme with no date, and you place it on a timeline by its year.",
    gamesLabel: "Games",
    games: {
      spindle: {
        name: "Spindle",
        kind: "Songs",
        desc: "Hear a song with no title and no artist, and place it by its release year.",
      },
      filmdle: {
        name: "Filmdle",
        kind: "Films",
        desc: "See a film's poster and nothing else, and place it by its release year.",
      },
      memeler: {
        name: "Memeler",
        kind: "Memes",
        desc: "See a meme, guess the year it was born, and place it on the line.",
      },
    },
    play: (name) => `Play ${name}`,
    howTo: "How the games work",
    rules: [
      "Every game has a Daily Five (five picks, the same for everyone each day) and a Marathon (keep going until you run out of three hearts).",
      "Swipe the line to the gap where it belongs and tap “Place it”. Things from the same year count on either side.",
      "A new day starts at your local midnight. Your progress stays on this device: no account needed.",
    ],
    footer: "Timelinedel: Spindle, Filmdle and Memeler under one roof.",
    github: "Source on GitHub",
    newTab: "(opens in a new tab)",
  },
  he: {
    meta: {
      title: "Timelinedel: משחקי ציר זמן יומיים",
      description:
        "שירים, כרזות סרטים וממים: נחשו מתי כל אחד יצא ושבצו אותו על ציר הזמן. חידות חדשות בכל יום.",
    },
    languageLabel: "שפה",
    headline: "מתי זה יצא?",
    tagline:
      "שלושה משחקים יומיים עם רעיון אחד: מקבלים שיר, כרזת סרט או מם בלי תאריך, ומשבצים אותו על ציר הזמן לפי השנה.",
    gamesLabel: "משחקים",
    games: {
      spindle: {
        name: "Spindle",
        kind: "שירים",
        desc: "האזינו לשיר בלי שם ובלי אמן, ושבצו אותו לפי שנת היציאה.",
      },
      filmdle: {
        name: "Filmdle",
        kind: "סרטים",
        desc: "הסתכלו על כרזת הסרט ותו לא, ושבצו אותו לפי שנת היציאה.",
      },
      memeler: {
        name: "Memeler",
        kind: "ממים",
        desc: "הסתכלו על המם, נחשו באיזו שנה הוא נולד ושבצו אותו על הציר.",
      },
    },
    play: (name) => `לשחק ב־${name}`,
    howTo: "איך המשחקים עובדים",
    rules: [
      "בכל משחק יש חמישייה יומית (חמש בחירות, זהות לכולם בכל יום) ומרתון (ממשיכים עד שנגמרים שלושת הלבבות).",
      "החליקו את הציר לרווח הנכון ולחצו על ״לשבץ״. פריטים מאותה שנה נחשבים נכונים משני הצדדים.",
      "יום חדש מתחיל בחצות לפי השעה אצלכם. ההתקדמות נשמרת במכשיר הזה, בלי חשבון.",
    ],
    footer: "Timelinedel: ‏Spindle, ‏Filmdle ו־Memeler תחת קורת גג אחת.",
    github: "קוד המקור ב־GitHub",
    newTab: "(נפתח בכרטיסייה חדשה)",
  },
};
