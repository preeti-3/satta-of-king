"use client";

import { useState } from "react";
import type { EditableSiteContent } from "@/lib/site-content";
import { CrownIcon } from "./icons";
import AdminResultEditor from "./admin-result-editor";

const inputClass = "min-h-11 w-full rounded-lg border border-brand-200 bg-white px-3 py-2.5 text-base text-ink outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100";

export default function AdminContentEditor({ initialData }: { initialData: EditableSiteContent }) {
  const [form, setForm] = useState({
    hero: initialData.hero,
    seo: initialData.seo,
    contact: initialData.contact,
    content: initialData.content,
    faqs: initialData.faqs,
    reviews: initialData.reviews,
    markets: initialData.markets,
    sections: initialData.sections,
    disclaimer: initialData.disclaimer,
    khaiwalSchedule: initialData.khaiwalSchedule,
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (response.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!response.ok) throw new Error(result.error || "Unable to save homepage content");
      setForm(result.content);
      window.dispatchEvent(new Event("site-content-saved"));
      setMessage("Homepage content saved successfully.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save homepage content");
    } finally {
      setSaving(false);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  return (
    <main className="min-h-dvh bg-slate-50 pb-24 text-ink">
      <header className="sticky top-0 z-40 border-b border-brand-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-brand-700 text-white"><CrownIcon className="h-5 w-5" /></span>
            <div className="min-w-0"><p className="truncate font-display text-base font-extrabold sm:text-lg">Homepage content</p><p className="text-[10px] font-bold uppercase tracking-wider text-brand-600">Admin control center</p></div>
          </div>
          <div className="flex gap-2"><a href="/" className="inline-flex min-h-11 items-center rounded-lg border border-brand-200 px-3 text-xs font-bold text-brand-700 hover:bg-brand-50">View site</a><button type="button" onClick={logout} className="min-h-11 rounded-lg border border-red-200 bg-red-50 px-3 text-xs font-bold text-red-700 hover:bg-red-100">Log out</button></div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6"><AdminResultEditor /></div>
      <form onSubmit={save} className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
        <div className="rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm leading-6 text-brand-900">
          Site content, market settings and manual result corrections are saved to the site database. Shirdi Dham, Kaliyar, Shakti Peeth and Mathura use the Lucky feed; other built-in markets use the extra-games feed. Use {"{{date}}"} and {"{{year}}"} in text for automatic dates.
        </div>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p>}
        {message && <p aria-live="polite" className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">{message}</p>}

        <EditorSection title="Homepage introduction" description="Controls the title and description at the top of the homepage.">
          <Field label="Main title"><input required maxLength={180} value={form.hero.title} onChange={(event) => setForm((current) => ({ ...current, hero: { ...current.hero, title: event.target.value } }))} className={inputClass} /></Field>
          <Field label="Description"><textarea required rows={4} maxLength={1200} value={form.hero.description} onChange={(event) => setForm((current) => ({ ...current, hero: { ...current.hero, description: event.target.value } }))} className={inputClass} /></Field>
        </EditorSection>

        <EditorSection title="Markets and timings" description="Add markets here, then publish their results in the result editor. Built-in feed keys must stay unchanged.">
          {form.markets.map((market, index) => <div key={index} className="grid gap-3 rounded-lg border border-brand-100 bg-brand-50 p-3 sm:grid-cols-3">
            <Field label="Market name"><input required maxLength={100} value={market.name} onChange={event => setForm(current => ({ ...current, markets: current.markets.map((item, i) => i === index ? { ...item, name: event.target.value } : item) }))} className={inputClass} /></Field>
            <Field label="Key (blank creates from name)"><input maxLength={80} value={market.key} onChange={event => setForm(current => ({ ...current, markets: current.markets.map((item, i) => i === index ? { ...item, key: event.target.value } : item) }))} className={inputClass} /></Field>
            <Field label="Result time (IST)"><input required placeholder="01:40 PM" value={market.time} onChange={event => setForm(current => ({ ...current, markets: current.markets.map((item, i) => i === index ? { ...item, time: event.target.value } : item) }))} className={inputClass} /></Field>
            <label className="flex min-h-11 items-center gap-2 text-sm font-bold"><input type="checkbox" checked={market.showOnHome} onChange={event => setForm(current => ({ ...current, markets: current.markets.map((item, i) => i === index ? { ...item, showOnHome: event.target.checked } : item) }))} />Show in homepage result list</label>
            <button type="button" onClick={() => setForm(current => ({ ...current, markets: current.markets.filter((_, i) => i !== index) }))} className="min-h-11 text-sm font-bold text-red-700">Remove market</button>
          </div>)}
          <button type="button" disabled={form.markets.length >= 100} onClick={() => setForm(current => ({ ...current, markets: [...current.markets, { key: "", name: "", time: "", showOnHome: true }] }))} className="min-h-11 rounded-lg border border-brand-300 bg-brand-50 px-4 text-sm font-bold text-brand-700">Add market</button>
        </EditorSection>

        <EditorSection title="Lower-page content sections" description="Edit the market descriptions, record-chart guide and chart terms. Separate paragraphs with a blank line; keep a single newline for list items.">
          {form.sections.map((section, index) => <div key={section.id} className="space-y-3 rounded-lg border border-brand-100 bg-brand-50 p-3">
            <Field label="Section title"><input required maxLength={180} value={section.title} onChange={event => setForm(current => ({ ...current, sections: current.sections.map((item, i) => i === index ? { ...item, title: event.target.value } : item) }))} className={inputClass} /></Field>
            <Field label="Paragraphs"><textarea required rows={5} value={section.body.join("\n\n")} onChange={event => setForm(current => ({ ...current, sections: current.sections.map((item, i) => i === index ? { ...item, body: event.target.value.split("\n\n") } : item) }))} className={inputClass} /></Field>
            <button type="button" onClick={() => setForm(current => ({ ...current, sections: current.sections.filter((_, i) => i !== index) }))} className="min-h-11 text-sm font-bold text-red-700">Remove section</button>
          </div>)}
          <button type="button" disabled={form.sections.length >= 20} onClick={() => setForm(current => ({ ...current, sections: [...current.sections, { id: `section-${Date.now()}`, title: "", body: [""] }] }))} className="min-h-11 rounded-lg border border-brand-300 bg-brand-50 px-4 text-sm font-bold text-brand-700">Add content section</button>
        </EditorSection>

        <EditorSection title="Disclaimer" description="This text appears above the homepage content and on the disclaimer page.">
          <Field label="Heading"><input required maxLength={180} value={form.disclaimer.title} onChange={event => setForm(current => ({ ...current, disclaimer: { ...current.disclaimer, title: event.target.value } }))} className={inputClass} /></Field>
          <Field label="Paragraphs (separate with a blank line)"><textarea required rows={6} value={form.disclaimer.body.join("\n\n")} onChange={event => setForm(current => ({ ...current, disclaimer: { ...current.disclaimer, body: event.target.value.split("\n\n") } }))} className={inputClass} /></Field>
          <Field label="Policy link label"><input required maxLength={180} value={form.disclaimer.policyLabel} onChange={event => setForm(current => ({ ...current, disclaimer: { ...current.disclaimer, policyLabel: event.target.value } }))} className={inputClass} /></Field>
        </EditorSection>

        <EditorSection title="Khaiwal schedule" description="These contact-card timings are editable separately from the public result times.">
          {form.khaiwalSchedule.map((game, index) => <div key={index} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <Field label="Market name"><input required value={game.name} onChange={event => setForm(current => ({ ...current, khaiwalSchedule: current.khaiwalSchedule.map((item, i) => i === index ? { ...item, name: event.target.value } : item) }))} className={inputClass} /></Field>
            <Field label="Time (IST)"><input required value={game.time} onChange={event => setForm(current => ({ ...current, khaiwalSchedule: current.khaiwalSchedule.map((item, i) => i === index ? { ...item, time: event.target.value } : item) }))} className={inputClass} /></Field>
            <button type="button" onClick={() => setForm(current => ({ ...current, khaiwalSchedule: current.khaiwalSchedule.filter((_, i) => i !== index) }))} className="min-h-11 self-end text-sm font-bold text-red-700">Remove</button>
          </div>)}
          <button type="button" onClick={() => setForm(current => ({ ...current, khaiwalSchedule: [...current.khaiwalSchedule, { name: "", time: "" }] }))} className="min-h-11 rounded-lg border border-brand-300 bg-brand-50 px-4 text-sm font-bold text-brand-700">Add timing</button>
        </EditorSection>

        <EditorSection title="Search and sharing" description="These values appear in search results and social link previews.">
          <Field label="Meta title"><input required maxLength={180} value={form.seo.title} onChange={(event) => setForm((current) => ({ ...current, seo: { ...current.seo, title: event.target.value } }))} className={inputClass} /></Field>
          <Field label="Meta description"><textarea required rows={3} maxLength={500} value={form.seo.description} onChange={(event) => setForm((current) => ({ ...current, seo: { ...current.seo, description: event.target.value } }))} className={inputClass} /></Field>
          <Field label="Meta keywords"><input maxLength={500} value={form.seo.keywords} onChange={(event) => setForm((current) => ({ ...current, seo: { ...current.seo, keywords: event.target.value } }))} className={inputClass} /></Field>
          <Field label="Meta image URL"><input type="url" placeholder="https://example.com/share-image.jpg" maxLength={2000} value={form.seo.image} onChange={(event) => setForm((current) => ({ ...current, seo: { ...current.seo, image: event.target.value } }))} className={inputClass} /></Field>
          {form.seo.image && <img src={form.seo.image} alt="Social preview" className="max-h-48 rounded-lg border border-brand-200 object-contain" />}
        </EditorSection>

        <EditorSection title="Khaiwal chart and WhatsApp" description="Edit the chart heading, Khaiwal name and number shown on the WhatsApp button, then save the homepage. Include the country code.">
          <Field label="Chart heading"><input maxLength={180} value={form.contact.headline} onChange={(event) => setForm((current) => ({ ...current, contact: { ...current.contact, headline: event.target.value } }))} className={inputClass} /></Field>
          <Field label="Khaiwal name"><input required maxLength={100} value={form.contact.khaiwalName} onChange={(event) => setForm((current) => ({ ...current, contact: { ...current.contact, khaiwalName: event.target.value } }))} className={inputClass} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="WhatsApp button number (with country code)"><input type="tel" inputMode="tel" placeholder="+91 97298 97208" maxLength={50} value={form.contact.whatsappNumber} onChange={(event) => setForm((current) => ({ ...current, contact: { ...current.contact, whatsappNumber: event.target.value } }))} className={inputClass} /></Field>
          </div>
        </EditorSection>

        <EditorSection title="About content" description="Edit the heading and paragraphs shown below the monthly chart.">
          <Field label="Section title"><input required maxLength={180} value={form.content.title} onChange={(event) => setForm((current) => ({ ...current, content: { ...current.content, title: event.target.value } }))} className={inputClass} /></Field>
          <div className="space-y-3">
            {form.content.body.map((paragraph, index) => (
              <div key={index} className="rounded-lg border border-brand-100 bg-brand-50 p-3">
                <Field label={`Paragraph ${index + 1}`}><textarea required rows={4} maxLength={3000} value={paragraph} onChange={(event) => setForm((current) => ({ ...current, content: { ...current.content, body: current.content.body.map((item, itemIndex) => itemIndex === index ? event.target.value : item) } }))} className={inputClass} /></Field>
                <button type="button" disabled={form.content.body.length === 1} onClick={() => setForm((current) => ({ ...current, content: { ...current.content, body: current.content.body.filter((_, itemIndex) => itemIndex !== index) } }))} className="mt-2 min-h-11 rounded-lg border border-red-200 bg-white px-3 text-xs font-bold text-red-700 disabled:cursor-not-allowed disabled:opacity-40">Remove paragraph</button>
              </div>
            ))}
          </div>
          <button type="button" disabled={form.content.body.length >= 10} onClick={() => setForm((current) => ({ ...current, content: { ...current.content, body: [...current.content.body, ""] } }))} className="min-h-11 rounded-lg border border-brand-300 bg-brand-50 px-4 text-sm font-bold text-brand-700 disabled:cursor-not-allowed disabled:opacity-40">Add paragraph</button>
        </EditorSection>

        <EditorSection title="Frequently asked questions" description="These cards are displayed in the two-column FAQ section.">
          <div className="space-y-3">
            {form.faqs.map((faq, index) => (
              <fieldset key={index} className="rounded-lg border border-brand-100 bg-brand-50 p-3"><legend className="px-1 text-xs font-extrabold text-brand-700">FAQ {index + 1}</legend><div className="grid gap-3"><Field label="Question"><input required maxLength={300} value={faq.question} onChange={(event) => setForm((current) => ({ ...current, faqs: current.faqs.map((item, itemIndex) => itemIndex === index ? { ...item, question: event.target.value } : item) }))} className={inputClass} /></Field><Field label="Answer"><textarea required rows={3} maxLength={2000} value={faq.answer} onChange={(event) => setForm((current) => ({ ...current, faqs: current.faqs.map((item, itemIndex) => itemIndex === index ? { ...item, answer: event.target.value } : item) }))} className={inputClass} /></Field><button type="button" disabled={form.faqs.length === 1} onClick={() => setForm((current) => ({ ...current, faqs: current.faqs.filter((_, itemIndex) => itemIndex !== index) }))} className="min-h-11 w-max rounded-lg border border-red-200 bg-white px-3 text-xs font-bold text-red-700 disabled:cursor-not-allowed disabled:opacity-40">Remove FAQ</button></div></fieldset>
            ))}
          </div>
          <button type="button" disabled={form.faqs.length >= 20} onClick={() => setForm((current) => ({ ...current, faqs: [...current.faqs, { question: "", answer: "" }] }))} className="min-h-11 rounded-lg border border-brand-300 bg-brand-50 px-4 text-sm font-bold text-brand-700 disabled:cursor-not-allowed disabled:opacity-40">Add FAQ</button>
        </EditorSection>

        <EditorSection title="Reader reviews" description="Manage the review cards displayed above the FAQs.">
          <div className="space-y-3">
            {form.reviews.map((review, index) => (
              <fieldset key={index} className="rounded-lg border border-brand-100 bg-brand-50 p-3"><legend className="px-1 text-xs font-extrabold text-brand-700">Review {index + 1}</legend><div className="grid gap-3 sm:grid-cols-2"><Field label="Name"><input required value={review.name} onChange={(event) => setForm((current) => ({ ...current, reviews: current.reviews.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item) }))} className={inputClass} /></Field><Field label="Location"><input value={review.location} onChange={(event) => setForm((current) => ({ ...current, reviews: current.reviews.map((item, itemIndex) => itemIndex === index ? { ...item, location: event.target.value } : item) }))} className={inputClass} /></Field><div className="sm:col-span-2"><Field label="Review"><textarea required rows={3} value={review.quote} onChange={(event) => setForm((current) => ({ ...current, reviews: current.reviews.map((item, itemIndex) => itemIndex === index ? { ...item, quote: event.target.value } : item) }))} className={inputClass} /></Field></div><Field label="Rating"><select value={review.rating} onChange={(event) => setForm((current) => ({ ...current, reviews: current.reviews.map((item, itemIndex) => itemIndex === index ? { ...item, rating: Number(event.target.value) } : item) }))} className={inputClass}>{[5,4,3,2,1].map((rating) => <option key={rating} value={rating}>{rating} stars</option>)}</select></Field><div className="flex items-end"><button type="button" onClick={() => setForm((current) => ({ ...current, reviews: current.reviews.filter((_, itemIndex) => itemIndex !== index) }))} className="min-h-11 rounded-lg border border-red-200 bg-white px-3 text-xs font-bold text-red-700">Remove review</button></div></div></fieldset>
            ))}
          </div>
          <button type="button" disabled={form.reviews.length >= 12} onClick={() => setForm((current) => ({ ...current, reviews: [...current.reviews, { name: "", location: "", quote: "", rating: 5 }] }))} className="min-h-11 rounded-lg border border-brand-300 bg-brand-50 px-4 text-sm font-bold text-brand-700 disabled:cursor-not-allowed disabled:opacity-40">Add review</button>
        </EditorSection>

        <div className="sticky bottom-3 z-30 flex justify-end rounded-xl border border-brand-200 bg-white/95 p-3 shadow-card backdrop-blur"><button disabled={saving} type="submit" className="min-h-12 rounded-lg bg-brand-700 px-6 font-extrabold text-white transition hover:bg-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving…" : "Save homepage"}</button></div>
      </form>
    </main>
  );
}

function EditorSection({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <section className="rounded-xl border border-brand-200 bg-white p-4 shadow-sm sm:p-6"><header className="border-b border-brand-100 pb-4"><h2 className="font-display text-lg font-extrabold text-brand-950 sm:text-xl">{title}</h2><p className="mt-1 text-sm leading-6 text-slate-500">{description}</p></header><div className="mt-4 space-y-4">{children}</div></section>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-sm font-bold text-slate-700">{label}</span>{children}</label>;
}
