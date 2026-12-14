import type { MetadataRoute } from "next";
import { PALETTE } from "@/shared/display/palette";

/** Lets players add Timelinedel to their phone's home screen, where it opens like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Timelinedel",
    short_name: "Timelinedel",
    description: "Daily timeline games: songs, film posters and memes.",
    // The proxy sends "/" on to the player's language.
    start_url: "/",
    display: "standalone",
    background_color: PALETTE.page,
    theme_color: PALETTE.page,
    icons: [{ src: "/icon", sizes: "64x64", type: "image/png" }],
  };
}
