import type { HomePageData } from "./types";

const games = [
  ["Disawar", "05:10 AM", "85", "57"],
  ["Sadar Bazar", "01:40 PM", "49", null],
  ["Gwalior", "02:40 PM", "17", null],
  ["Delhi Bazar", "03:10 PM", "73", null],
  ["Delhi Matka", "03:40 PM", "45", null],
  ["Shri Ganesh", "04:40 PM", "08", null],
  ["Agra", "05:30 PM", "37", null],
  ["Faridabad", "06:10 PM", "57", null],
  ["Alwar", "07:30 PM", "79", null],
  ["Gaziyabad", "09:30 PM", "85", null],
  ["Dwarka", "10:35 PM", "11", null],
  ["Gali", "11:30 PM", "81", null],
] as const;

const chartHeaders = [
  "Disawar",
  "Sadar Bazar",
  "Gwalior",
  "Delhi Bazar",
  "Delhi Matka",
  "Shri Ganesh",
  "Agra",
  "Faridabad",
];

const chartRows = Array.from({ length: 16 }, (_, index) => ({
  date: `${String(index + 1).padStart(2, "0")}-11`,
  values: chartHeaders.map((_, column) => {
    if (index === 15 && column > 0) return "--";
    return String((index * 17 + column * 23 + 31) % 100).padStart(2, "0");
  }),
}));

export const defaultHomePageData: HomePageData = {
  hero: {
    title: "Fast Satta King Results & Monthly Charts",
    description:
      "Check today’s game results, yesterday’s numbers, scheduled timings and monthly records in one simple, mobile-friendly place.",
  },
  seo: {
    title: "Satta of King — Results & Historical Charts",
    description: "Daily game results, timings and historical charts at Satta of King.",
    keywords: "satta of king, daily results, historical charts",
    image: "",
  },
  contact: {
    khaiwalName: "DEVA BHAI KHAIWAL",
    paymentNumber: "",
    whatsappNumber: "",
    headline: "सीधे सट्टा कंपनी का No1 खाईवाल",
    paymentOptions: "PAYTM / BANK TRANSFER / PHONE PAY / GOOGLE PAY",
    jodiRate: "10 — 960",
    harufRate: "100 — 960",
    note: "KHAIWAL BI APNA PARCHA COMMISSION PE BEJ SKTE HH",
  },
  updatedAt: "16 Nov 2026, 10:05 AM",
  games: games.map(([name, time, yesterday, today], index) => ({
    name,
    time,
    yesterday,
    today,
    featured: index < 6,
  })),
  chartMonthKey: "2026-11",
  chartHeaders,
  chartRows,
  content: {
    title: "A simpler way to follow daily result charts",
    body: [
      "Satta of King brings daily result information, market timings and historical records into one clean dashboard. Each result is arranged by game and time so you can find the update you need without sorting through clutter.",
      "Historical charts are organized month by month for quick comparison. The information shown here is for reference and record-keeping only; this website does not accept wagers or guarantee future outcomes.",
    ],
  },
  faqs: [
    {
      question: "How often are results updated?",
      answer:
        "The dashboard can be synchronized throughout the day. Each game keeps its normal result time and the latest successful sync is shown near the results heading.",
    },
    {
      question: "Can I view older result charts?",
      answer:
        "Yes. Use the month controls above the chart to move through available history. More months can be loaded from MongoDB as records are added.",
    },
    {
      question: "Does this website offer betting or predictions?",
      answer:
        "No. The site is an information and historical-record portal only. It does not accept wagers, sell predictions or promise winning numbers.",
    },
    {
      question: "Why does a result show ‘Waiting’?",
      answer:
        "Waiting means the scheduled result has not been published or synchronized yet. The value changes automatically after a successful update.",
    },
  ],
  reviews: [
    {
      name: "Rohit K.",
      location: "Delhi",
      quote: "The timings and latest numbers are much easier to scan on mobile.",
      rating: 5,
    },
    {
      name: "Aman S.",
      location: "Faridabad",
      quote: "A clean chart layout without the usual clutter. The monthly view is useful.",
      rating: 5,
    },
    {
      name: "Vikas M.",
      location: "Ghaziabad",
      quote: "I can find yesterday and today together, which saves a lot of time.",
      rating: 4,
    },
  ],
};
