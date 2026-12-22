import { istDateKey } from "./result-dates";

export function resolveLiveCopy(text: string, now = new Date()): string {
  const date = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit", month: "long", year: "numeric", timeZone: "Asia/Kolkata",
  }).format(now);
  const year = istDateKey(now).slice(0, 4);
  return text
    .replaceAll("{{date}}", date)
    .replaceAll("{{year}}", year)
    // Refresh previously saved versions of the original introduction as well.
    .replace(/(Super Satta King Result for )\d{1,2} [A-Za-z]+ \d{4}/g, `$1${date}`)
    .replace(/(Satta King Result Today\s*[–—|-]\s*)\d{1,2} [A-Za-z]+ \d{4}/g, `$1${date}`)
    .replace(/\b2014(\s*(?:to|से|–|—|-)\s*)\d{4}/g, `2014$1${year}`);
}

export function getSiteIntro(now = new Date()): string {
  return resolveLiveCopy("Super Satta King Result for {{date}} is updated for sattaking delhi bazar , Shri Ganesh, Faridabad, Ghaziabad, Gali and Disawar. Check daily results and old charts from 2014 to {{year}}.", now);
}

export function getInformationSections(year: number) {
  return [
  {
    "title": "Aaj Ka Satta King Live Result",
    "body": [
      "अगर आप Aaj Ka Satta Result या Satta King Live Result check करना चाहते हैं, तो यहाँ आपको सभी popular markets के latest published results मिलते हैं। हम Sadar Bazar, Gwalior, Delhi Bazar, Delhi Matka, Shri Ganesh, Agra, Faridabad, Alwar, Ghaziabad, Dwarka और Gali जैसे main markets की जानकारी एक ही जगह provide करते हैं।",
      "आप daily results के साथ market timing, कल का result और पुराने charts भी आसानी से check कर सकते हैं।"
    ]
  },
  {
    "title": "What Is Satta King?",
    "body": [
      "Satta King एक popular term है जिसे लोग daily results, market updates और old charts के लिए search करते हैं। SattaOfKing.com एक information website है जहाँ आपको different markets के results और पुराने records एक ही जगह मिलते हैं।",
      "यहाँ हम available result information को simple format में दिखाते हैं, जिससे आप अपने पसंदीदा market का result और पुराना record आसानी से देख सकते हैं।"
    ]
  },
  {
    "title": `Satta King Old Record Charts - 2014 to ${year}`,
    "body": [
      `अगर आप Satta King के पुराने results देखना चाहते हैं, तो हमारा record chart section आपके लिए उपयोगी है। यहाँ आप 2014 से ${year} तक के available yearly और monthly charts check कर सकते हैं।`,
      "Chart में date-wise और year-wise records दिए गए हैं, जिससे पुराने results देखना आसान हो जाता है।",
      "Popular Charts:\n- Satta King Old Record Chart\n- Satta King Monthly Chart\n- Satta King Yearly Chart\n- Delhi Bazar Record\n- Shri Ganesh Record\n- Faridabad Record\n- Ghaziabad Record\n- Gali and Disawar Chart"
    ]
  },
  {
    "title": "Market Records",
    "body": [
      "Market Records: Sadar Bazar • Gwalior • Delhi Bazar • Delhi Matka • Shri Ganesh • Agra • Faridabad • Alwar • Ghaziabad • Dwarka • Gali • Disawar\nयहाँ आपको अलग-अलग markets के daily result updates, market timing और पुराने records मिल सकते हैं।",
      "Sadar Bazar: Sadar Bazar के daily results और पुराने records check करें।",
      "Gwalior: Gwalior market के latest updates और पुराने charts देखें।",
      "Delhi Bazar: Delhi Bazar के daily results और historical records check करें।",
      "Delhi Matka: Delhi Matka market के result updates और पुराने records देखें।",
      "Shri Ganesh: Shri Ganesh market के latest results और old charts देखें।",
      "Agra: Agra market के available results और previous records check करें।",
      "Faridabad: Faridabad result और पुराने record chart की जानकारी यहाँ मिलेगी।",
      "Alwar: Alwar market के daily updates और पुराने charts देखें।",
      "Ghaziabad: Ghaziabad market के published results और पुराने records check करें।",
      "Dwarka: Dwarka market के latest result updates और historical records देखें।",
      "Gali: Gali Satta result और monthly या yearly charts check करें।",
      "Disawar: Disawar result updates और पुराने historical records एक ही जगह check करें।"
    ]
  },
  {
    "title": "Satta King Market Timing",
    "body": [
      "अगर आप अलग-अलग markets का result time जानना चाहते हैं, तो यहाँ दिए गए market time table को check कर सकते हैं। इसमें market name, कल का result और आज का result एक ही जगह दिखाया जाता है।",
      "आप Sadar Bazar, Gwalior, Delhi Bazar, Delhi Matka, Shri Ganesh, Agra, Faridabad, Alwar, Ghaziabad, Dwarka और Gali के result updates देख सकते हैं।"
    ]
  },
  {
    "title": "Common Chart Terms",
    "body": [
      "Satta King charts देखते समय आपको कुछ common words मिलते हैं। आइए इनके आसान meaning समझते हैं।",
      "Jodi (जोड़ी): Jodi का मतलब two-digit number होता है, जो 00 से 99 तक हो सकता है।",
      "Haruf (हरुफ): Haruf traditional result format में single digit के लिए इस्तेमाल होता है।",
      "Record Chart: पुराने results का record, जो date, month और year के हिसाब से arrange होता है।",
      "Monthly Chart: किसी particular month के available daily results का record।"
    ]
  },
  {
    "title": "How to Check Old Record Charts",
    "body": [
      "Satta King का old record chart check करना बहुत आसान है। सबसे पहले अपना market select करें। इसके बाद month या year choose करके पुराने available results देख सकते हैं।",
      "Chart की मदद से आप:\n- Date-wise पुराने results check कर सकते हैं।\n- Monthly result records देख सकते हैं।\n- Yearly charts explore कर सकते हैं।\n- अलग-अलग markets के पुराने records देख सकते हैं।\nध्यान रखें, पुराने results future numbers की guarantee नहीं देते।"
    ]
  }
];
}

