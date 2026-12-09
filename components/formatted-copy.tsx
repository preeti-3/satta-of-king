import { Fragment } from "react";

// Keep editable copy as text; render emphasis without accepting HTML.
const terms = [
  "SattaOfKing.com", "Satta King Result Today", "Satta King Live Result",
  "Aaj Ka Satta Result", "Satta King", "Sadar Bazar", "Gwalior", "Delhi Bazar",
  "Delhi Matka", "Shri Ganesh", "Agra", "Faridabad", "Alwar", "Ghaziabad",
  "Dwarka", "Gali", "Disawar", "Record Chart", "Monthly Chart", "Haruf (हरुफ)",
  "Jodi (जोड़ी)", "Read Full Policy:",
];
const escaped = terms.map(term => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
const emphasis = new RegExp(`(\\*\\*[^*]+\\*\\*|2014 से \\d{4}|${escaped.join("|")})`, "g");

export default function FormattedCopy({ text }: { text: string }) {
  return <>{text.split(emphasis).map((part, index) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={index}>{part.slice(2, -2)}</strong>
      : terms.includes(part) || /^2014 से \d{4}$/.test(part)
        ? <strong key={index}>{part}</strong>
        : <Fragment key={index}>{part}</Fragment>,
  )}</>;
}
