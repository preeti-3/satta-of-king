import Link from "next/link";
import type { ReactNode } from "react";
import { boardFeatures, marketShifts, popularMarketCharts } from "@/content/live-results";

const linkClass = "font-bold text-brand-700 underline underline-offset-4 hover:text-brand-950";

function ContentSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-slate-200 pt-7 sm:pt-9">
      <h2 id={id} className="mb-4 font-display text-lg font-extrabold leading-snug text-brand-950 sm:text-xl">
        {title}
      </h2>
      <div className="max-w-[80ch] space-y-4 text-sm leading-7 text-slate-700 sm:text-base sm:leading-8">
        {children}
      </div>
    </section>
  );
}

export function LiveResultsIntro() {
  return (
    <header className="mx-auto max-w-5xl">
      <h1 className="text-balance font-display text-2xl font-bold leading-snug text-brand-950 sm:text-3xl">
        Satta King Live Results Today – All 118+ Markets Fast Update
      </h1>
      <p className="mt-4 max-w-[80ch] text-sm leading-7 text-slate-700 sm:text-base sm:leading-8">
        <strong>SattaOfKing.com</strong> ke is all-market live result board par aap{" "}
        <strong>118+ regional aur daily Satta King markets</strong> ke live updates,
        kal ke declared numbers aur IST timings ek hi searchable table mein check
        kar sakte hain. Agar aap sirf top 12 main markets aur unka monthly record
        dekhna chahte hain, toh hamare{" "}
        <Link href="/" className={linkClass}>Satta King Result Today Homepage</Link>{" "}
        par visit karein.
      </p>
    </header>
  );
}

export function LiveResultsGuide({ today }: { today: string }) {
  const year = today.slice(0, 4);
  const monthLabel = new Intl.DateTimeFormat("en-GB", {
    month: "long", year: "numeric", timeZone: "Asia/Kolkata",
  }).format(new Date(`${today}T12:00:00+05:30`));

  return (
    <div className="mx-auto mt-8 max-w-5xl space-y-8 sm:mt-10 sm:space-y-10">
      <ContentSection id="market-slots" title="Satta King All Markets Result — Morning, Day & Night Slots">
        <p>
          Top result portals ki tarah humne yahan sabhi <strong>118+ markets</strong>{" "}
          ko unke IST schedule ke hisab se divide kiya hai taaki aapko har shift ka{" "}
          <strong>superfast Satta result</strong> turant mil sake:
        </p>
        <ul className="list-disc space-y-3 pl-5 marker:text-brand-700">
          {marketShifts.map(shift => (
            <li key={shift.title}>
              <strong>{shift.title} ({shift.time} IST):</strong> {shift.description}
            </li>
          ))}
        </ul>
      </ContentSection>

      <ContentSection id="board-guide" title="Live Result Board Ka Sahi Use Kaise Karein?">
        <p>Badi directory mein apna market aasani se track karne ke liye is page par kuch khas features diye gaye hain:</p>
        <ul className="list-disc space-y-3 pl-5 marker:text-brand-700">
          {boardFeatures.map(feature => (
            <li key={feature.title}><strong>{feature.title}:</strong> {feature.description}</li>
          ))}
        </ul>
      </ContentSection>

      <ContentSection id="related-records" title="Related Record Charts & Quick Internal Links">
        <p>
          Is live board par sirf kal aur aaj ke numbers dikhaye jaate hain. Agar aap
          kisi specific market ka purana date-wise record dekhna chahte hain, toh
          neeche diye gaye direct links ka istemal karein:
        </p>
        <ul className="list-disc space-y-3 pl-5 marker:text-brand-700">
          <li><strong>Main Dashboard:</strong> <Link href="/" className={linkClass}>Satta King Result Today – 12 Main Markets & Live Chart</Link></li>
          <li><strong>Old Record Archive:</strong> <Link href="/chart" className={linkClass}>Satta King Yearly & Monthly Record Charts (2014–{year})</Link></li>
          <li>
            <strong>Popular Market Charts:</strong>
            <nav aria-label="Popular market record charts" className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {popularMarketCharts.map(market => (
                <Link key={market.key} href={`/chart?market=${market.key}`} className={linkClass}>
                  {market.name} Record Chart
                </Link>
              ))}
            </nav>
          </li>
        </ul>
      </ContentSection>

      <ContentSection id="live-results-faq" title="Satta King All-Market Live Results FAQs">
        <div className="space-y-6">
          <div>
            <h3 className="font-bold text-slate-900">1. Satta King All Markets Result kya hai?</h3>
            <p>Yeh ek centralized live directory hai jahan main markets ke alawa <strong>118+ regional aur local markets</strong> ke kal aur aaj ke declared numbers ek hi jagah time-wise dikhaye jaate hain.</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">2. Is page aur Homepage ke results mein kya antar hai?</h3>
            <p>
              Hamare <Link href="/" className={linkClass}>Satta King Result Today Homepage</Link>{" "}
              par sirf <strong>12 main markets</strong> aur unka{" "}
              <Link href="/#monthly-chart" className={linkClass}>{monthLabel} Monthly Record Chart</Link>{" "}
              dikhaya jata hai. Iske vipreet, is /live-results page par sabhi{" "}
              <strong>118+ markets</strong> ka live status, kal ka result aur instant search filter milta hai.
            </p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">3. Kisi market ke samne &quot;--&quot; (Dash) dikhne ka kya matlab hai?</h3>
            <p><strong>--</strong> ka matlab hai ki us din us specific market ka published result available nahi hai.</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">4. Purane mahino ya saalon ke record charts kahan milenge?</h3>
            <p>
              Is page par sirf <strong>Yesterday</strong> aur <strong>Today</strong> ka live data dikhta hai.
              2014 se {year} tak ke purane date-wise charts dekhne ke liye hamare{" "}
              <Link href="/chart" className={linkClass}>Satta King Record Charts</Link> section par jayein.
            </p>
          </div>
        </div>
      </ContentSection>

      <ContentSection id="live-results-notice" title="Informational Notice & Disclaimer">
        <p>
          <strong>SattaOfKing.com</strong> sirf published results aur IST market
          timings ki jankari dene wala ek independent informational platform hai.
          Hum kisi bhi tarah ki betting, guessing, ya leak numbers ko promote nahi
          karte. Kripya apne rajya ya desh ke kanoon (local laws) ka palan karein.
        </p>
        <Link href="/disclaimer" className={`${linkClass} inline-flex min-h-11 items-center`}>Read full disclaimer</Link>
      </ContentSection>
    </div>
  );
}