export const informationFaqs = [
  {
    "question": "Aaj Ka Satta King Result कहाँ मिलेगा?",
    "answer": "आप SattaOfKing.com पर Sadar Bazar, Gwalior, Delhi Bazar, Delhi Matka, Shri Ganesh, Agra, Faridabad, Alwar, Ghaziabad, Dwarka और Gali के available daily results check कर सकते हैं।"
  },
  {
    "question": "Satta King Result Today क्या होता है?",
    "answer": "Satta King Result Today का मतलब अलग-अलग markets के latest published results से है। आप हमारी website पर available updates देख सकते हैं।"
  },
  {
    "question": "Satta King का old chart कहाँ मिलेगा?",
    "answer": "आप हमारे Satta King Chart section में available monthly और yearly पुराने records check कर सकते हैं।"
  },
  {
    "question": "Aaj Ka Disawar Result कैसे check करें?",
    "answer": "Disawar result page पर जाकर आप latest published Disawar result और पुराने charts देख सकते हैं।"
  },
  {
    "question": "Delhi Bazar और Shri Ganesh का result कहाँ मिलेगा?",
    "answer": "आप website के respective market pages पर Delhi Bazar और Shri Ganesh के results और पुराने records check कर सकते हैं।"
  },
  {
    "question": "Satta King Monthly Chart क्या होता है?",
    "answer": "Monthly chart में किसी एक महीने के available daily results date-wise दिए होते हैं।"
  },
  {
    "question": "Market Timing कहाँ check कर सकते हैं?",
    "answer": "आप SattaOfKing.com पर market time table में अलग-अलग markets की available timing देख सकते हैं।"
  },
  {
    "question": "क्या SattaOfKing.com guaranteed winning number देता है?",
    "answer": "नहीं, website केवल result information और पुराने record charts provide करती है। हम किसी भी winning number या future result की guarantee नहीं देते।"
  }
];

