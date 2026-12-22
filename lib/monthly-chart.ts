const MAIN_CHART_GAMES = [
  { name: "Disawar", label: "DS", aliases: ["disawar", "disawer", "desawar", "desawer"] },
  { name: "Delhi Bazar", label: "DB", aliases: ["delhi bazar", "delhi bazaar"] },
  { name: "Shri Ganesh", label: "SG", aliases: ["shri ganesh", "shree ganesh"] },
  { name: "Faridabad", label: "FD", aliases: ["faridabad"] },
  { name: "Ghaziabad", label: "GB", aliases: ["ghaziabad", "gaziyabad", "gaziabad"] },
  { name: "Gali", label: "GALI", aliases: ["gali"] },
];

const SECOND_CHART_GAMES = [
  { name: "Sadar Bazar", label: "SDBZ", aliases: ["sadar bazar", "sadar bazaar"] },
  { name: "Gwalior", label: "GWLR", aliases: ["gwalior"] },
  { name: "Delhi Matka", label: "DLMT", aliases: ["delhi matka"] },
  { name: "Agra", label: "AGRA", aliases: ["agra"] },
  { name: "Alwar", label: "ALWR", aliases: ["alwar"] },
  { name: "Dwarka", label: "DWRK", aliases: ["dwarka"] },
];

function getChartColumns(headers: string[], games: typeof MAIN_CHART_GAMES) {
  const normalized = headers.map((header) => header.trim().toLowerCase());
  return games.map((game) => ({
    name: game.name,
    label: game.label,
    index: normalized.findIndex((header) => game.aliases.includes(header)),
  })).filter((column) => column.index >= 0);
}

export function getMainChartColumns(headers: string[]) {
  return getChartColumns(headers, MAIN_CHART_GAMES);
}

export function getSecondChartColumns(headers: string[]) {
  return getChartColumns(headers, SECOND_CHART_GAMES);
}
