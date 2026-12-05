const HINDI_GAME_NAMES: Record<string, string> = {
  disawar: "दिसावर",
  disawer: "दिसावर",
  "shirdi dham": "शिर्डी धाम",
  kaliyar: "कलियर",
  "delhi bazar": "दिल्ली बाज़ार",
  "shri ganesh": "श्री गणेश",
  faridabad: "फरीदाबाद",
  "shakti peeth": "शक्ति पीठ",
  ghaziabad: "गाज़ियाबाद",
  gaziyabad: "गाज़ियाबाद",
  mathura: "मथुरा",
  gali: "गली",
  "sadar bazar": "सदर बाज़ार",
  gwalior: "ग्वालियर",
  "delhi matka": "दिल्ली मटका",
  agra: "आगरा",
  alwar: "अलवर",
  dwarka: "द्वारका",
};

export function hindiGameName(name: string): string {
  return HINDI_GAME_NAMES[name.trim().toLowerCase()] ?? name;
}

const SHORT_GAME_NAMES: Record<string, string> = {
  disawar: "DSWR",
  disawer: "DSWR",
  "shirdi dham": "SHRD",
  kaliyar: "KLYR",
  "delhi bazar": "DLBZ",
  "shri ganesh": "SHGN",
  faridabad: "FRBD",
  "shakti peeth": "SKTP",
  ghaziabad: "GZBD",
  gaziyabad: "GZBD",
  mathura: "MTHR",
  gali: "GALI",
};

export function shortGameName(name: string): string {
  return SHORT_GAME_NAMES[name.trim().toLowerCase()]
    ?? name.replace(/\s+/g, "").slice(0, 4).toUpperCase();
}
