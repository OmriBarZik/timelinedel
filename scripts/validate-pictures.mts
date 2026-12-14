#!/usr/bin/env node
/**
 * Checks every meme in src/data/memes.json:
 * - its picture still loads from Know Your Meme's CDN, as an image;
 * - its Know Your Meme page still exists, for the details sheet's link.
 *
 * Usage: pnpm validate-pictures          (all memes)
 *        pnpm validate-pictures --quiet  (only problems)
 *
 * Runs as TypeScript directly (Node strips the types). Needs access to knowyourmeme.com and
 * i.kym-cdn.com.
 */
import { readFile } from "node:fs/promises";

type Meme = {
  id: string;
  title: string;
  year: number;
  kym: string;
  picture: string;
};

const quiet = process.argv.includes("--quiet");
const memes = JSON.parse(
  await readFile(new URL("../src/games/memeler/data/memes.json", import.meta.url), "utf8"),
) as Meme[];

// Say who we are, like a polite automated client.
const headers = { "user-agent": "MemelerPictureCheck/1.0 (open-source game)" };
const problems: { meme: Meme; reason: string }[] = [];
const CONCURRENCY = 2;
let index = 0;

const describe = (meme: Meme) => `${meme.id}  ${meme.title} (${meme.year})`;

/** Why a URL fails, or null when it answers with the right kind of content. */
async function failure(url: string, kind: "image" | "page"): Promise<string | null> {
  const res = await fetch(url, { headers });
  if (!res.ok) {
    return `${kind} HTTP ${res.status}`;
  }
  const type = res.headers.get("content-type") ?? "";
  await res.body?.cancel();
  return kind === "image" && !type.startsWith("image/") ? `picture is ${type}` : null;
}

async function check(meme: Meme): Promise<void> {
  try {
    const reasons = await Promise.all([
      failure(meme.picture, "image"),
      failure(`https://knowyourmeme.com/memes/${meme.kym}`, "page"),
    ]);
    const reason = reasons.filter(Boolean).join(", ");
    if (reason) {
      problems.push({ meme, reason });
      console.log(`❌ ${describe(meme)}  (${reason})`);
    } else if (!quiet) {
      console.log(`✅ ${describe(meme)}`);
    }
  } catch (err) {
    problems.push({ meme, reason: String(err) });
    console.log(`⚠️  ${describe(meme)}  (${String(err)})`);
  }
}

// A small pool of workers, each checking one meme at a time.
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    for (let meme = memes[index++]; meme; meme = memes[index++]) {
      // Sequential within a worker on purpose: CONCURRENCY limits parallel requests.
      // oxlint-disable-next-line no-await-in-loop
      await check(meme);
    }
  }),
);

console.log(`\n${memes.length - problems.length}/${memes.length} memes OK.`);
if (problems.length > 0) {
  process.exit(1);
}
