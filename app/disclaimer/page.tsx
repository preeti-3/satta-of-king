import styles from "@/components/content-panel.module.css";
import Link from "next/link";
import type { Metadata } from "next";
import DisclaimerCopy from "@/components/disclaimer-copy";
import { ShieldIcon } from "@/components/icons";
import { getSiteContent } from "@/lib/site-content";
import { resolveLiveCopy } from "@/lib/site-copy";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Disclaimer – SattaOfKing.com",
  description: "Information and historical records disclaimer for SattaOfKing.com.",
};

export default async function DisclaimerPage() {
  const { disclaimer } = await getSiteContent();
  return <main className="page-shell min-h-screen py-8 sm:py-16">
    <Link href="/" className="inline-flex min-h-11 items-center font-bold text-blue-700">← Back to results</Link>
    <article className={`${styles.panel} mx-auto mt-5 max-w-4xl`}>
      <div className={styles.heading}><ShieldIcon /><h1>{disclaimer.title}</h1></div>
      <DisclaimerCopy paragraphs={disclaimer.body.map(paragraph => resolveLiveCopy(paragraph))} />
    </article>
  </main>;
}
