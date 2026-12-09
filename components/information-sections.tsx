import styles from "./information-sections.module.css";
import Link from "next/link";
import type { HomePageData } from "@/lib/types";
import { resultGameKey } from "@/lib/result-catalog";
import FormattedCopy from "./formatted-copy";

function ChartCopy({ text }: { text: string }) {
  const lines = text.split("\n");
  if (!lines.some((line) => line.startsWith("- ")))
    return (
      <p>
        <FormattedCopy text={text} />
      </p>
    );
  const items = lines
    .filter((line) => line.startsWith("- "))
    .map((line) => line.slice(2));
  const popular = lines[0] === "Popular Charts:";
  return (
    <div>
      <p className="font-bold text-slate-800">
        <FormattedCopy text={lines[0]} />
      </p>
      {popular ? (
        <nav aria-label="Popular charts" className={styles.popularLinks}>
          {items.map((label) => {
            const name = [
              "Delhi Bazar",
              "Shri Ganesh",
              "Faridabad",
              "Ghaziabad",
            ].find((name) => label.includes(name));
            const market = name
              ? resultGameKey(name)
              : label.includes("Gali")
                ? "gali"
                : "main";
            return (
              <Link key={label} href={`/chart?market=${market}`}>
                {label}
                <span aria-hidden="true">↗</span>
              </Link>
            );
          })}
        </nav>
      ) : (
        <ul className={styles.guideList}>
          {items.map((item) => (
            <li key={item}>
              <FormattedCopy text={item} />
            </li>
          ))}
        </ul>
      )}
      {lines
        .slice(1)
        .filter((line) => line && !line.startsWith("- "))
        .map((line) => (
          <p className={styles.guideNote} key={line}>
            <FormattedCopy text={line} />
          </p>
        ))}
    </div>
  );
}

export default function InformationSections({ data }: { data: HomePageData }) {
  const informationSections = data.sections;
  const records = informationSections.find(
    (section) => section.id === "market-records",
  );
  const timing = informationSections.find(
    (section) => section.id === "market-timing",
  );
  const articles = informationSections
    .filter((section) => section !== records && section !== timing);
  return (
    <section className={styles.root}>
      <aside
        id="disclaimer"
        className={styles.disclaimer}
        aria-labelledby="important-disclaimer"
      >
        <div className="page-shell">
          <h2 id="important-disclaimer">{data.disclaimer.title}</h2>
          {data.disclaimer.body.map(paragraph => <p key={paragraph}><FormattedCopy text={paragraph} /></p>)}
          <Link href="/disclaimer" className={styles.policyLink}>
            {data.disclaimer.policyLabel}
          </Link>
        </div>
      </aside>
      <div className={`page-shell ${styles.content}`}>
        <article className={styles.panel}>
          <div className={styles.heading}>
            <h2>{data.content.title}</h2>
          </div>
          <div className={styles.copy}>
            {data.content.body.map((paragraph) => (
              <p key={paragraph}>
                <FormattedCopy text={paragraph} />
              </p>
            ))}
          </div>
          <nav aria-label="Chart quick links" className={styles.quickLinks}>
            <strong>Quick Links:</strong>
            {[
              "Satta King Chart",
              "Delhi Bazar Record",
              "Faridabad Chart",
              "Gali Chart",
              "Disawar Chart",
            ].map((label) => (
              <Link
                key={label}
                href={
                  label === "Satta King Chart"
                    ? "/chart"
                    : `/chart?market=${resultGameKey(label.replace(/ (Record|Chart)$/, ""))}`
                }
              >
                {label}
              </Link>
            ))}
          </nav>
        </article>

        {records && <article id="market-records" className={styles.panel}>
          <div className={styles.heading}>
            <h2>{records.title}</h2>
          </div>
          <div className={styles.copy}>
            <p>
              <FormattedCopy
                text={(records.body[0] ?? "").split("\n").slice(1).join("\n") || records.body[0] || ""}
              />
            </p>
          </div>
          <div className={styles.markets}>
            {records.body.slice(1).map((paragraph) => {
              const [name, ...description] = paragraph.split(": ");
              const fullDescription = description.join(": ");
              const detail = fullDescription.startsWith(name) ? fullDescription.slice(name.length).trimStart() : fullDescription;
              return (
                <div className={styles.marketRow} key={name}>
                  <Link href={`/chart?market=${resultGameKey(name)}`}>
                    <strong>{name}</strong>
                    <span aria-hidden="true">↗</span>
                  </Link>
                  <p>
                    <FormattedCopy text={detail} />
                  </p>
                </div>
              );
            })}
          </div>
        </article>}

        {timing && <article id="market-timing" className={styles.panel}>
          <div className={styles.heading}>
            <h2>{timing.title}</h2>
          </div>
          <div className={styles.copy}>
            {timing.body.map((paragraph) => (
              <p key={paragraph}>
                <FormattedCopy text={paragraph} />
              </p>
            ))}
          </div>
        </article>}

        <div className={styles.articles}>
          {articles.map((section) => (
            <article key={section.title} className={styles.panel}>
              <div className={styles.heading}>
                <h2>{section.title}</h2>
              </div>
              <div className={styles.copy}>
                {section.id === "chart-terms" ? (
                  <>
                    <p>
                      <FormattedCopy text={section.body[0]} />
                    </p>
                    <dl className={styles.terms}>
                      {section.body.slice(1).map((paragraph) => {
                        const [term, ...meaning] = paragraph.split(": ");
                        return (
                          <div key={term}>
                            <dt>{term}</dt>
                            <dd>
                              <FormattedCopy text={meaning.join(": ")} />
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </>
                ) : (
                  section.body.map((paragraph) => (
                    <ChartCopy key={paragraph} text={paragraph} />
                  ))
                )}
              </div>
            </article>
          ))}
        </div>

        {data.reviews.length > 0 && (
          <section
            className={styles.panel}
            aria-labelledby="reviews-title"
          >
            <div className={styles.heading}>
              <h2 id="reviews-title">What readers say</h2>
            </div>
            <div className="grid gap-3 p-3 md:grid-cols-3">
              {data.reviews.map((review) => (
                <figure
                  key={review.name}
                  className="rounded-lg bg-orange-50 p-3"
                >
                  <p
                    className="text-sm text-amber-700"
                    aria-label={`${review.rating} out of 5 stars`}
                  >
                    <span aria-hidden="true">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(Math.max(0, 5 - review.rating))}
                    </span>
                  </p>
                  <blockquote className="mt-2 text-sm leading-6 text-slate-600">
                    “{review.quote}”
                  </blockquote>
                  <figcaption className="mt-2 text-xs font-extrabold text-slate-800">
                    {review.name}
                    <span className="ml-2 font-medium text-slate-500">
                      {review.location}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <section
          id="faq"
          className="overflow-hidden rounded-2xl border border-brand-200 bg-white shadow-sm"
        >
          <header className="bg-cyan-700 px-4 py-4 text-center text-white">
            <h2 className="font-display text-xl font-extrabold sm:text-2xl">
              Frequently Asked Questions
            </h2>
          </header>
          <div className="grid gap-3 p-3 lg:grid-cols-2 sm:p-5">
            {data.faqs.map((faq, index) => (
              <article
                key={faq.question}
                className="rounded-lg border border-brand-200 bg-brand-50 p-4"
              >
                <h3 className="text-sm font-extrabold text-brand-900">
                  {index + 1}. {faq.question}
                </h3>
                <p className="mt-2 text-xs leading-5 text-slate-600 sm:text-sm sm:leading-6">
                  {faq.answer}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </section>
  );
}
