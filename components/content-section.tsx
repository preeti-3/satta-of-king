import type { ReactNode } from "react";

export default function ContentSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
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
