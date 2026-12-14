import "@/app/globals.css";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { closeMemeDetails } from "@/games/memeler/lib/display/memeDetails";
import { installFakeAnalytics } from "@/games/memeler/test/fakes/fakeAnalytics";
import { installFakePictures } from "@/games/memeler/test/fakes/fakePictures";

/** Fix "today" and start every test with an empty save, local pictures and a fresh GA. */
export function setupGameTests(now = "2026-11-01T10:00:00") {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(now));
    window.localStorage.clear();
    installFakeAnalytics();
    installFakePictures();
  });
  afterEach(() => {
    cleanup();
    closeMemeDetails();
    vi.useRealTimers();
    delete window.gtag;
  });
}
