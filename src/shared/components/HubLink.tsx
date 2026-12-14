import Link from "next/link";

/** The round button in every game's header that goes back to Timelinedel's home page. */
export function HubLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="flex size-400 shrink-0 items-center justify-center rounded-full border border-line text-muted transition hover:text-ink"
    >
      <svg
        viewBox="0 0 24 24"
        className="size-200"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        aria-hidden
      >
        <rect x="4" y="4" width="6" height="6" rx="1" />
        <rect x="14" y="4" width="6" height="6" rx="1" />
        <rect x="4" y="14" width="6" height="6" rx="1" />
        <rect x="14" y="14" width="6" height="6" rx="1" />
      </svg>
    </Link>
  );
}
