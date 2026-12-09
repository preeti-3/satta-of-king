import type { HomePageData } from "./types";
import { informationFaqs, getInformationSections, getSiteIntro } from "./site-copy";
import { istDateKey, visibleChartDays } from "./result-dates";
import { RESULT_GAMES, MAIN_RESULT_GAMES } from "./game-config";
import { KHAIWAL_SCHEDULE } from "./khaiwal-chart";

export function getDefaultHomePageData(now = new Date()): HomePageData {
  const chartHeaders = RESULT_GAMES.map(game => game.name);
  const today = istDateKey(now);
  const month = today.slice(0, 7);
  const informationSections = getInformationSections(Number(today.slice(0, 4)));
  return {
  markets: RESULT_GAMES.map(game => ({ ...game, showOnHome: MAIN_RESULT_GAMES.some(main => main.key === game.key) })),
  sections: informationSections.slice(1).map((section, index) => ({
    ...section, id: ["about", "old-records", "market-records", "market-timing", "chart-terms", "chart-guide"][index],
  })),
  disclaimer: {
    title: "DISCLAIMER – डिस्क्लेमर",
    body: [
      "SattaOfKing.com is an information website only. We do not run, host or take part in any gambling activity, and nothing on this site is an invitation to play. The data shown here is published result information and historical records. Satta may be banned or illegal in your country or state, so please follow the law where you live. Any gain or loss is your own responsibility.",
      "यह वेबसाइट केवल जानकारी और पुराने रिकॉर्ड देखने के लिए बनाई गई है। SattaOfKing.com किसी भी जुए की गतिविधि में शामिल नहीं है और न ही किसी को खेलने के लिए कहती है। यहाँ दिखाया गया डेटा सिर्फ जानकारी के लिए है। आपके राज्य या देश में सट्टा गैरकानूनी हो सकता है, इसलिए अपने यहाँ के कानून का पालन करें। किसी भी लाभ या हानि की जिम्मेदारी आपकी अपनी होगी।",
    ],
    policyLabel: "Read full policy: Disclaimer Page",
  },
  khaiwalSchedule: KHAIWAL_SCHEDULE.map(game => ({ ...game })),
  hero: {
    title: "Satta King Result Today | Shri Ganesh Live Satta Result | SattaofKing.Com",
    description:
      getSiteIntro(now),
  },
  seo: {
    title: "Satta King Result Today | Shri Ganesh Live Satta Result SattaofKing.Com",
    description: "Daily game results, timings and historical charts at Satta of King.",
    keywords: "satta of king, daily results, historical charts",
    image: "",
  },
  contact: {
    khaiwalName: "DEVA BHAI KHAIWAL",
    paymentNumber: "",
    whatsappNumber: "+91 97298 97208",
    headline: "सीधे सट्टा कंपनी का No1 खाईवाल",
    paymentOptions: "PAYTM / BANK TRANSFER / PHONE PAY / GOOGLE PAY",
    jodiRate: "10 — 960",
    harufRate: "100 — 960",
    note: "KHAIWAL BI APNA PARCHA COMMISSION PE BEJ SKTE HH",
  },
  updatedAt: "No results published yet",
  games: RESULT_GAMES.map((game, index) => ({ name: game.name, time: game.time, yesterday: "--", today: null, featured: index < 6 })),
  chartMonthKey: month,
  chartHeaders,
  chartRows: Array.from({ length: visibleChartDays(month, today) }, (_, index) => ({
    date: `${String(index + 1).padStart(2, "0")}-${month.slice(5)}`,
    values: chartHeaders.map(() => "--"),
  })),
  content: {
    title: informationSections[0].title,
    body: [
      ...informationSections[0].body,
    ],
  },
  faqs: informationFaqs,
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
}
