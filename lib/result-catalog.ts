

const aliases: Record<string, string> = {
  disawar: "disawer", desawar: "disawer", desawer: "disawer",
  ghaziabad: "gaziyabad", "mathura-city": "mathura",
  "sadar-bazaar": "sadar-bazar", "delhi-bazaar": "delhi-bazar",
  gaziabad: "gaziyabad", "shree-ganesh": "shri-ganesh",
  "gwalior-bazar": "gwalior", "dwarka-bazar": "dwarka",
};

export function resultGameKey(name: string): string {
  const key = name.toLowerCase().trim().replace(/[\s_]+/g, "-");
  return aliases[key] ?? key;
}

export function formatResultTime(value: unknown): string {
  const time = String(value ?? "").trim();
  const match = time.match(/^([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/);
  if (!match) return /^(0?[1-9]|1[0-2]):[0-5]\d\s*(AM|PM)$/i.test(time)
    ? time.toUpperCase() : "Time unavailable";
  const hour = Number(match[1]);
  return `${String(hour % 12 || 12).padStart(2, "0")}:${match[2]} ${hour >= 12 ? "PM" : "AM"}`;
}

