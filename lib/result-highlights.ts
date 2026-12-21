import type { GameResult } from "./types";

import { MAIN_RESULT_GAMES } from "./game-config";

function scheduledMinutes(time: string): number {
  const match = time.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  return (Number(match[1]) % 12 + (match[3].toUpperCase() === "PM" ? 12 : 0)) * 60 + Number(match[2]);
}

// Keep feed-only markets out of the main hero.
export function getHeroGames(games: GameResult[], now: Date) {
  const names = new Set<string>(MAIN_RESULT_GAMES.map(game => game.name.toLowerCase()));
  const main = games.filter(game => names.has(game.name.trim().toLowerCase()));
  const latestFirst = [...main].sort((a, b) => scheduledMinutes(b.time) - scheduledMinutes(a.time));
  const published = latestFirst.filter(game => isPublishedResult(game.today));
  const previous = latestFirst.filter(game => !isPublishedResult(game.today) && isPublishedResult(game.yesterday));
  const waiting = main.filter(game => !isPublishedResult(game.today) && !isPublishedResult(game.yesterday));
  return {
    current: [...published, ...previous, ...waiting].slice(0, 1).map(game => ({
      game,
      previousDay: !isPublishedResult(game.today) && isPublishedResult(game.yesterday),
      result: isPublishedResult(game.today) ? game.today : isPublishedResult(game.yesterday) ? game.yesterday : null,
    })),
    upcoming: getUpcomingGames(main, now).slice(0, 2),
  };
}

export function isPublishedResult(value: string | null | undefined): boolean {
  const normalized = String(value ?? "").trim().toLowerCase();
  return Boolean(normalized) && !["--", "xx", "waiting", "pending"].includes(normalized);
}

export function getUpcomingGames(games: GameResult[], now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const minutes = Number(parts.find(part => part.type === "hour")?.value ?? 0) * 60
    + Number(parts.find(part => part.type === "minute")?.value ?? 0);
  const latestPublished = Math.max(-1, ...games.filter(game => isPublishedResult(game.today)).map(game => scheduledMinutes(game.time)));
  return games.map(game => {
    const scheduled = scheduledMinutes(game.time);
    // An overdue, unpublished game remains next until its result arrives.
    const tomorrow = isPublishedResult(game.today)
      || (scheduled <= minutes && (latestPublished < 0 || scheduled <= latestPublished));
    return { game, tomorrow, minutesUntil: scheduled - minutes + (tomorrow ? 1440 : 0) };
  }).sort((a, b) => a.minutesUntil - b.minutesUntil).slice(0, 3);
}

// Keep a published result visible while the next scheduled game is waiting.
export function getFeaturedResult(games: GameResult[], now: Date): GameResult | null {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(now);
  const part = (name: string) => Number(parts.find(item => item.type === name)?.value ?? 0);
  const minutes = part("hour") * 60 + part("minute");
  const ordered = [...games].sort((a, b) => scheduledMinutes(a.time) - scheduledMinutes(b.time));
  return [...ordered].reverse().find(game => scheduledMinutes(game.time) <= minutes && isPublishedResult(game.today))
    ?? [...ordered].reverse().find(game => isPublishedResult(game.today))
    ?? (() => {
      const previous = [...ordered].reverse().find(game => isPublishedResult(game.yesterday));
      return previous ? { ...previous, today: previous.yesterday } : null;
    })()
    ?? null;
}
