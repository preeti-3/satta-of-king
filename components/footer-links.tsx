import Link from "next/link";

const links = [
  { href: "/about-us", label: "About Us" },
  { href: "/contact-us", label: "Contact Us" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/privacy-policy", label: "Privacy Policy" },
];

export default function FooterLinks() {
  return (
    <nav aria-label="Footer" className="mt-4 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm">
      {links.map(({ href, label }) => (
        <Link key={href} href={href} className="inline-flex min-h-11 items-center underline underline-offset-4 hover:text-orange-200">
          {label}
        </Link>
      ))}
    </nav>
  );
}
