import type { HomePageData } from "@/lib/types";
import { KHAIWAL_SCHEDULE } from "@/lib/khaiwal-chart";
import { ArrowRightIcon, ChartIcon, ClockIcon, CrownIcon } from "./icons";

export default function KhaiwalChart({ contact }: { contact: HomePageData["contact"] }) {
  return (
    <section id="schedule" className="border-y border-brand-200 bg-gradient-to-b from-amber-50 via-paper to-brand-50 py-8 sm:py-12">
      <div className="page-shell">
        <div className="mx-auto max-w-lg overflow-hidden rounded-3xl border border-brand-300 bg-white shadow-xl shadow-brand-900/10">
          <div aria-hidden="true" className="h-1.5 bg-gradient-to-r from-amber-300 via-orange-400 to-amber-300" />
          <header className="bg-gradient-to-br from-brand-900 via-brand-700 to-teal-800 px-4 py-6 text-center text-white sm:px-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/40 bg-white/10 px-3 py-1.5 text-sm font-bold text-amber-100">
              <ClockIcon className="h-4 w-4" /> Khaiwal timings
            </span>
            {contact.headline && <p lang="hi" className="mt-4 text-base font-bold leading-7 text-brand-50">{contact.headline}</p>}
            <div className="mt-3 flex items-center justify-center gap-2">
              <CrownIcon className="h-6 w-6 shrink-0 text-amber-300" />
              <h2 className="min-w-0 break-words font-display text-xl font-extrabold leading-snug sm:text-2xl">{contact.khaiwalName}</h2>
              <CrownIcon className="h-6 w-6 shrink-0 text-amber-300" />
            </div>
          </header>

          <div className="space-y-4 p-3 sm:p-5">
            <div className="overflow-hidden rounded-2xl border border-brand-200">
              <div className="flex items-center justify-between gap-2 border-b border-brand-200 bg-brand-50 px-3 py-3 sm:px-4">
                <h3 className="text-base font-extrabold text-brand-900">Game timings / समय</h3>
                <span className="rounded-full bg-amber-100 px-2.5 py-1 text-sm font-extrabold text-amber-900">IST</span>
              </div>
              {KHAIWAL_SCHEDULE.map((game) => (
                <div key={game.name} className="flex min-h-14 items-center justify-between gap-2 border-b border-brand-100 px-3 py-2.5 even:bg-brand-50/50 last:border-b-0 sm:px-4">
                  <span lang="hi" className="flex min-w-0 items-center gap-2 text-base font-bold text-brand-950">
                    <ClockIcon className="h-4 w-4 shrink-0 text-brand-600" />
                    {game.name}
                  </span>
                  <span className="shrink-0 rounded-lg bg-amber-50 px-2 py-1.5 text-sm font-extrabold tabular-nums text-amber-900 sm:px-3 sm:text-base">{game.time}</span>
                </div>
              ))}
            </div>

            {contact.paymentOptions && (
              <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-center text-sky-950">
                <h3 className="text-base font-extrabold">Payment options</h3>
                <p className="mt-2 break-words text-base font-semibold leading-7">{contact.paymentOptions}</p>
              </div>
            )}

            {(contact.jodiRate || contact.harufRate) && (
              <div className="rounded-2xl border border-orange-200 bg-gradient-to-br from-amber-50 to-orange-50 p-3 sm:p-4">
                <h3 className="mb-3 flex items-center justify-center gap-2 text-base font-extrabold text-orange-950"><ChartIcon className="h-5 w-5 text-orange-700" />Rate list</h3>
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  {contact.jodiRate && <div className="rounded-xl border border-orange-200 bg-white p-3 text-center"><p lang="hi" className="text-base font-bold text-orange-900">जोड़ी रेट</p><p className="mt-2 break-words text-lg font-extrabold tabular-nums text-brand-900">{contact.jodiRate}</p></div>}
                  {contact.harufRate && <div className="rounded-xl border border-orange-200 bg-white p-3 text-center"><p lang="hi" className="text-base font-bold text-orange-900">हरूफ रेट</p><p className="mt-2 break-words text-lg font-extrabold tabular-nums text-brand-900">{contact.harufRate}</p></div>}
                </div>
              </div>
            )}

            {contact.note && <p className="rounded-xl border-l-4 border-amber-400 bg-amber-50 p-3 text-base font-semibold leading-7 text-amber-950"><span className="font-extrabold">NOTE: </span>{contact.note}</p>}

            {(contact.whatsappNumber || contact.paymentNumber) && (
              <div className="space-y-3 text-center">
                {contact.whatsappNumber && (
                  <a className="flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl bg-brand-700 px-3 py-3 font-bold text-white hover:bg-brand-800" href={`https://wa.me/${contact.whatsappNumber.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                    <span className="text-sm text-brand-50">Contact / WhatsApp</span>
                    <span className="break-all text-xl tabular-nums">{contact.whatsappNumber}</span>
                  </a>
                )}
                {contact.paymentNumber && <p className="break-words rounded-xl border border-sky-200 bg-sky-50 p-3 text-base font-bold text-sky-950">Payment number: {contact.paymentNumber}</p>}
              </div>
            )}

            <a href="#results" className="flex min-h-14 items-center justify-center gap-2 rounded-xl border border-amber-400 bg-amber-300 px-3 py-3 text-base font-extrabold text-brand-950 shadow-sm transition-colors hover:bg-amber-400">
              RESULT LINK · परिणाम देखें <ArrowRightIcon className="h-5 w-5 shrink-0" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
