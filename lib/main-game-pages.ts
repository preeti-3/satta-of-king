import { MAIN_RESULT_GAMES } from "./game-config";
import { resultGameKey } from "./result-catalog";

const codes = ["sb", "gw", "db", "dm", "sg", "ag", "fb", "al", "gz", "dw", "gl", "ds"] as const;

export const MAIN_GAME_PAGES = MAIN_RESULT_GAMES.map((game, index) => ({
  ...game,
  slug: game.name.toLowerCase().replace(/\s+/g, "-"),
  code: codes[index],
  href: `/${game.name.toLowerCase().replace(/\s+/g, "-")}/satta-result-chart/${codes[index]}`,
}));

export function mainGamePage(name: string) {
  return MAIN_GAME_PAGES.find(game => game.key === resultGameKey(name));
}

export function parseMainGamePage(slug: string, code: string) {
  const game = mainGamePage(slug);
  return game?.code === code ? game : null;
}
