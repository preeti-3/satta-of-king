import Link from "next/link";
import ContentSection from "./content-section";
import { popularMarketCharts } from "@/content/market-charts";
import { mainGamePage } from "@/lib/main-game-pages";

const linkClass = "font-bold text-brand-700 underline underline-offset-4 hover:text-brand-950";

export function ChartReadingGuide({ firstYear, currentYear }: { firstYear: number; currentYear: number }) {
  return (
    <div className="my-8 sm:my-10">
      <ContentSection id="guide-title" title="How to Filter & Read Old Satta King Record Charts">
        <p>Is archive tool ko purane results dhoondhne ke liye bahut aasan banaya gaya hai:</p>
        <ol className="list-decimal space-y-3 pl-5 marker:font-bold marker:text-brand-700">
          <li><strong>Step 1 – Year & Month Chunein:</strong> Upar diye gaye dropdown se <strong>{firstYear} se {currentYear}</strong> ke beech koi bhi saal aur mahina select karein.</li>
          <li><strong>Step 2 – Single Market Ya All Markets:</strong> Agar aap sirf ek game (jaise <em>Disawar, Gali, Shri Ganesh,</em> ya <em>Delhi Bazar</em>) ka data dekhna chahte hain, toh use select karein, ya <strong>Main Markets / All Markets</strong> chunein.</li>
          <li><strong>Step 3 – Table Structure Samjhein:</strong> Har row ek calendar date (01 se 31) dikhati hai aur har column us market ka published two-digit result dikhata hai. Kisi box mein <strong>--</strong> likhe hone ka matlab hai ki us tareekh ka data available nahi hai.</li>
        </ol>
      </ContentSection>
    </div>
  );
}

export function ChartArchiveDetails({ firstYear, currentYear, monthLabel }: {
  firstYear: number;
  currentYear: number;
  monthLabel: string;
}) {
  return (
    <div className="mt-8 space-y-8 sm:mt-10 sm:space-y-10">
      <ContentSection id="chart-quick-links" title="Popular Market Charts & Quick Navigation">
        <p>Purane historical records ke saath-saath aap hamare doosre मुख्य pages aur market-specific charts par bhi seedhe ja sakte hain:</p>
        <ul className="list-disc space-y-3 pl-5 marker:text-brand-700">
          <li><strong>Today&apos;s Main Dashboard:</strong> <Link href="/" className={linkClass}>Satta King Result Today – 12 Main Markets & Timings</Link></li>
          <li><strong>Live All-Market Board:</strong> <Link href="/live-results" className={linkClass}>Satta King Live Results – All 118+ Games Fast Update</Link></li>
          <li>
            <strong>Dedicated Market Archives:</strong>
            <nav aria-label="Popular market archives" className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              {popularMarketCharts.map(market => (
                <Link key={market.key} href={mainGamePage(market.key)?.href ?? `/chart?market=${market.key}`} className={linkClass}>{market.name} Record Chart</Link>
              ))}
            </nav>
          </li>
        </ul>
      </ContentSection>

      <ContentSection id="chart-faq" title="Satta King Record Chart FAQs">
        <div className="space-y-6">
          <div>
            <h3 className="font-bold text-slate-900">1. Is page par kitne saalon ka purana Satta King chart available hai?</h3>
            <p>Is archive page par aap <strong>{firstYear} se lekar {currentYear}</strong> tak ke <strong>{currentYear - firstYear + 1} saalon</strong> ke available monthly aur yearly record charts date-wise check kar sakte hain.</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">2. Monthly Chart aur Yearly Chart mein kya farq hai?</h3>
            <p><strong>Monthly Chart</strong> mein kisi ek mahine (jaise {monthLabel}) ke kai markets ke results ek saath dikhte hain, jabki <strong>Yearly Chart</strong> mein kisi ek market (jaise Disawar {currentYear - 1}) ke January se December tak ke poore 12 mahino ka record ek hi table mein milta hai.</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">3. Kya main Shri Ganesh, Sadar Bazar aur Delhi Bazar ke purane charts bhi dekh sakta hoon?</h3>
            <p>Haan, upar diye gaye <strong>Market / बाज़ार</strong> filter mein jakar aap <em>Disawar, Gali, Faridabad, Ghaziabad</em> ke alawa <em>Shri Ganesh, Delhi Bazar, Sadar Bazar, Gwalior, Agra, Alwar, Dwarka,</em> aur <em>Delhi Matka</em> ka record bhi nikal sakte hain.</p>
          </div>
          <div>
            <h3 className="font-bold text-slate-900">4. Purane record charts kis kaam aate hain?</h3>
            <p>Historical charts ka upyog sirf pichli tareekhon ke declared numbers aur market patterns ka record verify karne ke liye kiya jata hai. Purane numbers aane wale kisi bhi result ki guarantee nahi dete.</p>
          </div>
        </div>
      </ContentSection>
    </div>
  );
}
