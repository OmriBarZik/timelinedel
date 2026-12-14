"use client";

import { CloseButton } from "@/games/memeler/components/meme/CloseButton";
import { ExternalLink } from "@/games/memeler/components/site/ExternalLink";
import { useI18n } from "@/games/memeler/i18n/I18nProvider";
import { type Meme, memeTitle, memeUrl } from "@/games/memeler/lib/catalog/memes";
import { closeMemeDetails } from "@/games/memeler/lib/display/memeDetails";

/** What the details sheet shows: the meme, its name, its year and Know Your Meme's summary. */
export function MemeDetailsBody({ meme }: { meme: Meme }) {
  const { lang, t } = useI18n();
  const title = memeTitle(meme, lang);
  // On Hebrew pages, the original name too.
  const original = title === meme.title ? null : meme.title;

  return (
    <article className="flex flex-col gap-200 p-200">
      <header className="flex items-start gap-200">
        {/* Hot-linked from Know Your Meme's CDN, which serves its own sizes: next/image can't help. */}
        {/* oxlint-disable-next-line nextjs/no-img-element */}
        <img
          src={meme.picture}
          alt={t.info.memePictureAlt(title)}
          referrerPolicy="no-referrer"
          className="sheet-picture"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-50">
          <h2 dir="auto" className="text-start text-xl font-black text-balance">
            {title}
          </h2>
          {original ? (
            <p dir="auto" className="text-start text-sm text-muted">
              {original}
            </p>
          ) : null}
          <p className="text-sm font-bold text-secondary-bright">{t.info.released(meme.year)}</p>
        </div>
        <CloseButton onClose={closeMemeDetails} className="flex-none" />
      </header>

      <figure className="flex flex-col gap-50">
        <blockquote lang="en" dir="ltr" className="text-start text-sm leading-300">
          {meme.about}
        </blockquote>
        <figcaption className="text-xs text-muted">{t.info.source}</figcaption>
      </figure>

      <ExternalLink
        href={memeUrl(meme)}
        className="self-start text-sm font-bold underline decoration-dotted underline-offset-4 hover:text-secondary-bright"
      >
        {t.info.kym}
      </ExternalLink>
    </article>
  );
}
