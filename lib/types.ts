export type GameResult = {
  name: string;
  time: string;
  yesterday: string;
  today: string | null;
  featured?: boolean;
};

export type ChartRow = {
  date: string;
  values: string[];
};

export type Review = {
  name: string;
  location: string;
  quote: string;
  rating: number;
};

export type Faq = {
  question: string;
  answer: string;
};

export type MarketDefinition = { key: string; name: string; time: string; showOnHome: boolean };
export type InformationSection = { id: string; title: string; body: string[] };
export type SiteDisclaimer = { title: string; body: string[]; policyLabel: string };

export type HomePageData = {
  resultsUnavailable?: boolean;
  unavailableMarkets?: string[];
  markets: MarketDefinition[];
  sections: InformationSection[];
  disclaimer: SiteDisclaimer;
  khaiwalSchedule: { name: string; time: string }[];
  hero: {
    title: string;
    description: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
    image: string;
  };
  contact: {
    khaiwalName: string;
    paymentNumber: string;
    whatsappNumber: string;
    headline: string;
    paymentOptions: string;
    jodiRate: string;
    harufRate: string;
    note: string;
  };
  updatedAt: string;
  games: GameResult[];
  featuredGames?: GameResult[];
  chartMonthKey: string;
  chartHeaders: string[];
  chartRows: ChartRow[];
  content: {
    title: string;
    body: string[];
  };
  faqs: Faq[];
  reviews: Review[];
};
