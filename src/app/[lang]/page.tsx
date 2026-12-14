import { GameCard } from "@/hub/components/GameCard";
import { HubLanguageSwitch } from "@/hub/components/HubLanguageSwitch";
import { getHubI18n } from "@/hub/i18n/server";
import { GAMES, gamePath } from "@/shared/site/games";

/** Timelinedel's home page: one card per game. */
export default async function HubPage() {
  const { lang, t } = await getHubI18n();
  return (
    <>
      <header className="mx-auto flex w-full max-w-page items-center justify-between gap-150 px-200 py-200 lg:max-w-wide">
        <span className="flex items-center gap-100 font-bold tracking-tight">
          <span className="mini-record" aria-hidden />
          Timelinedel
        </span>
        <HubLanguageSwitch lang={lang} label={t.languageLabel} />
      </header>
      <main className="mx-auto flex w-full max-w-page flex-col gap-600 px-200 pb-600 lg:max-w-wide">
        <section className="flex flex-col gap-150 pt-200">
          <h1 className="max-w-narrow text-4xl leading-450 font-black tracking-tight text-balance lg:max-w-prose lg:text-5xl lg:leading-600 rtl:tracking-normal">
            {t.headline}
          </h1>
          <p className="max-w-prose text-sm leading-300 text-muted lg:text-base">{t.tagline}</p>
        </section>

        <nav aria-label={t.gamesLabel}>
          <ul className="hub-games">
            {GAMES.map((game) => (
              <li key={game}>
                <GameCard
                  game={game}
                  href={gamePath(game, lang, "/")}
                  {...t.games[game]}
                  play={t.play(t.games[game].name)}
                />
              </li>
            ))}
          </ul>
        </nav>

        <details className="card p-200 lg:max-w-prose">
          <summary className="cursor-pointer text-lg font-bold">{t.howTo}</summary>
          <ul className="mt-150 flex list-disc flex-col gap-100 ps-250 text-sm text-muted">
            {t.rules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </details>
      </main>
      <footer className="mt-auto border-t border-line">
        <div className="mx-auto flex w-full max-w-page flex-col items-center gap-50 px-200 py-300 text-center text-xs text-muted lg:max-w-wide lg:flex-row lg:justify-between lg:text-start">
          <p>{t.footer}</p>
          <a
            href="https://github.com/OmriBarZik/timelinedel"
            target="_blank"
            rel="noreferrer"
            className="underline hover:text-ink"
          >
            {t.github}
            <span className="sr-only"> {t.newTab}</span>
          </a>
        </div>
      </footer>
    </>
  );
}
