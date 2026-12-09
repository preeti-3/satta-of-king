export const MAIN_RESULT_GAMES = [
  { key: "sadar-bazar", name: "Sadar Bazar", time: "01:40 PM" },
  { key: "gwalior", name: "Gwalior", time: "02:40 PM" },
  { key: "delhi-bazar", name: "Delhi Bazar", time: "03:10 PM" },
  { key: "delhi-matka", name: "Delhi Matka", time: "03:40 PM" },
  { key: "shri-ganesh", name: "Shri Ganesh", time: "04:40 PM" },
  { key: "agra", name: "Agra", time: "05:30 PM" },
  { key: "faridabad", name: "Faridabad", time: "06:10 PM" },
  { key: "alwar", name: "Alwar", time: "07:30 PM" },
  { key: "gaziyabad", name: "Ghaziabad", time: "09:30 PM" },
  { key: "dwarka", name: "Dwarka", time: "10:35 PM" },
  { key: "gali", name: "Gali", time: "11:30 PM" },
] as const;

export const OTHER_RESULT_GAMES = [
  { key: "disawer", name: "Disawar", time: "05:10 AM" },
  { key: "shirdi-dham", name: "Shirdi Dham", time: "12:55 PM" },
  { key: "kaliyar", name: "Kaliyar", time: "01:55 PM" },
  { key: "shakti-peeth", name: "Shakti Peeth", time: "07:25 PM" },
  { key: "mathura", name: "Mathura", time: "10:00 PM" },
] as const;

export const RESULT_GAMES = [...MAIN_RESULT_GAMES, ...OTHER_RESULT_GAMES];

export const LUCKY_GAME_KEYS = new Set(["shirdi-dham", "kaliyar", "shakti-peeth", "mathura"]);
