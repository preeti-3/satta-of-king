const MAIN_CHART_GAMES = [
  { name: "Disawar", label: "DS", aliases: ["disawar", "disawer", "desawar", "desawer"] },
  { name: "Delhi Bazar", label: "DB", aliases: ["delhi bazar", "delhi bazaar"] },
  { name: "Shri Ganesh", label: "SG", aliases: ["shri ganesh", "shree ganesh"] },
  { name: "Faridabad", label: "FD", aliases: ["faridabad"] },
  { name: "Ghaziabad", label: "GB", aliases: ["ghaziabad", "gaziyabad", "gaziabad"] },
  { name: "Gali", label: "GALI", aliases: ["gali"] },
];

export function getMainChartColumns(headers: string[]) {
  const normalized = headers.map((header) => header.trim().toLowerCase());
  return MAIN_CHART_GAMES.map((game) => ({
    name: game.name,
    label: game.label,
    index: normalized.findIndex((header) => game.aliases.includes(header)),
  })).filter((column) => column.index >= 0);
}

const OTHER_GAME_LABELS: Record<string, string> = {
  "sadar bazar": "SDBZ", "sadar bazaar": "SDBZ", gwalior: "GWLR",
  "delhi matka": "DLMT", agra: "AGRA", alwar: "ALWR", dwarka: "DWRK",
  "shirdi dham": "SHRD", kaliyar: "KLYR", "shakti peeth": "SKTP", mathura: "MTHR",
};

export function getRemainingChartColumns(headers: string[]) {
  const main = new Set(getMainChartColumns(headers).map((column) => column.index));
  return headers.map((name, index) => ({
    name,
    index,
    label: OTHER_GAME_LABELS[name.trim().toLowerCase()] ?? name.replace(/\s+/g, "").slice(0, 4).toUpperCase(),
  })).filter((column) => !main.has(column.index));
}
