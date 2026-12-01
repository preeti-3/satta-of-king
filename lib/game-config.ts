export const RESULT_GAMES = [
  { key: "disawer", name: "Disawar", time: "04:50 AM" },
  { key: "shirdi-dham", name: "Shirdi Dham", time: "12:55 PM" },
  { key: "kaliyar", name: "Kaliyar", time: "01:55 PM" },
  { key: "delhi-bazar", name: "Delhi Bazar", time: "03:00 PM" },
  { key: "shri-ganesh", name: "Shri Ganesh", time: "04:30 PM" },
  { key: "faridabad", name: "Faridabad", time: "05:45 PM" },
  { key: "shakti-peeth", name: "Shakti Peeth", time: "07:25 PM" },
  { key: "gaziyabad", name: "Ghaziabad", time: "09:00 PM" },
  { key: "mathura", name: "Mathura", time: "10:00 PM" },
  { key: "gali", name: "Gali", time: "11:30 PM" },
] as const;

export const RESULT_GAME_KEYS = RESULT_GAMES.map((game) => game.key);
