import type { HomePageData } from "@/lib/types";
import { ClockIcon, CrownIcon } from "./icons";

export default function KhaiwalChart({ contact, schedule }: { contact: HomePageData["contact"]; schedule: HomePageData["khaiwalSchedule"] }) {
  const title = (
    <span className="flex items-center justify-center gap-1.5 text-center text-base font-extrabold uppercase leading-6 text-slate-800 sm:text-lg">
      <CrownIcon className="h-4 w-4 shrink-0" />
      <span className="min-w-0 break-words">{contact.khaiwalName}</span>
      <CrownIcon className="h-4 w-4 shrink-0" />
    </span>
  );

  return (
    <section id="schedule" className="py-4 sm:py-6">
      <div className="page-shell">
        <div className="mx-auto w-full max-w-[388px] rounded-lg border-2 border-amber-500 bg-gradient-to-b from-[#ffdf00] via-[#fff09a] to-[#fffef2] px-3 pb-3 pt-2 text-slate-800">
          <header>
            {contact.headline && <p lang="hi" className="text-center text-sm font-semibold leading-5">{contact.headline}</p>}
            <h2>{title}</h2>
          </header>

          <div className="mx-auto my-2 max-w-[280px]" aria-label="Khaiwal game timings in IST">
            {schedule.map((game) => (
              <div key={game.name} className="flex min-h-7 items-baseline gap-1 text-base font-bold leading-7">
                <ClockIcon className="h-3 w-3 shrink-0 self-center text-pink-500" />
                <span lang="hi" className="shrink-0">{game.name}</span>
                <span aria-hidden="true" className="min-w-1 flex-1 border-b border-dashed border-slate-700" />
                <span className="shrink-0 tabular-nums">{game.time.replace(/^0/, "").toLowerCase()}</span>
              </div>
            ))}
          </div>
          <div aria-hidden="true">{title}</div>

          {contact.whatsappNumber && (
            <div className="mt-3 text-center">
              <p lang="hi" className="text-lg font-bold leading-6 text-blue-600">संपर्क करने के लिए नीचे लिंक पर क्लिक करें</p>
              <a className="relative mx-auto mt-3 flex min-h-12 w-fit min-w-[190px] items-center justify-center rounded-full bg-[#00c928] py-1.5 pl-14 pr-6 text-center shadow-sm hover:bg-green-600 focus-visible:outline-blue-700" href={`https://wa.me/${contact.whatsappNumber.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                <span className="absolute -left-1 grid h-14 w-14 place-items-center rounded-full border-4 border-white bg-[#00c928] shadow-sm">
                  <svg viewBox="0 0 24 24" className="h-9 w-9 text-white" fill="none" aria-hidden="true">
                    <path d="M20 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20.5l1.4-4.6A8.5 8.5 0 1 1 20 11.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                    <path d="M8 7.5c-.7.8-.3 2.9 1.6 4.8 1.9 1.9 4 2.3 4.8 1.6l.9-1.1-2-1.1-.8.7c-.9-.3-2-1.4-2.3-2.3l.7-.8-1.1-2L8 7.5Z" fill="currentColor" />
                  </svg>
                </span>
                <span className="text-sm font-extrabold leading-4"><span className="block text-black">WhatsApp</span><span className="block text-white">{contact.whatsappNumber}</span></span>
              </a>
            </div>
          )}


        </div>
      </div>
    </section>
  );
}
