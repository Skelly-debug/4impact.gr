import React from "react";
import Link from "next/link";
import { Facebook, Mail, Linkedin } from "lucide-react";

const LINKS = [
  { href: "/about/who-we-are", label: "Σχετικά με εμάς" },
  { href: "/services", label: "Υπηρεσίες" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Επικοινωνία" },
];

const SOCIALS = [
  { href: "mailto:info@4impact.gr", label: "Email", Icon: Mail },
  { href: "https://www.facebook.com/profile.php?id=61574461771626", label: "Facebook", Icon: Facebook },
  { href: "https://www.linkedin.com/company/4impact-communications/", label: "LinkedIn", Icon: Linkedin },
];

function Footer() {
  return (
    <footer className="relative w-full bg-paper-deep text-ink border-t-8 border-brand z-50 overflow-x-hidden">
      <div className="max-w-[1304px] mx-auto px-6 md:px-12 py-12 md:py-16 grid grid-cols-1 md:grid-cols-[auto_1fr_auto] gap-10 md:gap-16 items-start">
        <img
          className="w-20 h-20 md:w-28 md:h-28 object-cover"
          src="/images/logo.png"
          alt="4Impact"
        />

        <nav aria-label="Footer" className="md:justify-self-center">
          <ul className="flex flex-wrap md:flex-col gap-x-8 gap-y-3">
            {LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="text-lg font-bold hover:text-brand-deep transition-colors"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-4 md:items-end">
          <a
            href="mailto:info@4impact.gr"
            className="text-lg font-bold hover:text-brand-deep transition-colors"
          >
            info@4impact.gr
          </a>
          <div className="flex gap-3">
            {SOCIALS.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-ink text-paper hover:bg-brand hover:text-ink transition-colors duration-300"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-ink/15">
        <p className="max-w-[1304px] mx-auto px-6 md:px-12 py-5 text-sm text-ink/60">
          © {new Date().getFullYear()} 4Impact. Με επιφύλαξη παντός δικαιώματος.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
