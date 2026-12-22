import Link from "next/link";
import styles from "./content-panel.module.css";
import type { InformationPageContent } from "@/lib/information-pages";

function PageText({ text }: { text: string }) {
  return text.split(/(support@sattaofking\.com|Privacy Policy|Disclaimer)/g).map((part, index) => {
    const href = part === "support@sattaofking.com" ? `mailto:${part}`
      : part === "Privacy Policy" ? "/privacy-policy"
      : part === "Disclaimer" ? "/disclaimer" : null;
    return href ? <Link key={index} href={href} className="break-words font-bold text-blue-700 underline underline-offset-4">{part}</Link> : part;
  });
}

export default function InformationPage({ page }: { page: InformationPageContent }) {
  return (
    <main className="page-shell py-8 sm:py-12">
      <Link href="/" className="inline-flex min-h-11 items-center font-bold text-blue-700">← Back to results</Link>
      <article className={`${styles.panel} mx-auto mt-5 max-w-4xl`}>
        <div className={styles.heading}><h1>{page.heading}</h1></div>
        <div className={styles.copy}>
          {page.blocks.map((block, index) => {
            if (block.type === "heading") {
              return <h2 key={index} className="pt-3 text-base font-extrabold text-slate-900 sm:text-lg">{block.text}</h2>;
            }
            if (block.type === "list") {
              return (
                <ul key={index} className="list-disc space-y-2 pl-5">
                  {block.items.map(item => <li key={item}><PageText text={item} /></li>)}
                </ul>
              );
            }
            return <p key={index}><PageText text={block.text} /></p>;
          })}
        </div>
      </article>
    </main>
  );
}
